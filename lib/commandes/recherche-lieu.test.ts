import { describe, expect, it } from "vitest";
import { filtreOrLieu, motifRechercheLieu } from "./recherche-lieu";

function correspond(motif: string, texte: string) {
  const re = new RegExp("^" + motif.replace(/%/g, ".*").replace(/_/g, ".") + "$", "i");
  return re.test(texte);
}

describe("motifRechercheLieu", () => {
  it("ignore accents, majuscules, espaces et tirets", () => {
    const m = motifRechercheLieu("bouake")!;
    expect(correspond(m, "Bouaké")).toBe(true);
    expect(correspond(motifRechercheLieu("PORT bouet")!, "Port-Bouët")).toBe(true);
    expect(correspond(motifRechercheLieu("Adjamé")!, "adjame")).toBe(true);
    expect(correspond(motifRechercheLieu("angre")!, "Cocody Angré 8e tranche")).toBe(true);
  });
  it("ne trouve pas un autre lieu", () => {
    expect(correspond(motifRechercheLieu("yopougon")!, "Cocody")).toBe(false);
  });
  it("retire les caractères qui casseraient le filtre", () => {
    const m = motifRechercheLieu("Abobo, (PK18) %")!;
    expect(m).not.toMatch(/[,()]/);
    expect(m.slice(1, -1)).not.toContain("%");
  });
  it("refuse une saisie trop courte", () => {
    expect(motifRechercheLieu(" a ")).toBeNull();
    expect(motifRechercheLieu("")).toBeNull();
  });
  it("cherche dans les 4 colonnes de lieu", () => {
    expect(filtreOrLieu("%x%").split(",")).toHaveLength(4);
  });
});
