export const FEDERATION = {
  sigle: "FNSFTHS-BF",
  nom: "Fédération Nationale Sans Frontière des Tradipraticiens et Herboristes de Santé du Burkina Faso",
  nomCourt: "Fédération Nationale Sans Frontière des Tradipraticiens et Herboristes de Santé",
  telephone: "+226 70 53 30 30",
  telephoneLien: "tel:+22670533030",
  email: "contact@fnsfths-bf.org",
  siege: "Ouagadougou, Burkina Faso",
  creation: 2020,
}

export const REGIONS_BF = [
  "Boucle du Mouhoun", "Cascades", "Centre", "Centre-Est", "Centre-Nord",
  "Centre-Ouest", "Centre-Sud", "Est", "Hauts-Bassins", "Nord",
  "Plateau-Central", "Sahel", "Sud-Ouest",
]

export const SPECIALITES = [
  "Médecine traditionnelle", "Pharmacopée", "Herboristerie",
  "Ostéopathie traditionnelle", "Accouchement traditionnel", "Soins spirituels", "Consultation",
]

export const STATUTS_PRATICIEN = {
  en_attente: { label: "En attente", ton: "amber" },
  transmis_federation: { label: "Transmis à la fédération", ton: "blue" },
  certifie: { label: "Certifié", ton: "green" },
  suspendu: { label: "Suspendu", ton: "red" },
  rejete: { label: "Rejeté", ton: "red" },
  supprime: { label: "Supprimé", ton: "gray" },
}

export const STATUTS_PRODUIT = {
  brouillon: { label: "Brouillon", ton: "gray" },
  soumis: { label: "À valider", ton: "amber" },
  publie: { label: "Publié", ton: "green" },
  refuse: { label: "Refusé", ton: "red" },
  archive: { label: "Archivé", ton: "gray" },
}

export const STATUTS_COMMANDE = {
  nouvelle: { label: "Nouvelle", ton: "amber" },
  confirmee: { label: "Confirmée", ton: "blue" },
  livree: { label: "Livrée", ton: "green" },
  annulee: { label: "Annulée", ton: "red" },
}

export const MODES_PAIEMENT = {
  especes: "Espèces",
  orange_money: "Orange Money",
  moov_money: "Moov Money",
  virement: "Virement bancaire",
  autre: "Autre",
}

export const CATEGORIES_PRODUIT = [
  "Tisanes et infusions", "Poudres", "Huiles et baumes", "Savons", "Décoctions", "Plantes séchées", "Autre",
]

export const ROLES = {
  admin_federation: { label: "Bureau national", base: "/admin" },
  reseau: { label: "Réseau régional", base: "/reseau" },
  association: { label: "Association locale", base: "/association" },
}

const fcfa = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 })
export const formatFCFA = (n) => `${fcfa.format(Number(n) || 0)} FCFA`
export const formatNombre = (n) => fcfa.format(Number(n) || 0)
export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }) : "—"

export const initiales = (nom = "", prenom = "") =>
  `${(nom || "").trim()[0] || ""}${(prenom || "").trim()[0] || ""}`.toUpperCase() || "?"
