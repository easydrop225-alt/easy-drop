import { describe, it, expect } from "vitest";
import { annonceActive, cleVue, jourAbidjan, type Annonce } from "./annonce-du-jour";

const a: Annonce = { id: "x", debut: "2026-12-01", fin: "2026-12-07", image: "/a.webp", largeur: 1, hauteur: 1, alt: "", bouton: "" };

describe("annonce du jour", () => {
  it("active du début à la fin incluse", () => {
    expect(annonceActive(a, "2026-11-30")).toBe(false);
    expect(annonceActive(a, "2026-12-01")).toBe(true);
    expect(annonceActive(a, "2026-12-07")).toBe(true);
    expect(annonceActive(a, "2026-12-08")).toBe(false);
    expect(annonceActive(null, "2026-12-03")).toBe(false);
  });
  it("une clé différente par jour", () => {
    expect(cleVue(a, "2026-12-01")).not.toBe(cleVue(a, "2026-12-02"));
  });
  it("jour en UTC (heure d'Abidjan)", () => {
    expect(jourAbidjan(new Date("2026-12-01T23:59:00Z"))).toBe("2026-12-01");
  });
});
