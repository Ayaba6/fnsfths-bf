import { useCallback, useEffect, useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import {
  Users, Search, Plus, Eye, Send, BadgeCheck, Ban, Undo2, Trash2, Wallet, CreditCard, FileText, Download,
} from "lucide-react"
import { supabase } from "../../services/supabase"
import { useAuth } from "../../context/AuthContext"
import { REGIONS_BF, STATUTS_PRATICIEN, MODES_PAIEMENT, formatDate, formatFCFA } from "../../lib/constants"
import { urlSignee } from "../../lib/storage"
import { EnTetePage, Chargement, Vide, StatutBadge, Modale, Avatar, Alerte } from "../../components/ui/kit"
import PraticienForm from "../../components/modal/PraticienForm"
import PaiementForm from "../../components/modal/PaiementForm"

function exporterCSV(lignes) {
  const entetes = ["Numéro", "Nom", "Prénom", "Téléphone", "Région", "Spécialité", "Statut", "Inscription"]
  const cellule = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`
  const csv = [entetes, ...lignes.map((p) => [
    p.numero_adherent, p.nom, p.prenom, p.telephone, p.region, p.specialite,
    STATUTS_PRATICIEN[p.statut]?.label || p.statut, formatDate(p.created_at),
  ])].map((l) => l.map(cellule).join(";")).join("\n")
  const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }))
  const a = document.createElement("a")
  a.href = url
  a.download = `praticiens-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function Document({ label, source }) {
  const ouvrir = async () => {
    const url = await urlSignee(source)
    if (url) window.open(url, "_blank", "noopener")
  }
  if (!source) return <span className="text-xs text-stone-400">{label} : non fourni</span>
  return (
    <button onClick={ouvrir} className="btn-secondaire btn-sm"><FileText size={14} /> {label}</button>
  )
}

function Detail({ praticien, role, onAction, onEncaisser }) {
  const [paiements, setPaiements] = useState(null)
  useEffect(() => {
    supabase.from("paiements").select("*").eq("praticien_id", praticien.id).order("created_at", { ascending: false })
      .then(({ data }) => setPaiements(data || []))
  }, [praticien.id])

  const p = praticien
  const admin = role === "admin_federation"
  const ligne = (label, val) => (
    <div className="flex justify-between gap-4 border-b border-stone-100 py-2.5 text-sm">
      <span className="text-stone-500">{label}</span><span className="text-right font-medium text-stone-800">{val || "—"}</span>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar photo={p.photo} nom={p.nom} prenom={p.prenom} taille="h-20 w-20" texte="text-xl" />
        <div>
          <p className="font-serif text-2xl font-bold text-foret-950">{p.nom} {p.prenom}</p>
          <p className="font-mono text-sm text-stone-500">{p.numero_adherent}</p>
          <div className="mt-1.5"><StatutBadge statut={p.statut} table={STATUTS_PRATICIEN} /></div>
        </div>
      </div>

      <div className="grid gap-x-8 md:grid-cols-2">
        <div>
          {ligne("Téléphone", p.telephone)}
          {ligne("E-mail", p.email)}
          {ligne("Date de naissance", p.date_naissance && formatDate(p.date_naissance))}
          {ligne("Profession", p.profession)}
        </div>
        <div>
          {ligne("Région", p.region)}
          {ligne("Commune / secteur", p.secteur)}
          {ligne("Spécialités", p.specialite)}
          {ligne("Personne à prévenir", [p.contact_urgence, p.contact_urgence_tel].filter(Boolean).join(" · "))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Document label="CNIB recto" source={p.cni_recto} />
        <Document label="CNIB verso" source={p.cni_verso} />
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Paiements</p>
          <button onClick={onEncaisser} className="btn-secondaire btn-sm"><Wallet size={14} /> Encaisser</button>
        </div>
        {paiements === null ? null : paiements.length === 0 ? (
          <p className="rounded-xl bg-stone-50 px-4 py-3 text-sm text-stone-500">Aucun paiement enregistré.</p>
        ) : (
          <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200 text-sm">
            {paiements.map((pa) => (
              <li key={pa.id} className="flex items-center justify-between px-4 py-2.5">
                <span>{pa.libelle} {pa.annee || ""} <span className="text-xs text-stone-400">· {MODES_PAIEMENT[pa.mode]} · {formatDate(pa.created_at)}</span></span>
                <span className={`font-semibold ${pa.statut === "annule" ? "text-stone-400 line-through" : ""}`}>{formatFCFA(pa.montant)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-stone-100 pt-5">
        {admin && p.statut !== "certifie" && <button onClick={() => onAction("certifie")} className="btn-primaire"><BadgeCheck size={16} /> Certifier</button>}
        {admin && p.statut === "certifie" && <Link to={`/admin/praticiens/carte/${p.id}`} className="btn-or"><CreditCard size={16} /> Carte de membre</Link>}
        {admin && p.statut === "certifie" && <button onClick={() => onAction("suspendu")} className="btn-secondaire text-red-600"><Ban size={16} /> Suspendre</button>}
        {admin && p.statut === "suspendu" && <button onClick={() => onAction("certifie")} className="btn-secondaire"><Undo2 size={16} /> Réactiver</button>}
        {(admin || role === "reseau") && ["en_attente", "transmis_federation"].includes(p.statut) && (
          <button onClick={() => onAction("rejete")} className="btn-secondaire text-red-600"><Ban size={16} /> Rejeter</button>
        )}
        {role === "association" && ["en_attente", "rejete"].includes(p.statut) && (
          <button onClick={() => onAction("transmis_federation")} className="btn-primaire"><Send size={16} /> Transmettre à la fédération</button>
        )}
        {(admin || (role === "association" && ["en_attente", "rejete"].includes(p.statut))) && (
          <button onClick={() => onAction("supprime")} className="btn-fantome ml-auto text-red-600"><Trash2 size={16} /> Retirer</button>
        )}
      </div>
    </div>
  )
}

export default function PraticiensPage() {
  const { role } = useAuth()
  const [praticiens, setPraticiens] = useState([])
  const [loading, setLoading] = useState(true)
  const [erreur, setErreur] = useState("")
  const [params] = useSearchParams()
  const [recherche, setRecherche] = useState(params.get("q") || "")
  useEffect(() => { if (params.get("q")) setRecherche(params.get("q")) }, [params])
  const [statut, setStatut] = useState("")
  const [region, setRegion] = useState("")
  const [selection, setSelection] = useState(null)
  const [creation, setCreation] = useState(false)
  const [encaissement, setEncaissement] = useState(null)

  // Le périmètre (association, réseau, national) est appliqué par la base (RLS)
  const charger = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase.from("praticiens").select("*").neq("statut", "supprime").order("created_at", { ascending: false })
    if (error) setErreur(error.message)
    setPraticiens(data || [])
    setLoading(false)
  }, [])
  useEffect(() => { charger() }, [charger])

  const compteurs = useMemo(() => praticiens.reduce((acc, p) => ({ ...acc, [p.statut]: (acc[p.statut] || 0) + 1 }), {}), [praticiens])

  const filtres = praticiens.filter((p) => {
    const q = recherche.trim().toLowerCase()
    return (!q || `${p.nom} ${p.prenom} ${p.numero_adherent} ${p.telephone}`.toLowerCase().includes(q))
      && (!statut || p.statut === statut) && (!region || p.region === region)
  })

  const action = async (nouveau) => {
    if (nouveau === "supprime" && !window.confirm("Retirer ce dossier ?")) return
    setErreur("")
    const { error } = await supabase.from("praticiens").update({ statut: nouveau }).eq("id", selection.id)
    if (error) return setErreur(error.message)
    setSelection(nouveau === "supprime" ? null : { ...selection, statut: nouveau })
    charger()
  }

  const transmettreTout = async () => {
    const ids = praticiens.filter((p) => p.statut === "en_attente").map((p) => p.id)
    if (!ids.length) return
    const { error } = await supabase.from("praticiens").update({ statut: "transmis_federation" }).in("id", ids)
    if (error) setErreur(error.message)
    charger()
  }

  const onglets = [
    ["", "Tous", praticiens.length],
    ["en_attente", "En attente", compteurs.en_attente],
    ["transmis_federation", "À certifier", compteurs.transmis_federation],
    ["certifie", "Certifiés", compteurs.certifie],
    ["suspendu", "Suspendus", compteurs.suspendu],
    ["rejete", "Rejetés", compteurs.rejete],
  ]

  return (
    <>
      <EnTetePage
        icone={Users}
        titre="Praticiens"
        sousTitre={role === "admin_federation" ? "Registre national : certification, suspension et cartes de membre." : "Dossiers de votre périmètre."}
        actions={<>
          {role === "association" && compteurs.en_attente > 0 && (
            <button onClick={transmettreTout} className="btn-secondaire"><Send size={16} /> Transmettre ({compteurs.en_attente})</button>
          )}
          <button onClick={() => exporterCSV(filtres)} className="btn-secondaire"><Download size={16} /> Export</button>
          <button onClick={() => setCreation(true)} className="btn-primaire"><Plus size={16} /> Nouveau dossier</button>
        </>}
      />

      <div className="mb-4 flex gap-1 overflow-x-auto rounded-2xl bg-white p-1 ring-1 ring-stone-200">
        {onglets.map(([val, label, n]) => (
          <button key={label} onClick={() => setStatut(val)} className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${statut === val ? "bg-foret-900 text-white" : "text-stone-600 hover:bg-stone-50"}`}>
            {label} <span className={`rounded-full px-1.5 text-[11px] ${statut === val ? "bg-white/15" : "bg-stone-100"}`}>{n || 0}</span>
          </button>
        ))}
      </div>

      <div className="carte overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-stone-100 p-3 sm:flex-row">
          <label className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-3 text-stone-400" />
            <input className="champ pl-10" placeholder="Nom, numéro, téléphone…" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
          </label>
          <select className="champ sm:w-56" value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">Toutes les régions</option>
            {REGIONS_BF.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div className="px-3 pt-3"><Alerte>{erreur}</Alerte></div>

        {loading ? <Chargement /> : filtres.length === 0 ? <Vide titre="Aucun dossier" texte="Aucun praticien ne correspond à ces critères." /> : (
          <div className="overflow-x-auto">
            <table className="tableau">
              <thead><tr><th>Praticien</th><th>N° de carte</th><th className="hidden md:table-cell">Région</th><th>Statut</th><th className="hidden lg:table-cell">Inscription</th><th /></tr></thead>
              <tbody>
                {filtres.map((p) => (
                  <tr key={p.id} className="cursor-pointer" onClick={() => setSelection(p)}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar photo={p.photo} nom={p.nom} prenom={p.prenom} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-stone-900">{p.nom} {p.prenom}</p>
                          <p className="truncate text-xs text-stone-500">{p.telephone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="font-mono text-xs text-stone-600">{p.numero_adherent}</td>
                    <td className="hidden md:table-cell">{p.region}</td>
                    <td><StatutBadge statut={p.statut} table={STATUTS_PRATICIEN} /></td>
                    <td className="hidden text-stone-500 lg:table-cell">{formatDate(p.created_at)}</td>
                    <td className="text-right"><Eye size={16} className="inline text-stone-400" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modale ouvert={!!selection} onFermer={() => setSelection(null)} titre="Dossier praticien" large>
        {selection && <Detail praticien={selection} role={role} onAction={action} onEncaisser={() => { setEncaissement(selection); setSelection(null) }} />}
      </Modale>
      <Modale ouvert={creation} onFermer={() => setCreation(false)} titre="Nouveau dossier praticien" sousTitre="Les pièces d'identité sont stockées dans un espace privé." large>
        <PraticienForm onSuccess={() => { setCreation(false); charger() }} />
      </Modale>
      <Modale ouvert={!!encaissement} onFermer={() => setEncaissement(null)} titre="Encaisser un paiement">
        {encaissement && <PaiementForm praticien={encaissement} />}
      </Modale>
    </>
  )
}
