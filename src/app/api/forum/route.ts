// Forum : nouvelle discussion ou réponse. Contrôles dans l'ordre :
// pot de miel + délai → Turnstile → IP bannie → limite de débit (en base) → auteur banni → mots interdits → liens.
// Identification sans compte : cookie aléatoire « forum_auteur » (seule son empreinte SHA-256 est stockée).

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { MIN_FILL_TIME_MS, TURNSTILE_SITE_KEY } from "@/lib/turnstile";
import { clientIp, verifyTurnstile } from "@/lib/turnstile-server";
import { AUTHOR_COOKIE, LIMITS, isForumCategory } from "@/lib/forum/config";
import { checkContent, decide, slugify } from "@/lib/forum/moderation";
import {
  authorStatus,
  createReply,
  createThread,
  extraBannedWords,
  isIpBanned,
  recentPostCount,
  sha256,
  threadExists,
} from "@/lib/forum/db";
import { notifyModeration } from "@/lib/forum/notify";

const oneLine = (s: string) => s.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();

const base = {
  pseudo: z.string().transform(oneLine).pipe(z.string().min(LIMITS.pseudoMin, "Pseudo trop court").max(LIMITS.pseudoMax, "Pseudo trop long")),
  body: z
    .string()
    .transform((s) => s.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim())
    .pipe(z.string().min(LIMITS.bodyMin, "Message trop court").max(LIMITS.bodyMax, "Message trop long")),
  charter: z.literal(true, "Acceptez la charte du forum pour publier"),
  website: z.string().max(500).optional(), // pot de miel : doit rester vide
  elapsedMs: z.number().optional(),
  turnstileToken: z.string().max(2048).optional(),
};

const schema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("thread"),
    category: z.string().refine(isForumCategory, "Catégorie inconnue"),
    title: z.string().transform(oneLine).pipe(z.string().min(LIMITS.titleMin, "Titre trop court").max(LIMITS.titleMax, "Titre trop long")),
    article: z
      .string()
      .regex(/^[a-z0-9-]{1,100}$/)
      .optional(),
    ...base,
  }),
  z.object({ kind: z.literal("reply"), threadId: z.number().int().positive(), ...base }),
]);

const fail = (error: string, status: number) => NextResponse.json({ success: false, error }, { status });

export async function POST(req: NextRequest) {
  const ip = clientIp(req);

  let data: z.infer<typeof schema>;
  try {
    data = schema.parse(await req.json());
  } catch (error) {
    const message = error instanceof z.ZodError ? error.issues[0]?.message : undefined;
    return fail(message ?? "Données invalides", 400);
  }

  // Robot probable : faux succès, rien n'est enregistré (un humain ne remplit pas le champ caché)
  if (data.website || (data.elapsedMs !== undefined && data.elapsedMs < MIN_FILL_TIME_MS)) {
    console.warn(`[forum] Spam ignoré (pot de miel=${Boolean(data.website)}, délai=${data.elapsedMs}ms)`);
    return NextResponse.json({ success: true, status: "pending" });
  }

  if (TURNSTILE_SITE_KEY && !(await verifyTurnstile(data.turnstileToken, ip, "forum"))) {
    return fail("La vérification anti-robot a échoué. Rechargez la page et réessayez.", 403);
  }

  try {
    if (await isIpBanned(ip)) return fail("Vous ne pouvez plus publier sur ce forum.", 403);
    if ((await recentPostCount(ip)) >= LIMITS.postsPerWindow) {
      return fail(`Trop de messages en peu de temps. Réessayez dans ${LIMITS.windowMinutes} minutes.`, 429);
    }

    // Cookie d'auteur : repris s'il est valide, créé sinon
    const existing = req.cookies.get(AUTHOR_COOKIE)?.value;
    const token = existing && /^[0-9a-f]{64}$/.test(existing) ? existing : randomToken();
    const authorHash = await sha256(token);
    const author = await authorStatus(authorHash);
    if (author.banned) return fail("Vous ne pouvez plus publier sur ce forum.", 403);

    const parts = data.kind === "thread" ? [data.pseudo, data.title, data.body] : [data.pseudo, data.body];
    const check = checkContent(parts, await extraBannedWords());
    if (check.bannedWord) {
      return fail(`Votre message contient un terme refusé par la charte (« ${check.bannedWord} »). Reformulez-le.`, 422);
    }
    const decision = decide(check, author.trusted);
    const post = { pseudo: data.pseudo, authorHash, ip, body: data.body, status: decision.status, reason: decision.reason };

    let threadId: number;
    let threadTitle: string;
    let threadSlug: string;
    if (data.kind === "thread") {
      threadSlug = slugify(data.title);
      threadTitle = data.title;
      threadId = await createThread({ slug: threadSlug, category: data.category, title: data.title, article: data.article ?? null }, post);
    } else {
      const thread = await threadExists(data.threadId);
      if (!thread?.published) return fail("Cette discussion n'existe pas ou n'est plus ouverte.", 404);
      threadId = data.threadId;
      threadTitle = thread.title;
      threadSlug = thread.slug;
      await createReply(threadId, post);
    }

    if (decision.status === "pending") {
      await notifyModeration({ kind: "en attente", pseudo: data.pseudo, threadTitle, body: data.body, reason: decision.reason });
    }

    const res = NextResponse.json({
      success: true,
      status: decision.status,
      url: decision.status === "published" ? `/blog/forum/${threadId}-${threadSlug}` : null,
    });
    res.cookies.set(AUTHOR_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 365 * 24 * 3600,
    });
    return res;
  } catch (error) {
    console.error("[forum] Erreur inattendue:", error);
    return fail("Le message n'a pas pu être enregistré. Réessayez plus tard.", 500);
  }
}

function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
