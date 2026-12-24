// Vignettes des vidéos YouTube de la ville : le serveur les demande à la place du visiteur,
// dont l'adresse IP ne part donc pas chez YouTube tant qu'il ne lance pas une vidéo.
import { NextResponse } from "next/server";
import donnees from "../../../../../public/ville/catalogue/videos.json";

// Seules les vidéos du catalogue passent. `frame0` est l'image verticale d'un short.
const IMAGES = new Map(donnees.videos.filter((v) => v.source === "youtube").map((v) => [v.id, v.format === "horizontal" ? "mqdefault" : "frame0"]));

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const image = IMAGES.get(id);
  if (!image) return new NextResponse(null, { status: 404 });
  try {
    const r = await fetch(`https://i.ytimg.com/vi/${id}/${image}.jpg`, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!r.ok || !r.headers.get("content-type")?.startsWith("image/")) throw new Error(String(r.status));
    return new NextResponse(await r.arrayBuffer(), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=604800" } });
  } catch {
    return new NextResponse(null, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
