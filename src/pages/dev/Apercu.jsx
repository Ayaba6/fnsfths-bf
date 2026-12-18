import { useSearchParams } from "react-router-dom"
import { AuthContext } from "../../context/AuthContext"
import Layout from "../../components/layout/Layout"
import TableauDeBord from "../app/TableauDeBord"

/** Aperçu visuel de l'application, sans session (développement uniquement). */
export default function Apercu() {
  const [params] = useSearchParams()
  const role = params.get("role") || "admin_federation"
  const valeur = {
    user: { id: "apercu", email: "apercu@exemple.org" },
    role,
    organisationId: null,
    organisation: role === "admin_federation" ? { nom: "Bureau national", responsable_nom: "Moussa ZOUNGRANA" } : { nom: "Association de démonstration", responsable_nom: "Awa OUÉDRAOGO" },
    loading: false,
    rafraichir: async () => {},
    deconnexion: async () => {},
  }
  return (
    <AuthContext.Provider value={valeur}>
      <Layout><TableauDeBord /></Layout>
    </AuthContext.Provider>
  )
}
