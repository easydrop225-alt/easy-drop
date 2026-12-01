"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ANNONCE_DU_JOUR, annonceActive, cleVue, jourAbidjan } from "@/lib/annonces/annonce-du-jour";

/**
 * Affiche l'annonce en plein écran à la 1re ouverture de l'appli de la
 * journée. « Vue » mémorisée par jour dans le navigateur (localStorage) :
 * aucune requête réseau supplémentaire, image statique servie par Vercel.
 */
export function AnnonceDuJour() {
  const [visible, setVisible] = useState(false);
  const a = ANNONCE_DU_JOUR;

  useEffect(() => {
    const jour = jourAbidjan();
    if (!annonceActive(a, jour)) return;
    try {
      if (localStorage.getItem(cleVue(a, jour))) return;
    } catch {
      /* stockage indisponible : on affiche quand même */
    }
    setVisible(true);
  }, [a]);

  if (!visible || !annonceActive(a, jourAbidjan())) return null;

  function fermer() {
    try {
      localStorage.setItem(cleVue(a!, jourAbidjan()), "1");
    } catch {
      /* rien */
    }
    setVisible(false);
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 print:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={a.alt}
      onClick={fermer}
    >
      <div className="relative flex max-h-full w-full max-w-sm flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={fermer}
          aria-label="Fermer"
          className="absolute -right-1 -top-1 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg font-bold text-gray-800 shadow-lg"
        >
          ✕
        </button>
        <Image
          src={a.image}
          alt={a.alt}
          width={a.largeur}
          height={a.hauteur}
          unoptimized
          priority
          className="max-h-[calc(100dvh-7rem)] w-auto rounded-2xl object-contain shadow-2xl"
        />
        <button
          type="button"
          onClick={fermer}
          className="w-full rounded-full bg-terracotta-500 px-6 py-3 text-base font-bold text-white shadow-lg active:scale-95"
        >
          {a.bouton}
        </button>
      </div>
    </div>
  );
}
