import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Search, MapPin, Phone, BadgeCheck, Filter } from "lucide-react"
import PublicLayout, { Bandeau } from "./layout/PublicLayout"
import { supabase } from "../../services/supabase"
import { REGIONS_BF, initiales } from "../../lib/constants"
import { Chargement, Vide } from "../../components/ui/kit"

export default function PublicPage() {
  const [praticiens, setPraticiens] = useState([])
  const [loading, setLoading] = useState(true)
  const [erreur, setErreur] = useState(false)
  const [recherche, setRecherche] = useState("")
  const [region, setRegion] = useState("")

  useEffect(() => {
    // Vue publique : uniquement les membres certifiés et des colonnes non sensibles
    supabase
      .from("annuaire_public")
      .select("id, nom, prenom, region, specialite, profession, numero_adherent, telephone")
      .order("nom")
      .then(({ data, error }) => {
        if (error) setErreur(true)
        setPraticiens(data || [])
        setLoading(false)
      })
  }, [])

  const filtres = useMemo(() => {
    const q = recherche.trim().toLowerCase()
    return praticiens.filter((p) => {
      const texte = `${p.nom} ${p.prenom} ${p.specialite || ""} ${p.numero_adherent || ""}`.toLowerCase()
      return (!q || texte.includes(q)) && (!region || p.region === region)
    })
  }, [praticiens, recherche, region])

  return (
    <PublicLayout titre="Annuaire officiel" description="Annuaire officiel des tradipraticiens et herboristes certifiés par la FNSFTHS-BF.">
      <Bandeau
        surtitre="Annuaire officiel"
        titre="Praticiens certifiés par la fédération"
        texte="Seuls les membres dont le dossier a été vérifié et certifié par le bureau national apparaissent ici."
      >
        <div className="mt-8 grid max-w-3xl gap-2 rounded-2xl bg-white p-2 shadow-eleve sm:grid-cols-[1fr_220px]">
          <label className="relative">
            <Search size={18} className="absolute left-3.5 top-3.5 text-stone-400" />
            <input
              className="champ border-0 pl-10 focus:ring-0"
              placeholder="Nom, spécialité ou numéro de carte"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              aria-label="Rechercher"
            />
          </label>
          <label className="relative">
            <Filter size={16} className="absolute left-3.5 top-3.5 text-stone-400" />
            <select className="champ border-0 bg-stone-50 pl-10" value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Région">
              <option value="">Toutes les régions</option>
              {REGIONS_BF.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
        </div>
      </Bandeau>

      <section className="mx-auto max-w-7xl px-6 py-12">
        {loading ? (
          <Chargement texte="Chargement de l'annuaire…" />
        ) : erreur ? (
          <Vide titre="Annuaire momentanément indisponible" texte="Merci de réessayer dans quelques instants." />
        ) : (
          <>
            <p className="mb-6 text-sm text-stone-500">
              <span className="font-semibold text-foret-900">{filtres.length}</span> praticien{filtres.length > 1 ? "s" : ""} certifié{filtres.length > 1 ? "s" : ""}
            </p>
            {filtres.length === 0 ? (
              <div className="carte"><Vide titre="Aucun résultat" texte="Modifiez votre recherche ou choisissez une autre région." /></div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtres.map((p) => (
                  <article key={p.id} className="carte flex flex-col p-5 transition hover:shadow-eleve">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-foret-900 font-serif text-lg font-bold text-or-300">
                        {initiales(p.nom, p.prenom)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-foret-950">{p.nom} {p.prenom}</h3>
                        <p className="truncate text-sm text-stone-500">{p.specialite || p.profession || "Tradipraticien"}</p>
                      </div>
                      <BadgeCheck size={20} className="ml-auto shrink-0 text-foret-600" aria-label="Certifié" />
                    </div>
                    <div className="mt-4 space-y-1.5 text-sm text-stone-600">
                      {p.region && <p className="flex items-center gap-2"><MapPin size={14} className="text-stone-400" /> {p.region}</p>}
                      <p className="font-mono text-xs text-stone-400">{p.numero_adherent}</p>
                    </div>
                    <div className="mt-5 flex gap-2 border-t border-stone-100 pt-4">
                      {p.telephone && (
                        <a href={`tel:${p.telephone.replace(/\s/g, "")}`} className="btn-primaire btn-sm flex-1">
                          <Phone size={14} /> Appeler
                        </a>
                      )}
                      <Link to={`/verifier/${encodeURIComponent(p.numero_adherent || "")}`} className="btn-secondaire btn-sm flex-1">Vérifier</Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </PublicLayout>
  )
}
