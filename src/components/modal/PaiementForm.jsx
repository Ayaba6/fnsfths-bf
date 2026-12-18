import { useEffect, useMemo, useState } from "react"
import { CheckCircle2, Printer, Search } from "lucide-react"
import { supabase } from "../../services/supabase"
import { MODES_PAIEMENT, formatFCFA } from "../../lib/constants"
import { imprimerRecu } from "../../lib/recu"
import { Champ, Alerte, Spinner } from "../ui/kit"

export default function PaiementForm({ praticien: praticienInitial, onSuccess }) {
  const [tarifs, setTarifs] = useState([])
  const [praticiens, setPraticiens] = useState([])
  const [recherche, setRecherche] = useState("")
  const [praticien, setPraticien] = useState(praticienInitial || null)
  const [form, setForm] = useState({ tarif_code: "", libelle: "", montant: "", annee: new Date().getFullYear(), mode: "especes", reference: "" })
  const [loading, setLoading] = useState(false)
  const [erreur, setErreur] = useState("")
  const [recu, setRecu] = useState(null)

  useEffect(() => {
    supabase.from("tarifs").select("*").eq("actif", true).order("montant").then(({ data }) => setTarifs(data || []))
    if (!praticienInitial) {
      supabase.from("praticiens").select("id, nom, prenom, numero_adherent").neq("statut", "supprime").order("nom").limit(1000)
        .then(({ data }) => setPraticiens(data || []))
    }
  }, [praticienInitial])

  const suggestions = useMemo(() => {
    const q = recherche.trim().toLowerCase()
    if (!q) return []
    return praticiens.filter((p) => `${p.nom} ${p.prenom} ${p.numero_adherent}`.toLowerCase().includes(q)).slice(0, 6)
  }, [recherche, praticiens])

  const choisirTarif = (code) => {
    const t = tarifs.find((x) => x.code === code)
    setForm((f) => ({ ...f, tarif_code: code, libelle: t?.libelle || "", montant: t?.montant ?? "" }))
  }

  const tarifChoisi = tarifs.find((t) => t.code === form.tarif_code)

  const enregistrer = async (e) => {
    e.preventDefault()
    setErreur("")
    if (!praticien) return setErreur("Choisissez un praticien.")
    const montant = parseInt(form.montant, 10)
    if (!montant || montant <= 0) return setErreur("Montant invalide.")
    if (form.mode !== "especes" && !form.reference.trim()) return setErreur("Indiquez la référence de la transaction.")
    setLoading(true)
    const { data, error } = await supabase.from("paiements").insert([{
      praticien_id: praticien.id,
      tarif_code: tarifChoisi ? form.tarif_code : null,
      libelle: form.libelle.trim() || tarifChoisi?.libelle || "Paiement",
      annee: tarifChoisi?.periodicite === "annuel" ? Number(form.annee) : null,
      montant,
      mode: form.mode,
      reference: form.reference.trim() || null,
    }]).select().single()
    setLoading(false)
    if (error) return setErreur(error.message)
    setRecu(data)
    onSuccess?.(data)
  }

  if (recu) {
    return (
      <div className="py-6 text-center">
        <CheckCircle2 size={44} className="mx-auto text-foret-600" />
        <p className="mt-3 text-lg font-semibold text-foret-950">Paiement enregistré</p>
        <p className="text-sm text-stone-500">Reçu <span className="font-mono">{recu.recu_numero}</span> · {formatFCFA(recu.montant)}</p>
        <button onClick={() => imprimerRecu(recu, praticien)} className="btn-primaire mt-6"><Printer size={16} /> Imprimer le reçu</button>
      </div>
    )
  }

  return (
    <form onSubmit={enregistrer} className="space-y-4">
      {praticien ? (
        <div className="flex items-center justify-between rounded-xl bg-foret-50 px-4 py-3">
          <div>
            <p className="font-semibold text-foret-950">{praticien.nom} {praticien.prenom}</p>
            <p className="font-mono text-xs text-stone-500">{praticien.numero_adherent}</p>
          </div>
          {!praticienInitial && <button type="button" onClick={() => setPraticien(null)} className="btn-fantome btn-sm">Changer</button>}
        </div>
      ) : (
        <div className="relative">
          <span className="etiquette">Praticien</span>
          <Search size={16} className="absolute left-3.5 top-[34px] text-stone-400" />
          <input className="champ pl-10" placeholder="Nom ou numéro de carte" value={recherche} onChange={(e) => setRecherche(e.target.value)} autoFocus />
          {suggestions.length > 0 && (
            <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-stone-200 bg-white shadow-eleve">
              {suggestions.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => { setPraticien(p); setRecherche("") }} className="flex w-full justify-between px-4 py-2.5 text-left text-sm hover:bg-stone-50">
                    <span>{p.nom} {p.prenom}</span><span className="font-mono text-xs text-stone-400">{p.numero_adherent}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Prestation">
          <select required className="champ" value={form.tarif_code} onChange={(e) => choisirTarif(e.target.value)}>
            <option value="">Choisir…</option>
            {tarifs.map((t) => <option key={t.code} value={t.code}>{t.libelle} — {formatFCFA(t.montant)}</option>)}
            <option value="__libre__">Autre (montant libre)</option>
          </select>
        </Champ>
        <Champ label="Montant (FCFA)"><input required type="number" min={1} step={1} className="champ" value={form.montant} onChange={(e) => setForm({ ...form, montant: e.target.value })} /></Champ>
        {form.tarif_code === "__libre__" && <Champ label="Libellé"><input required maxLength={120} className="champ" value={form.libelle} onChange={(e) => setForm({ ...form, libelle: e.target.value })} /></Champ>}
        {tarifChoisi?.periodicite === "annuel" && (
          <Champ label="Année couverte"><input type="number" min={2020} max={2100} className="champ" value={form.annee} onChange={(e) => setForm({ ...form, annee: e.target.value })} /></Champ>
        )}
        <Champ label="Mode de paiement">
          <select className="champ" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
            {Object.entries(MODES_PAIEMENT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Champ>
        {form.mode !== "especes" && (
          <Champ label="Référence de transaction"><input maxLength={80} className="champ font-mono" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="Ex. ID Orange Money" /></Champ>
        )}
      </div>
      <Alerte>{erreur}</Alerte>
      <button disabled={loading} className="btn-primaire w-full py-3">{loading ? <Spinner /> : "Encaisser et générer le reçu"}</button>
    </form>
  )
}
