"use client";

import { m as motion, AnimatePresence } from "framer-motion";
import { Check, ChevronDown, Loader2, Send, Star } from "lucide-react";
import { contactSubjects as sujets, profile as profil } from "@/data/portfolio-data";
import { useContactForm } from "@/hooks/use-contact-form";
import { TURNSTILE_SITE_KEY } from "@/lib/turnstile";
import { TurnstileWidget } from "@/components/shared/turnstile-widget";
import { HumanCheckField } from "@/components/shared/human-check-field";
import { TechIcon, hasTechIcon, getTechAbbrev } from "@/components/ui/tech-icon";
import { modif } from "@/lib/contenus/reperes";
import { ACCUEIL } from "@/data/accueil-data";
import { useLangue } from "@/i18n/contexte";
import { Riche } from "@/components/ui/texte-riche";

function fieldClass(hasError: boolean) {
  return `rounded-xl border px-4 py-3 text-sm text-zinc-900 outline-none transition focus:ring-2 dark:text-zinc-100 placeholder:text-zinc-400 ${
    hasError
      ? "border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-100 dark:border-red-700 dark:bg-red-950/20 dark:focus:ring-red-900"
      : "border-zinc-300 bg-white focus:border-zinc-500 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-zinc-500 dark:focus:ring-zinc-800"
  }`;
}

