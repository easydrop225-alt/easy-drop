// Sécurité (30/11/2026) : refuse tout paquet qui ne vient pas du registre
// npm officiel ou qui n'a pas d'empreinte d'intégrité. Empêche qu'un
// package-lock.json modifié fasse télécharger du code depuis un autre site.
import { readFileSync } from "node:fs";

const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
const problemes = [];
for (const [chemin, p] of Object.entries(lock.packages ?? {})) {
  if (!chemin || p.link) continue;
  if (!p.resolved?.startsWith("https://registry.npmjs.org/")) problemes.push(`${chemin} : source non officielle (${p.resolved})`);
  if (!p.integrity?.startsWith("sha512-")) problemes.push(`${chemin} : empreinte d'intégrité manquante`);
}
if (problemes.length) {
  console.error("package-lock.json suspect :\n" + problemes.join("\n"));
  process.exit(1);
}
console.log(`package-lock.json OK (${Object.keys(lock.packages).length - 1} paquets, tous du registre officiel)`);
