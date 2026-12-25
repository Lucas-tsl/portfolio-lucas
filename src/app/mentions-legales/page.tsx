import { PageLegale } from "@/components/sections/page-legale";

export const metadata = {
  title: "Mentions légales",
  description: "Mentions légales du portfolio de Lucas Troteseil.",
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegalesPage() {
  return <PageLegale page="mentions" />;
}
