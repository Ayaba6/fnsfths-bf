import {
  LayoutDashboard, Users, Network, Building2, CreditCard, Award, FileText,
  Wallet, ShoppingBag, PackageCheck, Mail, Settings, Store, Landmark, IdCard, Inbox,
} from "lucide-react"

/**
 * Navigation de l'application par rôle.
 * Une entrée est soit un lien direct ({ to, icon, label }), soit un module
 * dépliable ({ module, icon, liens: [...] }).
 * `compteur` renvoie vers une clé de useCompteurs (pastille d'éléments en attente).
 */
const ACCUEIL = (base) => ({ to: base, icon: LayoutDashboard, label: "Tableau de bord", fin: true })

export const MENUS = {
  admin_federation: [
    ACCUEIL("/admin"),
    { module: "Membres", icon: IdCard, liens: [
      { to: "/admin/praticiens", icon: Users, label: "Praticiens", fin: true, compteur: "dossiers" },
      { to: "/admin/praticiens/carte", icon: CreditCard, label: "Cartes de membre" },
      { to: "/admin/attestations", icon: Award, label: "Attestations" },
    ] },
    { module: "Structures", icon: Landmark, liens: [
      { to: "/admin/reseaux", icon: Network, label: "Réseaux régionaux" },
      { to: "/admin/associations", icon: Building2, label: "Associations" },
    ] },
    { module: "Finances", icon: Wallet, liens: [
      { to: "/admin/cotisations", icon: Wallet, label: "Cotisations & services" },
    ] },
    { module: "Boutique", icon: Store, liens: [
      { to: "/admin/boutique", icon: ShoppingBag, label: "Produits labellisés", compteur: "produits" },
      { to: "/admin/commandes", icon: PackageCheck, label: "Commandes", compteur: "commandes" },
    ] },
    { module: "Secrétariat", icon: Inbox, liens: [
      { to: "/admin/messages", icon: Mail, label: "Messages reçus", compteur: "messages" },
      { to: "/admin/lettres", icon: FileText, label: "Lettres administratives" },
    ] },
  ],
  reseau: [
    ACCUEIL("/reseau"),
    { module: "Mon réseau", icon: Landmark, liens: [
      { to: "/reseau/associations", icon: Building2, label: "Mes associations" },
      { to: "/reseau/praticiens", icon: Users, label: "Mes praticiens" },
    ] },
    { module: "Revenus", icon: Wallet, liens: [
      { to: "/reseau/cotisations", icon: Wallet, label: "Cotisations" },
      { to: "/reseau/boutique", icon: ShoppingBag, label: "Produits" },
    ] },
  ],
  association: [
    ACCUEIL("/association"),
    { module: "Membres", icon: IdCard, liens: [
      { to: "/association/praticiens", icon: Users, label: "Praticiens", compteur: "dossiers" },
    ] },
    { module: "Revenus", icon: Wallet, liens: [
      { to: "/association/cotisations", icon: Wallet, label: "Cotisations" },
      { to: "/association/boutique", icon: ShoppingBag, label: "Produits" },
    ] },
  ],
}

export const LIEN_PARAMETRES = { to: "/parametres", icon: Settings, label: "Paramètres" }

/** Le lien correspond-il à l'adresse (en respectant `fin` = correspondance exacte) ? */
export const correspond = (lien, pathname) =>
  lien.fin ? pathname === lien.to : pathname === lien.to || pathname.startsWith(`${lien.to}/`)

/** Toutes les entrées à plat, pour la recherche et le fil d'Ariane. */
export function liensDuRole(role) {
  const liens = (MENUS[role] || []).flatMap((e) =>
    e.module ? e.liens.map((l) => ({ ...l, section: e.module })) : [{ ...e, section: "Accueil" }])
  return [...liens, { ...LIEN_PARAMETRES, section: "Compte" }]
}

/** Lien le plus spécifique correspondant à l'adresse courante. */
export function pageCourante(role, pathname) {
  return liensDuRole(role)
    .filter((l) => pathname === l.to || pathname.startsWith(`${l.to}/`))
    .sort((a, b) => b.to.length - a.to.length)[0]
}
