"use client";

import { Button } from "@/components/ui/button";

export function ImprimerFiche() {
  return (
    <Button size="sm" onClick={() => window.print()}>
      🖨️ Imprimer / Enregistrer en PDF
    </Button>
  );
}
