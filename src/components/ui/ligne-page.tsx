import { LigneVerte } from "@/components/ui/ligne-verte";

/** La ligne verte d'une page courante : tendue d'un bord à l'autre de l'écran, elle plie sous ce qui la précède. */
export function LignePage({ className = "" }: { className?: string }) {
  return (
    <div className={`relative left-1/2 h-6 w-screen -translate-x-1/2 sm:h-10 ${className}`}>
      <LigneVerte d="M-5 6 L330 30 Q400 35 470 33 L1445 8" hauteur={40} depuis="gauche" epaisseur={6} className="inset-0 h-full" />
    </div>
  );
}
