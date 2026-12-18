import { Link } from "react-router-dom"
import PublicLayout, { Bandeau } from "./layout/PublicLayout"

export default function NotFound() {
  return (
    <PublicLayout titre="Page introuvable">
      <Bandeau surtitre="Erreur 404" titre="Ce chemin ne mène nulle part." texte="Le lien est peut-être incorrect ou la page a été déplacée.">
        <Link to="/" className="btn-or mt-8 px-6 py-3">Retour à l'accueil</Link>
      </Bandeau>
    </PublicLayout>
  )
}
