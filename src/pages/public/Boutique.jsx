import { useEffect, useMemo, useState } from "react"
import { ShoppingBag, Plus, Minus, Trash2, Leaf, MapPin, CheckCircle2, Info } from "lucide-react"
import PublicLayout, { Bandeau } from "./layout/PublicLayout"
import { supabase } from "../../services/supabase"
import { urlBoutique } from "../../lib/storage"
import { formatFCFA, FEDERATION } from "../../lib/constants"
import { Chargement, Vide, Modale, Champ, Alerte, Spinner } from "../../components/ui/kit"

const CLE_PANIER = "fnsfths-panier"

function usePanier() {
  const [panier, setPanier] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CLE_PANIER)) || {} } catch { return {} }
  })
  useEffect(() => { localStorage.setItem(CLE_PANIER, JSON.stringify(panier)) }, [panier])
  const changer = (id, delta) => setPanier((p) => {
    const q = Math.max(0, Math.min(100, (p[id] || 0) + delta))
    const n = { ...p }
    if (q === 0) delete n[id]; else n[id] = q
    return n
  })
  return { panier, changer, vider: () => setPanier({}) }
}

export default function Boutique() {
  const [produits, setProduits] = useState([])
  const [loading, setLoading] = useState(true)
  const [categorie, setCategorie] = useState("")
  const { panier, changer, vider } = usePanier()
  const [commande, setCommande] = useState(false)
  const [form, setForm] = useState({ nom: "", telephone: "", ville: "", note: "", site: "" })
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState("")
  const [numero, setNumero] = useState("")

  useEffect(() => {
    supabase.from("boutique_public").select("*").order("nom").then(({ data }) => {
      setProduits(data || [])
      setLoading(false)
    })
  }, [])

  const categories = useMemo(() => [...new Set(produits.map((p) => p.categorie).filter(Boolean))], [produits])
  const visibles = produits.filter((p) => !categorie || p.categorie === categorie)
  const lignes = produits.filter((p) => panier[p.id]).map((p) => ({ ...p, quantite: panier[p.id] }))
  const total = lignes.reduce((s, l) => s + l.prix * l.quantite, 0)
  const nbArticles = lignes.reduce((s, l) => s + l.quantite, 0)

  const valider = async (e) => {
    e.preventDefault()
    if (form.site) return // champ piège anti-robots
    setErreur("")
    if (!/^[+\d\s]{8,20}$/.test(form.telephone)) return setErreur("Numéro de téléphone invalide.")
    setEnvoi(true)
    const { data, error } = await supabase.rpc("passer_commande", {
      p_nom: form.nom, p_telephone: form.telephone, p_ville: form.ville, p_note: form.note,
      p_lignes: lignes.map((l) => ({ produit_id: l.id, quantite: l.quantite })),
    })
    setEnvoi(false)
    if (error) return setErreur("La commande n'a pas pu être enregistrée. Un produit est peut-être épuisé.")
    setNumero(data)
    vider()
  }

  return (
    <PublicLayout titre="Boutique" description="Produits de pharmacopée traditionnelle issus de praticiens certifiés et labellisés par la FNSFTHS-BF.">
      <Bandeau
        surtitre="Produits labellisés"
        titre="La pharmacopée burkinabè, contrôlée par la fédération"
        texte="Chaque produit provient d'un membre certifié et a été examiné par le bureau national avant d'être proposé."
      />

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8 flex items-start gap-3 rounded-2xl border border-or-200 bg-or-50 p-4 text-sm text-stone-700">
          <Info size={18} className="mt-0.5 shrink-0 text-or-700" />
          <p>Ces produits ne remplacent pas un avis médical. En cas de grossesse, de traitement en cours ou de symptômes persistants, consultez un professionnel de santé.</p>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setCategorie("")} className={`btn-sm btn ${!categorie ? "bg-foret-900 text-white" : "bg-white text-stone-600 ring-1 ring-stone-200"}`}>Tout</button>
            {categories.map((c) => (
              <button key={c} onClick={() => setCategorie(c)} className={`btn-sm btn ${categorie === c ? "bg-foret-900 text-white" : "bg-white text-stone-600 ring-1 ring-stone-200"}`}>{c}</button>
            ))}
          </div>
          <button onClick={() => { setNumero(""); setCommande(true) }} disabled={!nbArticles} className="btn-or">
            <ShoppingBag size={17} /> Panier {nbArticles > 0 && `(${nbArticles}) · ${formatFCFA(total)}`}
          </button>
        </div>

        {loading ? <Chargement /> : visibles.length === 0 ? (
          <div className="carte">
            <Vide titre="Catalogue en préparation" texte={`Les premiers produits labellisés arrivent bientôt. Pour toute demande : ${FEDERATION.telephone}.`} />
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibles.map((p) => {
              const q = panier[p.id] || 0
              const img = urlBoutique(p.image_path)
              return (
                <article key={p.id} className="carte flex flex-col overflow-hidden">
                  <div className="relative aspect-square bg-foret-50">
                    {img ? <img src={img} alt={p.nom} loading="lazy" className="h-full w-full object-cover" /> : (
                      <div className="flex h-full items-center justify-center text-foret-300"><Leaf size={48} /></div>
                    )}
                    {p.categorie && <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-foret-800">{p.categorie}</span>}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-semibold text-foret-950">{p.nom}</h3>
                    {p.description && <p className="mt-1 line-clamp-3 text-sm text-stone-600">{p.description}</p>}
                    {p.region && <p className="mt-2 flex items-center gap-1.5 text-xs text-stone-500"><MapPin size={12} /> {p.region}</p>}
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <p className="font-bold text-foret-900">{formatFCFA(p.prix)}{p.unite && <span className="text-xs font-normal text-stone-500"> / {p.unite}</span>}</p>
                      {!p.disponible ? <span className="text-xs font-semibold text-stone-400">Épuisé</span> : q === 0 ? (
                        <button onClick={() => changer(p.id, 1)} className="btn-primaire btn-sm"><Plus size={14} /> Ajouter</button>
                      ) : (
                        <div className="flex items-center gap-1 rounded-lg bg-stone-100 p-0.5">
                          <button onClick={() => changer(p.id, -1)} className="rounded-md p-1.5 hover:bg-white" aria-label="Retirer"><Minus size={14} /></button>
                          <span className="w-6 text-center text-sm font-semibold">{q}</span>
                          <button onClick={() => changer(p.id, 1)} className="rounded-md p-1.5 hover:bg-white" aria-label="Ajouter"><Plus size={14} /></button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <Modale ouvert={commande} onFermer={() => setCommande(false)} titre={numero ? "Commande enregistrée" : "Votre commande"} sousTitre={numero ? "" : "Paiement à la livraison ou par mobile money"}>
        {numero ? (
          <div className="py-6 text-center">
            <CheckCircle2 size={48} className="mx-auto text-foret-600" />
            <p className="mt-4 text-lg font-semibold text-foret-950">Merci ! Référence : <span className="font-mono">{numero}</span></p>
            <p className="mt-2 text-sm text-stone-600">Le secrétariat de la fédération vous appellera pour confirmer la commande et convenir de la livraison.</p>
            <button onClick={() => setCommande(false)} className="btn-primaire mt-6">Fermer</button>
          </div>
        ) : (
          <form onSubmit={valider} className="space-y-4">
            <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200">
              {lignes.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <span className="min-w-0 truncate">{l.quantite} × {l.nom}</span>
                  <span className="flex items-center gap-3 font-semibold">
                    {formatFCFA(l.prix * l.quantite)}
                    <button type="button" onClick={() => changer(l.id, -l.quantite)} className="text-stone-400 hover:text-red-600" aria-label="Supprimer"><Trash2 size={15} /></button>
                  </span>
                </li>
              ))}
              <li className="flex justify-between bg-stone-50 px-4 py-3 font-bold text-foret-950"><span>Total</span><span>{formatFCFA(total)}</span></li>
            </ul>
            <div className="grid gap-4 sm:grid-cols-2">
              <Champ label="Nom complet"><input required minLength={2} maxLength={120} className="champ" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} /></Champ>
              <Champ label="Téléphone"><input required type="tel" maxLength={20} className="champ" placeholder="+226 …" value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} /></Champ>
            </div>
            <Champ label="Ville / quartier"><input maxLength={80} className="champ" value={form.ville} onChange={(e) => setForm({ ...form, ville: e.target.value })} /></Champ>
            <Champ label="Précisions (facultatif)"><textarea rows={2} maxLength={1000} className="champ" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></Champ>
            <input tabIndex={-1} autoComplete="off" className="hidden" value={form.site} onChange={(e) => setForm({ ...form, site: e.target.value })} aria-hidden="true" />
            <Alerte>{erreur}</Alerte>
            <button disabled={envoi || !lignes.length} className="btn-primaire w-full py-3">{envoi ? <Spinner /> : "Envoyer ma commande"}</button>
          </form>
        )}
      </Modale>
    </PublicLayout>
  )
}
