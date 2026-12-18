import { useCallback, useEffect, useState } from "react"
import { ShoppingBag, Plus, Leaf, Check, X, Send, Archive, Pencil } from "lucide-react"
import { supabase } from "../../services/supabase"
import { useAuth } from "../../context/AuthContext"
import { CATEGORIES_PRODUIT, STATUTS_PRODUIT, formatFCFA } from "../../lib/constants"
import { envoyerFichier, urlBoutique, verifierFichier } from "../../lib/storage"
import { EnTetePage, Chargement, Vide, StatutBadge, Modale, Champ, Alerte, Spinner } from "../../components/ui/kit"

function ProduitForm({ produit, onSuccess }) {
  const { role } = useAuth()
  const [form, setForm] = useState({
    nom: produit?.nom || "", description: produit?.description || "", categorie: produit?.categorie || "",
    prix: produit?.prix ?? "", unite: produit?.unite || "", stock: produit?.stock ?? "", praticien_id: produit?.praticien_id || "",
  })
  const [image, setImage] = useState(null)
  const [praticiens, setPraticiens] = useState([])
  const [loading, setLoading] = useState(false)
  const [erreur, setErreur] = useState("")

  useEffect(() => {
    supabase.from("praticiens").select("id, nom, prenom").eq("statut", "certifie").order("nom").then(({ data }) => setPraticiens(data || []))
  }, [])

  const maj = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const enregistrer = async (soumettre) => {
    setErreur("")
    if (!form.nom.trim() || form.prix === "") return setErreur("Nom et prix sont obligatoires.")
    setLoading(true)
    try {
      const image_path = image ? await envoyerFichier("boutique", "produits", image) : produit?.image_path || null
      const statut = role === "admin_federation" ? produit?.statut || "publie" : soumettre ? "soumis" : "brouillon"
      const donnees = {
        nom: form.nom.trim(), description: form.description.trim() || null, categorie: form.categorie || null,
        prix: parseInt(form.prix, 10) || 0, unite: form.unite.trim() || null,
        stock: form.stock === "" ? null : parseInt(form.stock, 10), praticien_id: form.praticien_id || null,
        image_path, statut,
      }
      const { error } = produit
        ? await supabase.from("produits").update(donnees).eq("id", produit.id)
        : await supabase.from("produits").insert([donnees])
      if (error) throw error
      onSuccess?.()
    } catch (err) {
      setErreur(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Nom du produit"><input name="nom" maxLength={120} className="champ" value={form.nom} onChange={maj} /></Champ>
        <Champ label="Catégorie">
          <select name="categorie" className="champ" value={form.categorie} onChange={maj}>
            <option value="">Choisir…</option>{CATEGORIES_PRODUIT.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Champ>
        <Champ label="Prix (FCFA)"><input name="prix" type="number" min={0} className="champ" value={form.prix} onChange={maj} /></Champ>
        <Champ label="Unité" aide="Ex. sachet de 100 g, flacon de 50 ml"><input name="unite" maxLength={40} className="champ" value={form.unite} onChange={maj} /></Champ>
        <Champ label="Stock (vide = non suivi)"><input name="stock" type="number" min={0} className="champ" value={form.stock} onChange={maj} /></Champ>
        <Champ label="Praticien producteur">
          <select name="praticien_id" className="champ" value={form.praticien_id} onChange={maj}>
            <option value="">—</option>{praticiens.map((p) => <option key={p.id} value={p.id}>{p.nom} {p.prenom}</option>)}
          </select>
        </Champ>
      </div>
      <Champ label="Description" aide="Composition, usage traditionnel, conservation. Aucune promesse de guérison.">
        <textarea name="description" rows={4} maxLength={2000} className="champ resize-none" value={form.description} onChange={maj} />
      </Champ>
      <Champ label="Photo (JPG, PNG ou WEBP, 3 Mo max.)">
        <input type="file" accept="image/jpeg,image/png,image/webp" className="champ" onChange={(e) => {
          const f = e.target.files?.[0]; const m = verifierFichier(f); if (m) setErreur(m); else setImage(f)
        }} />
      </Champ>
      <Alerte>{erreur}</Alerte>
      <div className="flex flex-wrap gap-2">
        {role === "admin_federation" ? (
          <button disabled={loading} onClick={() => enregistrer(false)} className="btn-primaire flex-1">{loading ? <Spinner /> : produit ? "Enregistrer" : "Publier"}</button>
        ) : (<>
          <button disabled={loading} onClick={() => enregistrer(false)} className="btn-secondaire flex-1">Enregistrer en brouillon</button>
          <button disabled={loading} onClick={() => enregistrer(true)} className="btn-primaire flex-1">{loading ? <Spinner /> : <><Send size={15} /> Soumettre à la fédération</>}</button>
        </>)}
      </div>
    </div>
  )
}

export default function ProduitsPage() {
  const { role } = useAuth()
  const admin = role === "admin_federation"
  const [produits, setProduits] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtre, setFiltre] = useState(admin ? "soumis" : "")
  const [edition, setEdition] = useState(null)
  const [erreur, setErreur] = useState("")

  const charger = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase.from("produits").select("*").order("updated_at", { ascending: false })
    if (error) setErreur(error.message)
    setProduits(data || [])
    setLoading(false)
  }, [])
  useEffect(() => { charger() }, [charger])

  const changer = async (p, statut) => {
    let motif = null
    if (statut === "refuse") {
      motif = window.prompt("Motif du refus (transmis au déposant) :")
      if (motif === null) return
    }
    const { error } = await supabase.from("produits").update({ statut, motif_refus: motif }).eq("id", p.id)
    if (error) setErreur(error.message)
    charger()
  }

  const visibles = produits.filter((p) => !filtre || p.statut === filtre)
  const compte = (s) => produits.filter((p) => p.statut === s).length

  return (
    <>
      <EnTetePage
        icone={ShoppingBag}
        titre="Produits labellisés"
        sousTitre={admin ? "Validez les produits proposés avant leur publication dans la boutique publique." : "Proposez les produits de vos praticiens certifiés : la fédération les valide avant publication."}
        actions={<button onClick={() => setEdition({})} className="btn-primaire"><Plus size={16} /> Nouveau produit</button>}
      />

      <div className="mb-5 flex gap-1 overflow-x-auto rounded-2xl bg-white p-1 ring-1 ring-stone-200">
        {[["", "Tous", produits.length], ...Object.entries(STATUTS_PRODUIT).map(([k, v]) => [k, v.label, compte(k)])].map(([k, l, n]) => (
          <button key={l} onClick={() => setFiltre(k)} className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium ${filtre === k ? "bg-foret-900 text-white" : "text-stone-600 hover:bg-stone-50"}`}>
            {l} <span className={`rounded-full px-1.5 text-[11px] ${filtre === k ? "bg-white/15" : "bg-stone-100"}`}>{n}</span>
          </button>
        ))}
      </div>
      <div className="mb-4"><Alerte>{erreur}</Alerte></div>

      {loading ? <Chargement /> : visibles.length === 0 ? (
        <div className="carte"><Vide titre="Aucun produit" texte="Ajoutez un premier produit pour alimenter la boutique." /></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibles.map((p) => {
            const img = urlBoutique(p.image_path)
            return (
              <article key={p.id} className="carte flex overflow-hidden">
                <div className="w-28 shrink-0 bg-foret-50">
                  {img ? <img src={img} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-foret-300"><Leaf size={28} /></div>}
                </div>
                <div className="flex min-w-0 flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate font-semibold text-stone-900">{p.nom}</h3>
                    <StatutBadge statut={p.statut} table={STATUTS_PRODUIT} />
                  </div>
                  <p className="text-sm font-bold text-foret-800">{formatFCFA(p.prix)} {p.unite && <span className="font-normal text-stone-500">/ {p.unite}</span>}</p>
                  {p.statut === "refuse" && p.motif_refus && <p className="mt-1 text-xs text-red-600">Motif : {p.motif_refus}</p>}
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                    {(admin || ["brouillon", "refuse"].includes(p.statut)) && <button onClick={() => setEdition(p)} className="btn-fantome btn-sm"><Pencil size={13} /> Modifier</button>}
                    {admin && p.statut === "soumis" && <>
                      <button onClick={() => changer(p, "publie")} className="btn-primaire btn-sm"><Check size={13} /> Publier</button>
                      <button onClick={() => changer(p, "refuse")} className="btn-secondaire btn-sm text-red-600"><X size={13} /> Refuser</button>
                    </>}
                    {!admin && ["brouillon", "refuse"].includes(p.statut) && <button onClick={() => changer(p, "soumis")} className="btn-primaire btn-sm"><Send size={13} /> Soumettre</button>}
                    {p.statut !== "archive" && (admin || p.statut !== "publie") && <button onClick={() => changer(p, "archive")} className="btn-fantome btn-sm ml-auto" aria-label="Archiver"><Archive size={13} /></button>}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Modale ouvert={!!edition} onFermer={() => setEdition(null)} titre={edition?.id ? "Modifier le produit" : "Nouveau produit"} large>
        {edition && <ProduitForm produit={edition.id ? edition : null} onSuccess={() => { setEdition(null); charger() }} />}
      </Modale>
    </>
  )
}
