import { useCallback, useEffect, useState } from "react"
import { PackageCheck, Phone, MapPin } from "lucide-react"
import { supabase } from "../../services/supabase"
import { STATUTS_COMMANDE, formatFCFA, formatDate } from "../../lib/constants"
import { EnTetePage, Chargement, Vide, StatutBadge, CarteStat, Alerte } from "../../components/ui/kit"

export default function CommandesPage() {
  const [commandes, setCommandes] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtre, setFiltre] = useState("nouvelle")
  const [erreur, setErreur] = useState("")

  const charger = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase.from("commandes").select("*, commande_lignes(*)").order("created_at", { ascending: false })
    if (error) setErreur(error.message)
    setCommandes(data || [])
    setLoading(false)
  }, [])
  useEffect(() => { charger() }, [charger])

  const changer = async (c, statut) => {
    const { error } = await supabase.from("commandes").update({ statut }).eq("id", c.id)
    if (error) setErreur(error.message)
    charger()
  }

  const visibles = commandes.filter((c) => !filtre || c.statut === filtre)
  const ca = commandes.filter((c) => c.statut === "livree").reduce((s, c) => s + c.total, 0)
  const enCours = commandes.filter((c) => ["nouvelle", "confirmee"].includes(c.statut)).reduce((s, c) => s + c.total, 0)

  return (
    <>
      <EnTetePage icone={PackageCheck} titre="Commandes de la boutique" sousTitre="Appelez le client pour confirmer, puis suivez la livraison et l'encaissement." />
      <div className="grid gap-4 sm:grid-cols-3">
        <CarteStat label="Nouvelles" valeur={commandes.filter((c) => c.statut === "nouvelle").length} accent="amber" />
        <CarteStat label="En cours" valeur={formatFCFA(enCours)} accent="sky" />
        <CarteStat label="Ventes livrées" valeur={formatFCFA(ca)} accent="or" />
      </div>

      <div className="my-5 flex gap-1 overflow-x-auto rounded-2xl bg-white p-1 ring-1 ring-stone-200">
        {[["", "Toutes"], ...Object.entries(STATUTS_COMMANDE).map(([k, v]) => [k, v.label])].map(([k, l]) => (
          <button key={l} onClick={() => setFiltre(k)} className={`shrink-0 rounded-xl px-4 py-2 text-sm font-medium ${filtre === k ? "bg-foret-900 text-white" : "text-stone-600 hover:bg-stone-50"}`}>{l}</button>
        ))}
      </div>
      <div className="mb-4"><Alerte>{erreur}</Alerte></div>

      {loading ? <Chargement /> : visibles.length === 0 ? <div className="carte"><Vide titre="Aucune commande" /></div> : (
        <div className="grid gap-4 lg:grid-cols-2">
          {visibles.map((c) => (
            <article key={c.id} className="carte p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-stone-500">{c.numero} · {formatDate(c.created_at)}</p>
                  <p className="mt-0.5 font-semibold text-stone-900">{c.client_nom}</p>
                  <div className="mt-1 flex flex-wrap gap-x-4 text-sm text-stone-600">
                    <a href={`tel:${c.client_telephone}`} className="flex items-center gap-1.5 text-foret-700 hover:underline"><Phone size={13} /> {c.client_telephone}</a>
                    {c.client_ville && <span className="flex items-center gap-1.5"><MapPin size={13} /> {c.client_ville}</span>}
                  </div>
                </div>
                <StatutBadge statut={c.statut} table={STATUTS_COMMANDE} />
              </div>
              <ul className="mt-4 divide-y divide-stone-100 rounded-xl bg-stone-50 text-sm">
                {c.commande_lignes.map((l) => (
                  <li key={l.id} className="flex justify-between px-3 py-2"><span>{l.quantite} × {l.nom_produit}</span><span className="tabular-nums">{formatFCFA(l.prix_unitaire * l.quantite)}</span></li>
                ))}
                <li className="flex justify-between px-3 py-2 font-bold"><span>Total</span><span>{formatFCFA(c.total)}</span></li>
              </ul>
              {c.note && <p className="mt-3 text-sm italic text-stone-600">« {c.note} »</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {c.statut === "nouvelle" && <button onClick={() => changer(c, "confirmee")} className="btn-primaire btn-sm">Confirmer</button>}
                {c.statut === "confirmee" && <button onClick={() => changer(c, "livree")} className="btn-primaire btn-sm">Marquer livrée et payée</button>}
                {["nouvelle", "confirmee"].includes(c.statut) && <button onClick={() => changer(c, "annulee")} className="btn-fantome btn-sm text-red-600">Annuler</button>}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
