import { FEDERATION, MODES_PAIEMENT, formatFCFA } from "./constants"

const echapper = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]))

/** Ouvre un reçu imprimable (format A5) dans une nouvelle fenêtre. */
export function imprimerRecu(paiement, praticien) {
  const w = window.open("", "_blank", "width=720,height=900")
  if (!w) return false
  const date = new Date(paiement.created_at || Date.now()).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })
  const logo = `${window.location.origin}/logo192.png`
  w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Reçu ${echapper(paiement.recu_numero)}</title>
<style>
  @page { size: A5; margin: 14mm; }
  body { font-family: Georgia, serif; color: #0b2018; margin: 0; padding: 24px; }
  .entete { display: flex; align-items: center; gap: 14px; border-bottom: 3px solid #c48f2e; padding-bottom: 14px; }
  .entete img { width: 56px; height: 56px; object-fit: contain; }
  h1 { font-size: 18px; margin: 0; } .sous { font-size: 11px; color: #555; font-family: Arial, sans-serif; }
  .titre { text-align: center; margin: 28px 0 8px; font-size: 22px; letter-spacing: 2px; }
  .num { text-align: center; font-family: monospace; color: #885522; margin-bottom: 24px; }
  table { width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 13px; }
  td { padding: 9px 4px; border-bottom: 1px solid #e7e5e4; } td:first-child { color: #666; width: 42%; }
  .montant { margin-top: 22px; padding: 16px; background: #f1f8f3; border: 1px solid #bbdec8; text-align: center; font-size: 22px; font-weight: bold; font-family: Arial, sans-serif; }
  .pied { margin-top: 40px; display: flex; justify-content: space-between; font-family: Arial, sans-serif; font-size: 12px; }
  .sign { text-align: center; width: 45%; border-top: 1px solid #999; padding-top: 6px; color: #555; }
  .mention { margin-top: 26px; font-size: 10px; color: #888; text-align: center; font-family: Arial, sans-serif; }
</style></head><body>
<div class="entete"><img src="${logo}" alt=""><div><h1>${echapper(FEDERATION.sigle)}</h1><div class="sous">${echapper(FEDERATION.nom)}<br>${echapper(FEDERATION.siege)} · ${echapper(FEDERATION.telephone)}</div></div></div>
<div class="titre">REÇU DE PAIEMENT</div>
<div class="num">N° ${echapper(paiement.recu_numero)}</div>
<table>
  <tr><td>Date</td><td>${echapper(date)}</td></tr>
  <tr><td>Reçu de</td><td><strong>${echapper(praticien?.nom)} ${echapper(praticien?.prenom)}</strong></td></tr>
  <tr><td>N° de membre</td><td>${echapper(praticien?.numero_adherent)}</td></tr>
  <tr><td>Objet</td><td>${echapper(paiement.libelle)}${paiement.annee ? " " + echapper(paiement.annee) : ""}</td></tr>
  <tr><td>Mode de paiement</td><td>${echapper(MODES_PAIEMENT[paiement.mode] || paiement.mode)}${paiement.reference ? " · réf. " + echapper(paiement.reference) : ""}</td></tr>
</table>
<div class="montant">${echapper(formatFCFA(paiement.montant))}</div>
<div class="pied"><div class="sign">Le membre</div><div class="sign">Le trésorier</div></div>
<div class="mention">Reçu vérifiable auprès du secrétariat de la fédération.</div>
</body></html>`)
  w.document.close()
  w.focus()
  // Impression déclenchée depuis la page parente (aucun script en ligne : compatible CSP)
  setTimeout(() => w.print(), 400)
  return true
}
