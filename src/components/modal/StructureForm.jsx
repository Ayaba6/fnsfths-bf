import { useEffect, useState } from "react"
import { Copy, CheckCircle2, RefreshCw, KeyRound } from "lucide-react"
import { supabase } from "../../services/supabase"
import { useAuth } from "../../context/AuthContext"
import { REGIONS_BF } from "../../lib/constants"
import { gestionComptes, genererMotDePasse } from "../../lib/comptes"
import { envoyerFichier } from "../../lib/storage"
import { Champ, Alerte, Spinner } from "../ui/kit"

/**
 * Création d'un réseau régional (fédération) ou d'une association (fédération ou réseau).
 * Le compte de connexion est créé côté serveur ; le mot de passe provisoire
 * n'est affiché qu'une fois et n'est jamais stocké.
 */
export default function StructureForm({ type, onSuccess }) {
  const { role, organisation } = useAuth()
  const [form, setForm] = useState({
    nom: "", responsable_nom: "", email: "", telephone: "",
    region: role === "reseau" ? organisation?.region || "" : "", ville: "", description: "", parent_id: "",
  })
  const [motDePasse, setMotDePasse] = useState(genererMotDePasse)
  const [cnib, setCnib] = useState(null)
  const [reseaux, setReseaux] = useState([])
  const [loading, setLoading] = useState(false)
  const [erreur, setErreur] = useState("")
  const [cree, setCree] = useState(null)
  const [copie, setCopie] = useState(false)

  useEffect(() => {
    if (type === "association" && role === "admin_federation") {
      supabase.from("organisations").select("id, nom, region").eq("type", "reseau").eq("statut", "actif").order("nom")
        .then(({ data }) => setReseaux(data || []))
    }
  }, [type, role])

  const maj = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const choisirReseau = (id) => {
    const r = reseaux.find((x) => x.id === id)
    setForm((f) => ({ ...f, parent_id: id, region: f.region || r?.region || "" }))
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    setErreur("")
    setLoading(true)
    try {
      const cnib_path = await envoyerFichier(type === "reseau" ? "documents-reseau" : "documents-asso", "cnib", cnib, { pdf: true })
      const res = await gestionComptes(type === "reseau" ? "create_reseau" : "create_association", {
        ...form, password: motDePasse, cnib_path,
      })
      setCree({ nom: res.organisation?.nom || form.nom, email: form.email, motDePasse })
      onSuccess?.()
    } catch (err) {
      setErreur(err.message)
    } finally {
      setLoading(false)
    }
  }

  const copier = async () => {
    await navigator.clipboard.writeText(`Identifiant : ${cree.email}\nMot de passe provisoire : ${cree.motDePasse}\nConnexion : ${window.location.origin}/login`)
    setCopie(true)
  }

  if (cree) {
    return (
      <div className="space-y-5 py-2 text-center">
        <CheckCircle2 size={44} className="mx-auto text-foret-600" />
        <div>
          <p className="text-lg font-semibold text-foret-950">{cree.nom} est créé</p>
          <p className="text-sm text-stone-500">Transmettez ces identifiants au responsable, de préférence en main propre.</p>
        </div>
        <div className="rounded-2xl bg-foret-950 p-5 text-left font-mono text-sm text-white">
          <p><span className="text-foret-300">Identifiant :</span> {cree.email}</p>
          <p className="mt-1"><span className="text-foret-300">Mot de passe :</span> {cree.motDePasse}</p>
        </div>
        <p className="text-xs text-amber-700">Ce mot de passe ne sera plus affiché. Le responsable pourra le changer dans « Paramètres ».</p>
        <button onClick={copier} className="btn-primaire">{copie ? <CheckCircle2 size={16} /> : <Copy size={16} />} {copie ? "Copié" : "Copier les identifiants"}</button>
      </div>
    )
  }

  return (
    <form onSubmit={enregistrer} className="space-y-4">
      {type === "association" && role === "admin_federation" && (
        <Champ label="Réseau régional de rattachement">
          <select required className="champ" value={form.parent_id} onChange={(e) => choisirReseau(e.target.value)}>
            <option value="">Choisir…</option>
            {reseaux.map((r) => <option key={r.id} value={r.id}>{r.nom} ({r.region})</option>)}
          </select>
        </Champ>
      )}
      {type === "association" && role === "reseau" && (
        <p className="rounded-xl bg-foret-50 px-4 py-2.5 text-sm text-foret-800">Rattachée à : <strong>{organisation?.nom}</strong></p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label={type === "reseau" ? "Nom du réseau" : "Nom de l'association"}>
          <input required name="nom" maxLength={150} value={form.nom} onChange={maj} className="champ" />
        </Champ>
        <Champ label="Responsable"><input required name="responsable_nom" maxLength={150} value={form.responsable_nom} onChange={maj} className="champ" /></Champ>
        <Champ label="Téléphone"><input required type="tel" name="telephone" maxLength={30} value={form.telephone} onChange={maj} className="champ" /></Champ>
        <Champ label="Région">
          <select required={type === "reseau"} name="region" value={form.region} onChange={maj} className="champ">
            <option value="">Choisir…</option>
            {REGIONS_BF.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Champ>
        {type === "association" && <Champ label="Ville / commune"><input name="ville" maxLength={80} value={form.ville} onChange={maj} className="champ" /></Champ>}
        <Champ label="E-mail de connexion"><input required type="email" name="email" maxLength={200} value={form.email} onChange={maj} className="champ" autoComplete="off" /></Champ>
      </div>

      <Champ label="Mot de passe provisoire" aide="Généré automatiquement. Il sera affiché une seule fois après la création.">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <KeyRound size={16} className="absolute left-3.5 top-3 text-stone-400" />
            <input readOnly value={motDePasse} className="champ pl-10 font-mono" />
          </div>
          <button type="button" onClick={() => setMotDePasse(genererMotDePasse())} className="btn-secondaire" aria-label="Générer un autre mot de passe"><RefreshCw size={16} /></button>
        </div>
      </Champ>

      <Champ label="Description (facultatif)"><textarea name="description" rows={2} maxLength={1000} value={form.description} onChange={maj} className="champ resize-none" /></Champ>
      <Champ label="CNIB du responsable (facultatif)" aide="JPG, PNG ou PDF, 3 Mo max. Stockage privé.">
        <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => setCnib(e.target.files?.[0] || null)} className="champ file:mr-3 file:rounded-lg file:border-0 file:bg-foret-50 file:px-3 file:py-1 file:text-foret-800" />
      </Champ>

      <Alerte>{erreur}</Alerte>
      <button disabled={loading} className="btn-primaire w-full py-3">{loading ? <Spinner /> : type === "reseau" ? "Créer le réseau et son accès" : "Créer l'association et son accès"}</button>
    </form>
  )
}
