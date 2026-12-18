import {
  LayoutDashboard, Users, Network, Building2, CreditCard, Award, FileText,
  Wallet, ShoppingBag, PackageCheck, Mail, Settings,
} from "lucide-react"

/**
 * Navigation de l'application par rôle. `compteur` renvoie vers une clé de
 * useCompteurs pour afficher une pastille (éléments en attente).
 */
export const MENUS = {
  admin_federation: [
    { titre: "Pilotage", liens: [
      { to: "/admin", icon: LayoutDashboard, label: "Tableau de bord", fin: true },
      { to: "/admin/praticiens", icon: Users, label: "Praticiens", fin: true, compteur: "dossiers" },
    ] },
    { titre: "Structures", liens: [
      { to: "/admin/reseaux", icon: Network, label: "Réseaux régionaux" },
      { to: "/admin/associations", icon: Building2, label: "Associations" },
    ] },
    { titre: "Revenus", liens: [
      { to: "/admin/cotisations", icon: Wallet, label: "Cotisations & services" },
      { to: "/admin/boutique", icon: ShoppingBag, label: "Produits labellisés", compteur: "produits" },
      { to: "/admin/commandes", icon: PackageCheck, label: "Commandes", compteur: "commandes" },
    ] },
    { titre: "Documents", liens: [
      { to: "/admin/praticiens/carte", icon: CreditCard, label: "Cartes de membre" },
      { to: "/admin/attestations", icon: Award, label: "Attestations" },
      { to: "/admin/lettres", icon: FileText, label: "Lettres administratives" },
      { to: "/admin/messages", icon: Mail, label: "Messages reçus", compteur: "messages" },
    ] },
  ],
  reseau: [
    { titre: "Mon réseau", liens: [
      { to: "/reseau", icon: LayoutDashboard, label: "Tableau de bord", fin: true },
      { to: "/reseau/associations", icon: Building2, label: "Mes associations" },
      { to: "/reseau/praticiens", icon: Users, label: "Mes praticiens" },
    ] },
    { titre: "Revenus", liens: [
      { to: "/reseau/cotisations", icon: Wallet, label: "Cotisations" },
      { to: "/reseau/boutique", icon: ShoppingBag, label: "Produits" },
    ] },
  ],
  association: [
    { titre: "Mon association", liens: [
      { to: "/association", icon: LayoutDashboard, label: "Tableau de bord", fin: true },
      { to: "/association/praticiens", icon: Users, label: "Praticiens", compteur: "dossiers" },
    ] },
    { titre: "Revenus", liens: [
      { to: "/association/cotisations", icon: Wallet, label: "Cotisations" },
      { to: "/association/boutique", icon: ShoppingBag, label: "Produits" },
    ] },
  ],
}

export const LIEN_PARAMETRES = { to: "/parametres", icon: Settings, label: "Paramètres" }

/** Toutes les entrées à plat, pour la recherche et le fil d'Ariane. */
export function liensDuRole(role) {
  return [...(MENUS[role] || []).flatMap((s) => s.liens.map((l) => ({ ...l, section: s.titre }))), { ...LIEN_PARAMETRES, section: "Compte" }]
}

/** Lien le plus spécifique correspondant à l'adresse courante. */
export function pageCourante(role, pathname) {
  return liensDuRole(role)
    .filter((l) => pathname === l.to || pathname.startsWith(`${l.to}/`))
    .sort((a, b) => b.to.length - a.to.length)[0]
}
