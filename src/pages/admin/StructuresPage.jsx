import { useCallback, useEffect, useMemo, useState } from "react"
import { Network, Building2, Plus, Search, MapPin, Phone, Mail, KeyRound, Ban, Undo2, Trash2, Users } from "lucide-react"
import { supabase } from "../../services/supabase"
import { useAuth } from "../../context/AuthContext"
import { REGIONS_BF, formatDate } from "../../lib/constants"
import { gestionComptes, genererMotDePasse } from "../../lib/comptes"
import { EnTetePage, Chargement, Vide, Badge, Modale, Alerte } from "../../components/ui/kit"
import StructureForm from "../../components/modal/StructureForm"

/** Liste des réseaux (type="reseau") ou des associations (type="association"). */
export default function StructuresPage({ type }) {
  const { role } = useAuth()
  const admin = role === "admin_federation"
  const [liste, setListe] = useState([])
  const [effectifs, setEffectifs] = useState({})
  const [parents, setParents] = useState({})
  const [loading, setLoading] = useState(true)
  const [recherche, setRecherche] = useState("")
  const [region, setRegion] = useState("")
  const [creation, setCreation] = useState(false)
  const [message, setMessage] = useState({ type: "", texte: "" })

  const charger = useCallback(async () => {
    setLoading(true)
    const [{ data: orgs }, { data: prat }] = await Promise.all([
      supabase.from("organisations").select("*").neq("statut", "supprime").order("nom"),
      supabase.from("praticiens").select("association_id, reseau_id").neq("statut", "supprime"),
    ])
    const toutes = orgs || []
    const compte = {}
    ;(prat || []).forEach((p) => {
      if (p.association_id) compte[p.association_id] = (compte[p.association_id] || 0) + 1
      const reseau = p.reseau_id || toutes.find((o) => o.id === p.association_id)?.parent_id
      if (reseau && type === "reseau") compte[reseau] = (compte[reseau] || 0) + 1
    })
    setEffectifs(compte)
    setParents(Object.fromEntries(toutes.filter((o) => o.type === "reseau").map((o) => [o.id, o.nom])))
    setListe(toutes.filter((o) => o.type === type))
    setLoading(false)
  }, [type])
  useEffect(() => { charger() }, [charger])

  const filtres = useMemo(() => liste.filter((o) => {
    const q = recherche.trim().toLowerCase()
    return (!q || `${o.nom} ${o.responsable_nom} ${o.ville || ""}`.toLowerCase().includes(q)) && (!region || o.region === region)
  }), [liste, recherche, region])

  const changerStatut = async (o, statut) => {
    if (statut === "supprime" && !window.confirm(`Supprimer « ${o.nom} » ? Le compte d'accès ne pourra plus servir.`)) return
    const { error } = await supabase.from("organisations").update({ statut }).eq("id", o.id)
    setMessage(error ? { type: "erreur", texte: error.message } : { type: "succes", texte: "Statut mis à jour." })
    charger()
  }

  const reinitialiser = async (o) => {
    if (!window.confirm(`Générer un nouveau mot de passe pour « ${o.nom} » ?`)) return
    const mdp = genererMotDePasse()
    try {
      await gestionComptes("reset_password", { organisation_id: o.id, password: mdp })
      setMessage({ type: "succes", texte: `Nouveau mot de passe pour ${o.email} : ${mdp} (affiché une seule fois)` })
    } catch (err) {
      setMessage({ type: "erreur", texte: err.message })
    }
  }

  const reseau = type === "reseau"
  const peutCreer = reseau ? admin : ["admin_federation", "reseau"].includes(role)

  return (
    <>
      <EnTetePage
        icone={reseau ? Network : Building2}
        titre={reseau ? "Réseaux régionaux" : role === "reseau" ? "Mes associations" : "Associations locales"}
        sousTitre={reseau ? "Un réseau par région, avec son responsable et son accès." : "Les associations enregistrent les praticiens et encaissent les cotisations."}
        actions={peutCreer && <button onClick={() => setCreation(true)} className="btn-primaire"><Plus size={16} /> {reseau ? "Nouveau réseau" : "Nouvelle association"}</button>}
      />

      <div className="mb-4"><Alerte type={message.type}>{message.texte}</Alerte></div>

      <div className="mb-5 flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-3 text-stone-400" />
          <input className="champ pl-10" placeholder="Rechercher…" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
        </label>
        <select className="champ sm:w-56" value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">Toutes les régions</option>
          {REGIONS_BF.map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>

      {loading ? <Chargement /> : filtres.length === 0 ? (
        <div className="carte"><Vide titre="Aucune structure" texte="Créez la première pour commencer." /></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtres.map((o) => (
            <article key={o.id} className="carte flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate font-semibold text-foret-950">{o.nom}</h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-500"><MapPin size={12} /> {[o.ville, o.region].filter(Boolean).join(", ") || "—"}</p>
                </div>
                <Badge ton={o.statut === "actif" ? "green" : "red"}>{o.statut === "actif" ? "Actif" : "Suspendu"}</Badge>
              </div>
              {!reseau && o.parent_id && <p className="mt-3 text-xs text-stone-500">Réseau : <span className="font-medium text-stone-700">{parents[o.parent_id] || "—"}</span></p>}
              <div className="mt-4 space-y-1.5 text-sm text-stone-600">
                <p className="truncate">{o.responsable_nom || "Responsable non renseigné"}</p>
                {o.telephone && <a href={`tel:${o.telephone}`} className="flex items-center gap-2 hover:text-foret-800"><Phone size={13} /> {o.telephone}</a>}
                {o.email && <a href={`mailto:${o.email}`} className="flex items-center gap-2 truncate hover:text-foret-800"><Mail size={13} /> {o.email}</a>}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-stone-50 px-3 py-2 text-sm">
                <span className="flex items-center gap-2 text-stone-500"><Users size={14} /> Praticiens</span>
                <span className="font-bold text-foret-900">{effectifs[o.id] || 0}</span>
              </div>
              <p className="mt-3 text-[11px] text-stone-400">Créé le {formatDate(o.created_at)}</p>
              {admin && (
                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-stone-100 pt-4">
                  <button onClick={() => reinitialiser(o)} className="btn-fantome btn-sm"><KeyRound size={14} /> Mot de passe</button>
                  {o.statut === "actif"
                    ? <button onClick={() => changerStatut(o, "suspendu")} className="btn-fantome btn-sm"><Ban size={14} /> Suspendre</button>
                    : <button onClick={() => changerStatut(o, "actif")} className="btn-fantome btn-sm"><Undo2 size={14} /> Réactiver</button>}
                  <button onClick={() => changerStatut(o, "supprime")} className="btn-fantome btn-sm ml-auto text-red-600"><Trash2 size={14} /></button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <Modale ouvert={creation} onFermer={() => setCreation(false)} titre={reseau ? "Nouveau réseau régional" : "Nouvelle association"} sousTitre="Un compte de connexion est créé pour le responsable.">
        <StructureForm type={type} onSuccess={charger} />
      </Modale>
    </>
  )
}
