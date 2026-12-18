import PublicLayout, { Bandeau } from "./layout/PublicLayout"
import { FEDERATION } from "../../lib/constants"

export default function MentionsLegales() {
  return (
    <PublicLayout titre="Mentions légales">
      <Bandeau surtitre="Informations" titre="Mentions légales et données personnelles" />
      <section className="mx-auto max-w-3xl space-y-8 px-6 py-16 leading-relaxed text-stone-700">
        <div>
          <h2 className="font-serif text-2xl font-bold text-foret-950">Éditeur</h2>
          <p className="mt-2">{FEDERATION.nom} — {FEDERATION.siege}. Contact : {FEDERATION.email}, {FEDERATION.telephone}.</p>
        </div>
        <div>
          <h2 className="font-serif text-2xl font-bold text-foret-950">Données des membres</h2>
          <p className="mt-2">
            Les pièces d'identité, dates de naissance et contacts d'urgence des membres sont conservés dans un espace
            privé, accessible uniquement aux responsables habilités (association, réseau régional, bureau national).
            L'annuaire public n'affiche que les membres certifiés : nom, spécialité, région, numéro de carte et téléphone professionnel.
          </p>
        </div>
        <div>
          <h2 className="font-serif text-2xl font-bold text-foret-950">Vos droits</h2>
          <p className="mt-2">
            Conformément à la loi burkinabè relative à la protection des données à caractère personnel, vous pouvez demander
            l'accès, la rectification ou la suppression de vos données en écrivant à {FEDERATION.email}.
          </p>
        </div>
        <div>
          <h2 className="font-serif text-2xl font-bold text-foret-950">Formulaires</h2>
          <p className="mt-2">Les informations transmises par les formulaires de contact et de commande servent uniquement à traiter votre demande.</p>
        </div>
      </section>
    </PublicLayout>
  )
}
