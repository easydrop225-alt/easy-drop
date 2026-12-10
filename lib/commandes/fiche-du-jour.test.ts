import { describe, expect, it } from "vitest";
import { bornesJour, jourValide, prixFiche } from "./fiche-du-jour";

describe("fiche du jour", () => {
  it("garde une date valide, sinon prend aujourd'hui", () => {
    const auj = new Date("2026-12-10T20:00:00Z");
    expect(jourValide("2026-12-09", auj)).toBe("2026-12-09");
    expect(jourValide("n'importe quoi", auj)).toBe("2026-12-10");
    expect(jourValide(undefined, auj)).toBe("2026-12-10");
  });
  it("couvre la journée entière", () => {
    expect(bornesJour("2026-12-10")).toEqual({ debut: "2026-12-10T00:00:00.000Z", fin: "2026-12-11T00:00:00.000Z" });
  });
  it("prix comme sur le bon", () => {
    expect(prixFiche({ zone: "abidjan", frais_livraison: 1500 }, 10000)).toBe(11500);
    expect(prixFiche({ zone: "hors_abidjan", frais_livraison: 2500 }, 10000)).toBe(10000);
  });
});
