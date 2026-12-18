import { useCallback, useEffect, useMemo, useState } from "react"
import { Wallet, Plus, Printer, Ban, Download, Phone, Save } from "lucide-react"
import { supabase } from "../../services/supabase"
import { useAuth } from "../../context/AuthContext"
import { MODES_PAIEMENT, formatFCFA, formatDate, formatNombre } from "../../lib/constants"
import { imprimerRecu } from "../../lib/recu"
import { EnTetePage, CarteStat, Chargement, Vide, Badge, Modale, Alerte } from "../../components/ui/kit"
import PaiementForm from "../../components/modal/PaiementForm"

function exporter(lignes, praticiens) {
  const c = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`
  const csv = [["Reçu", "Date", "Praticien", "N° membre", "Objet", "Année", "Mode", "Référence", "Montant", "Statut"],
    ...lignes.map((p) => {
      const pr = praticiens[p.praticien_id] || {}
      return [p.recu_numero, formatDate(p.created_at), `${pr.nom || ""} ${pr.prenom || ""}`, pr.numero_adherent, p.libelle, p.annee, MODES_PAIEMENT[p.mode], p.reference, p.montant, p.statut]
    })].map((l) => l.map(c).join(";")).join("\n")
  const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }))
  const a = document.createElement("a")
  a.href = url
  a.download = `encaissements-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function Tarifs() {
  const [tarifs, setTarifs] = useState([])
  const [message, setMessage] = useState({})
  useEffect(() => { supabase.from("tarifs").select("*").order("created_at").then(({ data }) => setTarifs(data || [])) }, [])
  const maj = (id, champ, val) => setTarifs((t) => t.map((x) => (x.id === id ? { ...x, [champ]: val } : x)))
  const enregistrer = async (t) => {
    const { error } = await supabase.from("tarifs").update({ libelle: t.libelle, montant: Number(t.montant) || 0, actif: t.actif }).eq("id", t.id)
    setMessage(error ? { type: "erreur", texte: error.message } : { type: "succes", texte: `« ${t.libelle} » enregistré.` })
  }
  return (
    <div className="carte overflow-hidden">
      <div className="border-b border-stone-100 px-6 py-4">
        <h2 className="font-semibold text-stone-900">Grille tarifaire</h2>
        <p className="text-xs text-stone-500">Montants proposés par défaut lors d'un encaissement (modifiables à tout moment).</p>
      </div>
      <div className="p-4"><Alerte type={message.type}>{message.texte}</Alerte></div>
      <table className="tableau">
        <thead><tr><th>Prestation</th><th>Montant (FCFA)</th><th>Périodicité</th><th>Active</th><th /></tr></thead>
        <tbody>
          {tarifs.map((t) => (
            <tr key={t.id}>
              <td><input className="champ" value={t.libelle} onChange={(e) => maj(t.id, "libelle", e.target.value)} /></td>
              <td><input type="number" min={0} className="champ w-32" value={t.montant} onChange={(e) => maj(t.id, "montant", e.target.value)} /></td>
              <td className="text-stone-500">{t.periodicite === "annuel" ? "Annuelle" : "Unique"}</td>
              <td><input type="checkbox" checked={t.actif} onChange={(e) => maj(t.id, "actif", e.target.checked)} className="h-4 w-4 accent-foret-700" /></td>
              <td className="text-right"><button onClick={() => enregistrer(t)} className="btn-secondaire btn-sm"><Save size={14} /> Enregistrer</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function CotisationsPage() {
  const { role } = useAuth()
  const admin = role === "admin_federation"
  const anneeCourante = new Date().getFullYear()
  const [onglet, setOnglet] = useState("encaissements")
  const [paiements, setPaiements] = useState([])
  const [praticiens, setPraticiens] = useState({})
  const [loading, setLoading] = useState(true)
  const [annee, setAnnee] = useState(String(anneeCourante))
  const [mode, setMode] = useState("")
  const [nouveau, setNouveau] = useState(null)
  const [erreur, setErreur] = useState("")

  const charger = useCallback(async () => {
    setLoading(true)
    const [{ data: pai }, { data: prat }] = await Promise.all([
      supabase.from("paiements").select("*").order("created_at", { ascending: false }),
      supabase.from("praticiens").select("id, nom, prenom, numero_adherent, telephone, statut").neq("statut", "supprime"),
    ])
    setPaiements(pai || [])
    setPraticiens(Object.fromEntries((prat || []).map((p) => [p.id, p])))
    setLoading(false)
  }, [])
  useEffect(() => { charger() }, [charger])

  const filtres = paiements.filter((p) => (!annee || new Date(p.created_at).getFullYear() === Number(annee)) && (!mode || p.mode === mode))
  const valides = filtres.filter((p) => p.statut === "paye")
  const total = valides.reduce((s, p) => s + p.montant, 0)
  const mobile = valides.filter((p) => ["orange_money", "moov_money"].includes(p.mode)).reduce((s, p) => s + p.montant, 0)

  const aJour = useMemo(() => new Set(paiements.filter((p) => p.statut === "paye" && p.tarif_code === "cotisation" && p.annee === anneeCourante).map((p) => p.praticien_id)), [paiements, anneeCourante])
  const enRetard = Object.values(praticiens).filter((p) => p.statut === "certifie" && !aJour.has(p.id))
  const annees = [...new Set([anneeCourante, ...paiements.map((p) => new Date(p.created_at).getFullYear())])].sort((a, b) => b - a)

  const annuler = async (p) => {
    if (!window.confirm(`Annuler le reçu ${p.recu_numero} ? Il restera visible comme annulé.`)) return
    const { error } = await supabase.from("paiements").update({ statut: "annule" }).eq("id", p.id)
    if (error) setErreur(error.message)
    charger()
  }

  const onglets = [["encaissements", "Encaissements"], ["relances", `Cotisations ${anneeCourante} en retard (${enRetard.length})`], admin && ["tarifs", "Tarifs"]].filter(Boolean)

  return (
    <>
      <EnTetePage
        icone={Wallet}
        titre="Cotisations & services"
        sousTitre="Adhésions, cotisations annuelles, cartes et attestations : chaque encaissement produit un reçu numéroté."
        actions={<>
          <button onClick={() => exporter(filtres, praticiens)} className="btn-secondaire"><Download size={16} /> Export</button>
          <button onClick={() => setNouveau({})} className="btn-primaire"><Plus size={16} /> Encaisser</button>
        </>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <CarteStat label={annee ? `Encaissé en ${annee}` : "Encaissé au total"} valeur={formatFCFA(total)} icone={Wallet} accent="or" aide={`${valides.length} reçu(s)`} />
        <CarteStat label="Dont mobile money" valeur={formatFCFA(mobile)} aide={total ? `${Math.round((mobile / total) * 100)} % du total` : "—"} />
        <CarteStat label={`À jour ${anneeCourante}`} valeur={`${formatNombre(aJour.size)} / ${formatNombre(aJour.size + enRetard.length)}`} aide="Praticiens certifiés ayant réglé leur cotisation" accent="sky" />
      </div>

      <div className="my-5 flex gap-1 overflow-x-auto rounded-2xl bg-white p-1 ring-1 ring-stone-200">
        {onglets.map(([k, l]) => (
          <button key={k} onClick={() => setOnglet(k)} className={`shrink-0 rounded-xl px-4 py-2 text-sm font-medium ${onglet === k ? "bg-foret-900 text-white" : "text-stone-600 hover:bg-stone-50"}`}>{l}</button>
        ))}
      </div>
      <div className="mb-4"><Alerte>{erreur}</Alerte></div>

      {loading ? <Chargement /> : onglet === "tarifs" ? <Tarifs /> : onglet === "relances" ? (
        <div className="carte overflow-hidden">
          {enRetard.length === 0 ? <Vide titre="Tout le monde est à jour" texte={`Tous les praticiens certifiés ont réglé la cotisation ${anneeCourante}.`} /> : (
            <table className="tableau">
              <thead><tr><th>Praticien</th><th>N° membre</th><th>Téléphone</th><th /></tr></thead>
              <tbody>
                {enRetard.map((p) => (
                  <tr key={p.id}>
                    <td className="font-semibold">{p.nom} {p.prenom}</td>
                    <td className="font-mono text-xs">{p.numero_adherent}</td>
                    <td>{p.telephone && <a href={`tel:${p.telephone}`} className="inline-flex items-center gap-1.5 text-foret-700 hover:underline"><Phone size={13} /> {p.telephone}</a>}</td>
                    <td className="text-right"><button onClick={() => setNouveau({ praticien: p })} className="btn-secondaire btn-sm">Encaisser</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="carte overflow-hidden">
          <div className="flex flex-col gap-2 border-b border-stone-100 p-3 sm:flex-row">
            <select className="champ sm:w-40" value={annee} onChange={(e) => setAnnee(e.target.value)}>
              <option value="">Toutes années</option>
              {annees.map((a) => <option key={a}>{a}</option>)}
            </select>
            <select className="champ sm:w-52" value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="">Tous les modes</option>
              {Object.entries(MODES_PAIEMENT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          {filtres.length === 0 ? <Vide titre="Aucun encaissement" texte="Les paiements enregistrés apparaîtront ici avec leur reçu." /> : (
            <div className="overflow-x-auto">
              <table className="tableau">
                <thead><tr><th>Reçu</th><th>Praticien</th><th>Objet</th><th className="hidden md:table-cell">Mode</th><th className="text-right">Montant</th><th /></tr></thead>
                <tbody>
                  {filtres.map((p) => {
                    const pr = praticiens[p.praticien_id]
                    return (
                      <tr key={p.id} className={p.statut === "annule" ? "opacity-50" : ""}>
                        <td><p className="font-mono text-xs">{p.recu_numero}</p><p className="text-xs text-stone-400">{formatDate(p.created_at)}</p></td>
                        <td className="font-medium">{pr ? `${pr.nom} ${pr.prenom}` : "—"}</td>
                        <td>{p.libelle} {p.annee || ""} {p.statut === "annule" && <Badge ton="red">Annulé</Badge>}</td>
                        <td className="hidden text-stone-500 md:table-cell">{MODES_PAIEMENT[p.mode]}{p.reference && <span className="block font-mono text-[11px]">{p.reference}</span>}</td>
                        <td className="text-right font-semibold tabular-nums">{formatFCFA(p.montant)}</td>
                        <td className="whitespace-nowrap text-right">
                          <button onClick={() => imprimerRecu(p, pr)} className="rounded-lg p-2 text-stone-500 hover:bg-stone-100" aria-label="Imprimer le reçu"><Printer size={15} /></button>
                          {admin && p.statut === "paye" && <button onClick={() => annuler(p)} className="rounded-lg p-2 text-stone-400 hover:bg-red-50 hover:text-red-600" aria-label="Annuler"><Ban size={15} /></button>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <Modale ouvert={!!nouveau} onFermer={() => { setNouveau(null); charger() }} titre="Encaisser un paiement">
        {nouveau && <PaiementForm praticien={nouveau.praticien} />}
      </Modale>
    </>
  )
}
