import { useEffect, useState } from "react"
import { useLocation } from "react-router-dom"
import { supabase } from "../../services/supabase"

const compter = (table, champ, valeur) =>
  supabase.from(table).select("id", { count: "exact", head: true }).eq(champ, valeur).then((r) => r.count || 0)

/** Éléments en attente pour le rôle connecté, rafraîchis à chaque changement de page. */
export function useCompteurs(role) {
  const { pathname } = useLocation()
  const [compteurs, setCompteurs] = useState({})

  useEffect(() => {
    let actif = true
    const charger = async () => {
      if (role === "admin_federation") {
        const [dossiers, commandes, messages, produits] = await Promise.all([
          compter("praticiens", "statut", "transmis_federation"),
          compter("commandes", "statut", "nouvelle"),
          compter("messages_contact", "statut", "nouveau"),
          compter("produits", "statut", "soumis"),
        ])
        return { dossiers, commandes, messages, produits }
      }
      if (role === "association") return { dossiers: await compter("praticiens", "statut", "en_attente") }
      return {}
    }
    charger().then((c) => actif && setCompteurs(c)).catch(() => {})
    return () => { actif = false }
  }, [role, pathname])

  return compteurs
}

export const LIBELLES_COMPTEURS = {
  dossiers: { admin_federation: "dossier(s) à certifier", association: "dossier(s) à transmettre" },
  commandes: { admin_federation: "nouvelle(s) commande(s)" },
  messages: { admin_federation: "message(s) non lu(s)" },
  produits: { admin_federation: "produit(s) à valider" },
}