function FieldError({ message }: { message?: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          role="alert"
          className="text-xs text-red-600 dark:text-red-400"
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function ContactSection() {
  const { t } = useLangue();
  const { contact } = t(ACCUEIL);
  const contactSubjects = t(sujets);
  const profile = t(profil);
  const {
    status,
    errorMessage,
    fieldErrors,
    selectedSubject,
    setSelectedSubject,
    clearFieldError,
    turnstileResetSignal,
    onSubmit,
  } = useContactForm();

  const activeSubject = contactSubjects.find((s) => s.value === selectedSubject);

  return (
    <section id="contact" aria-labelledby="contact-heading" className="mx-auto w-full container-site px-6 py-14">

      {/* Écran large : titre et infos à gauche, formulaire à droite (même principe que les FAQ) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <motion.div
          className="lg:col-start-1 lg:row-start-1"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div {...modif("accueil", "contact")}>
            <h2 id="contact-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
              {contact.titre}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {contact.intro}
            </p>
          </div>
        </motion.div>
        {/* Formulaire */}
        <motion.form
          onSubmit={onSubmit}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
          className="grid gap-5 rounded-2xl border border-zinc-200 bg-white p-4 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900 lg:col-start-2 lg:row-span-2 lg:row-start-1"
          aria-label={t("Formulaire de contact")}
          noValidate
        >
          {/* Sujet */}
          <div className="grid gap-1.5 text-sm">
            <label htmlFor="subject-select" className="font-medium text-zinc-700 dark:text-zinc-300">
              {t("Sujet de la demande")} <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            <div {...modif("profil", "sujets")} className="relative">
              <select
                id="subject-select"
                name="subject"
                required
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  clearFieldError("subject");
                }}
                className={`w-full appearance-none cursor-pointer py-3 pl-4 pr-10 ${fieldClass(!!fieldErrors.subject)}`}
              >
                <option value="" disabled>{t("— Choisissez un sujet —")}</option>
                {contactSubjects.map((subject) => (
                  <option key={subject.value} value={subject.value}>
                    {subject.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
            </div>
            <FieldError message={fieldErrors.subject} />
            {activeSubject && !fieldErrors.subject && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{activeSubject.description}</p>
            )}
          </div>

          {/* Nom + Email côte à côte */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5 text-sm">
              <label htmlFor="field-name" className="font-medium text-zinc-700 dark:text-zinc-300">
                {t("Nom")} <span aria-hidden="true" className="text-red-500">*</span>
              </label>
              <input
                id="field-name"
                name="name"
                required
                minLength={2}
                aria-invalid={!!fieldErrors.name}
                className={fieldClass(!!fieldErrors.name)}
                placeholder={t("Votre nom")}
                onChange={() => clearFieldError("name")}
              />
              <FieldError message={fieldErrors.name} />
            </div>
            <div className="grid gap-1.5 text-sm">
              <label htmlFor="field-email" className="font-medium text-zinc-700 dark:text-zinc-300">
                {t("Email")} <span aria-hidden="true" className="text-red-500">*</span>
              </label>
              <input
                id="field-email"
                name="email"
                type="email"
                required
                aria-invalid={!!fieldErrors.email}
                className={fieldClass(!!fieldErrors.email)}
                placeholder={t("votre@email.com")}
                onChange={() => clearFieldError("email")}
              />
              <FieldError message={fieldErrors.email} />
            </div>
          </div>

          {/* Message */}
          <div className="grid gap-1.5 text-sm">
            <label htmlFor="field-message" className="font-medium text-zinc-700 dark:text-zinc-300">
              {t("Message")} <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            <textarea
              id="field-message"
              name="message"
              required
              minLength={10}
              aria-invalid={!!fieldErrors.message}
              rows={5}
              className={fieldClass(!!fieldErrors.message)}
              placeholder={t("Décrivez votre besoin, projet ou question...")}
              onChange={() => clearFieldError("message")}
            />
            <FieldError message={fieldErrors.message} />
          </div>

          {/* Question anti-robot décalée */}
          <HumanCheckField
            error={fieldErrors.humanCheck}
            cleared={status === "success"}
            onAnswer={() => clearFieldError("humanCheck")}
          />

          {/* Pot de miel anti-robot : hors écran, ignoré par les humains et les lecteurs d'écran */}
          <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
            <label htmlFor="field-website">{t("Ne pas remplir ce champ")}</label>
            <input id="field-website" type="text" name="website" tabIndex={-1} autoComplete="off" />
          </div>

          {/* Vérification anti-spam Cloudflare Turnstile (active si une clé de site est définie) */}
          {TURNSTILE_SITE_KEY && (
            <TurnstileWidget siteKey={TURNSTILE_SITE_KEY} resetSignal={turnstileResetSignal} />
          )}

          <p {...modif("accueil", "contact", "mention")} className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">
            <Riche texte={contact.mention} styles={{ lien: "underline underline-offset-2" }} />
          </p>

          {/* Submit */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <motion.button
              type="submit"
              disabled={status === "loading" || status === "success"}
              whileTap={status === "idle" ? { scale: 0.97 } : {}}
              className={`relative inline-flex min-w-[180px] items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3 text-sm font-semibold transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed ${
                status === "success"
                  ? "bg-emerald-700 text-white dark:bg-emerald-500"
                  : "bg-emerald-700 text-white hover:bg-emerald-800 focus-visible:outline-emerald-600"
              }`}
              aria-live="polite"
              aria-label={
                status === "loading"
                  ? t("Envoi en cours")
                  : status === "success"
                  ? t("Message envoyé avec succès")
                  : contact.bouton
              }
            >
              <AnimatePresence mode="wait" initial={false}>
                {status === "loading" && (
                  <motion.span
                    key="loading"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-center gap-2"
                  >
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                    {t("Envoi en cours…")}
                  </motion.span>
                )}
                {status === "success" && (
                  <motion.span
                    key="success"
                    initial={{ opacity: 0, scale: 0.8, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="flex items-center gap-2"
                  >
                    <Check size={16} aria-hidden="true" />
                    {t("Message envoyé !")}
                  </motion.span>
                )}
                {(status === "idle" || status === "error") && (
                  <motion.span
                    key="idle"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-center gap-2"
                  >
                    <Send size={15} aria-hidden="true" />
                    {contact.bouton}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Erreur serveur */}
            <AnimatePresence>
              {status === "error" && errorMessage && (
                <motion.p
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  role="alert"
                  className="text-sm text-red-600 dark:text-red-400"
                >
                  {errorMessage}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Confirmation success */}
          <AnimatePresence>
            {status === "success" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                role="status"
                aria-live="polite"
                className="overflow-hidden"
              >
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-800/40 dark:bg-emerald-900/20 dark:text-emerald-300">
                  <strong>{t("Votre message a bien été envoyé.")}</strong> {t("Un email de confirmation vous a été adressé. Je vous recontacte dans les meilleurs délais.")}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.form>

        {/* Panneau latéral */}
        <motion.aside
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.14 }}
          className="flex flex-col gap-4 lg:col-start-1 lg:row-start-2 lg:self-start"
        >
          {activeSubject && activeSubject.skills.length > 0 ? (
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                {t("Compétences associées")}
              </p>
              <p className="mt-1 text-sm font-bold text-zinc-900 dark:text-zinc-100">{activeSubject.label}</p>
              <p className="mt-1.5 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                {activeSubject.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {activeSubject.skills.map((skill) => (
                  <span
                    key={skill}
                    title={t(skill)}
                    aria-label={t(skill)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    {hasTechIcon(skill) && <TechIcon name={skill} size={11} />}
                    <span aria-hidden="true">{t(getTechAbbrev(skill))}</span>
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div {...modif("accueil", "contact", "aide")} className="rounded-2xl border border-dashed border-zinc-200 p-5 text-center dark:border-zinc-800">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {contact.aide}
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <p {...modif("accueil", "contact", "direct")} className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">{contact.direct}</p>
            <a
              {...modif("profil", "profil", "email")}
              href={`mailto:${profile.email}`}
              className="mt-2 block text-sm font-medium text-zinc-900 underline underline-offset-2 dark:text-zinc-100"
            >
              {profile.email}
            </a>
            <p {...modif("profil", "profil", "availabilityNote")} className="mt-3 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
              {[contact.lieu, profile.availabilityNote || (profile.available && t("Disponible pour des projets"))].filter(Boolean).join(" · ")}
            </p>
            {profile.googleReview && (
              <a
                {...modif("accueil", "contact", "avis")}
                href={profile.googleReview}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 border-t border-zinc-100 pt-4 text-xs font-medium text-zinc-600 underline-offset-2 hover:text-zinc-900 hover:underline dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <Star className="h-3.5 w-3.5" aria-hidden="true" />
                {contact.avis}
              </a>
            )}
          </div>
        </motion.aside>
      </div>
    </section>
  );
}
