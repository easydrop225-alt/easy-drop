import { describe, it, expect } from "vitest";
import { communeOfficielle, suggestionsCommunes, tarifPourCommune, tarifPourLieu, FRAIS_HORS_ABIDJAN_DEFAUT, FRAIS_HORS_ABIDJAN_MINIMUM } from "./communes-abidjan";

describe("grille des communes (02/12/2026)", () => {
  it("applique les tarifs fixés par Yann", () => {
    expect(tarifPourCommune("Cocody")).toBe(1500);
    expect(tarifPourCommune("Yopougon")).toBe(2000);
    expect(tarifPourCommune("Abobo")).toBe(2000);
    expect(tarifPourCommune("Port-Bouët")).toBe(2000);
    expect(tarifPourCommune("Bingerville")).toBe(2000);
    expect(tarifPourCommune("Anyama")).toBe(2000);
    expect(tarifPourCommune("Plateau")).toBe(1500);
    expect(tarifPourCommune("Attécoubé")).toBe(1500);
    expect(tarifPourCommune("Songon")).toBe(2500);
    expect(tarifPourCommune("Grand-Bassam")).toBe(3000);
    expect(FRAIS_HORS_ABIDJAN_DEFAUT).toBe(3000);
    expect(FRAIS_HORS_ABIDJAN_MINIMUM).toBe(2500);
  });
  it("ignore accents, casse et tirets", () => {
    expect(communeOfficielle("port bouet")?.commune).toBe("Port-Bouët");
    expect(communeOfficielle("ADJAME")?.commune).toBe("Adjamé");
    expect(communeOfficielle("Angré")).toBeUndefined();
  });
  it("retrouve la commune depuis un quartier", () => {
    const s = suggestionsCommunes("angre");
    expect(s[0]!.commune.commune).toBe("Cocody");
    expect(s[0]!.quartier).toBe("Angré");
    expect(suggestionsCommunes("vridi")[0]!.commune.commune).toBe("Port-Bouët");
  });
  it("applique les quartiers à 1 500 F cochés par Yann", () => {
    expect(tarifPourLieu("Yopougon", "Siporex")).toBe(1500);
    expect(tarifPourLieu("Yopougon", "Banco 2, près du marché")).toBe(1500);
    expect(tarifPourLieu("Yopougon", "Niangon")).toBe(2000);
    expect(tarifPourLieu("Abobo", "Samake")).toBe(1500);
    expect(tarifPourLieu("Abobo", "BC")).toBe(1500);
    expect(tarifPourLieu("Abobo", "Dokui")).toBe(1500);
    expect(tarifPourLieu("Abobo", "PK18")).toBe(2000);
    expect(tarifPourLieu("Cocody", "Angré")).toBe(1500);
    expect(tarifPourLieu("Ville inconnue", "x")).toBeUndefined();
    expect(suggestionsCommunes("siporex")[0]!.tarif).toBe(1500);
  });
});
