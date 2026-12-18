import { useEffect, useState } from "react"
import { Camera, FileImage, CheckCircle2 } from "lucide-react"
import { supabase } from "../../services/supabase"
import { useAuth } from "../../context/AuthContext"
import { envoyerFichier, verifierFichier } from "../../lib/storage"
import { REGIONS_BF, SPECIALITES } from "../../lib/constants"
import { Champ, Alerte, Spinner } from "../ui/kit"

const VIDE = {
  nom: "", prenom: "", date_naissance: "", telephone: "", email: "", secteur: "",
  profession: "Tradipraticien", specialites: [], contact_urgence: "", contact_urgence_tel: "",
  region: "", association_id: "",
}

function Fichier({ label, icone: Icone, fichier, onChange, pdf }) {
  return (
    <label className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed p-4 text-center transition ${fichier ? "border-foret-400 bg-foret-50 text-foret-700" : "border-stone-200 text-stone-500 hover:bg-stone-50"}`}>
      {fichier ? <CheckCircle2 size={20} /> : <Icone size={20} />}
      <span className="text-[11px] font-semibold">{fichier ? "Ajouté" : label}</span>
      <input type="file" accept={pdf ? "image/jpeg,image/png,image/webp,application/pdf" : "image/jpeg,image/png,image/webp"} className="hidden" onChange={(e) => onChange(e.target.files?.[0] || null)} />
    </label>
  )
}

export default function PraticienForm({ onSuccess }) {
  const { role, organisation } = useAuth()
  const [form, setForm] = useState({ ...VIDE, region: organisation?.region || "" })
  const [fichiers, setFichiers] = useState({ photo: null, cni_recto: null, cni_verso: null })
  const [associations, setAssociations] = useState([])
  const [loading, setLoading] = useState(false)
  const [erreur, setErreur] = useState("")

  useEffect(() => {
    if (role === "association") return
    supabase.from("organisations").select("id, nom, region").eq("type", "association").neq("statut", "supprime").order("nom")
      .then(({ data }) => setAssociations(data || []))
  }, [role])

  const maj = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const choisirFichier = (cle, file, pdf) => {
    const msg = verifierFichier(file, { pdf })
    if (msg) return setErreur(msg)
    setErreur("")
    setFichiers((f) => ({ ...f, [cle]: file }))
  }
  const basculerSpecialite = (s) => setForm((f) => ({
    ...f, specialites: f.specialites.includes(s) ? f.specialites.filter((x) => x !== s) : [...f.specialites, s],
  }))

  const enregistrer = async (e) => {
    e.preventDefault()
    setErreur("")
    if (!/^[+\d\s]{8,20}$/.test(form.telephone)) return setErreur("Numéro de téléphone invalide.")
    setLoading(true)
    try {
      const [photo, cni_recto, cni_verso] = await Promise.all([
        envoyerFichier("documents-praticiens", "photos", fichiers.photo),
        envoyerFichier("documents-praticiens", "cni", fichiers.cni_recto, { pdf: true }),
        envoyerFichier("documents-praticiens", "cni", fichiers.cni_verso, { pdf: true }),
      ])
      // Numéro d'adhérent, rattachement et statut sont fixés côté serveur
      const { error } = await supabase.from("praticiens").insert([{
        nom: form.nom.trim().toUpperCase(),
        prenom: form.prenom.trim(),
        date_naissance: form.date_naissance || null,
        telephone: form.telephone.trim(),
        email: form.email.trim() || null,
        secteur: form.secteur.trim() || null,
        profession: form.profession,
        specialite: form.specialites.join(", ") || null,
        contact_urgence: form.contact_urgence.trim() || null,
        contact_urgence_tel: form.contact_urgence_tel.trim() || null,
        region: form.region,
        association_id: role === "association" ? undefined : form.association_id || null,
        photo, cni_recto, cni_verso,
      }])
      if (error) throw error
      onSuccess?.()
    } catch (err) {
      setErreur(err.message?.includes("row-level") ? "Vous n'avez pas les droits pour cette opération." : err.message || "Enregistrement impossible.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={enregistrer} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Nom"><input required name="nom" maxLength={80} value={form.nom} onChange={maj} className="champ uppercase" /></Champ>
        <Champ label="Prénom(s)"><input required name="prenom" maxLength={120} value={form.prenom} onChange={maj} className="champ" /></Champ>
        <Champ label="Date de naissance"><input type="date" name="date_naissance" value={form.date_naissance} onChange={maj} className="champ" /></Champ>
        <Champ label="Téléphone"><input required type="tel" name="telephone" maxLength={20} value={form.telephone} onChange={maj} className="champ" placeholder="+226 …" /></Champ>
        <Champ label="E-mail (facultatif)"><input type="email" name="email" maxLength={200} value={form.email} onChange={maj} className="champ" /></Champ>
        <Champ label="Profession">
          <select name="profession" value={form.profession} onChange={maj} className="champ">
            <option>Tradipraticien</option><option>Herboriste</option><option>Tradipraticien et herboriste</option>
          </select>
        </Champ>
        <Champ label="Région">
          <select required name="region" value={form.region} onChange={maj} className="champ">
            <option value="">Choisir…</option>
            {REGIONS_BF.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Champ>
        <Champ label="Commune / secteur"><input name="secteur" maxLength={120} value={form.secteur} onChange={maj} className="champ" /></Champ>
        {role !== "association" && (
          <Champ label="Association de rattachement">
            <select name="association_id" value={form.association_id} onChange={maj} className="champ" required={role === "reseau"}>
              <option value="">{role === "reseau" ? "Choisir…" : "Aucune (rattachement national)"}</option>
              {associations.map((a) => <option key={a.id} value={a.id}>{a.nom}</option>)}
            </select>
          </Champ>
        )}
      </div>

      <div>
        <span className="etiquette">Spécialités</span>
        <div className="flex flex-wrap gap-2">
          {SPECIALITES.map((s) => (
            <button type="button" key={s} onClick={() => basculerSpecialite(s)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition ${form.specialites.includes(s) ? "bg-foret-900 text-white ring-foret-900" : "bg-white text-stone-600 ring-stone-200 hover:ring-stone-300"}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 rounded-2xl bg-stone-50 p-4 sm:grid-cols-2">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500 sm:col-span-2">Personne à prévenir</p>
        <Champ label="Nom"><input name="contact_urgence" maxLength={120} value={form.contact_urgence} onChange={maj} className="champ" /></Champ>
        <Champ label="Téléphone"><input type="tel" name="contact_urgence_tel" maxLength={20} value={form.contact_urgence_tel} onChange={maj} className="champ" /></Champ>
      </div>

      <div>
        <span className="etiquette">Pièces (stockage privé, 3 Mo max.)</span>
        <div className="grid grid-cols-3 gap-3">
          <Fichier label="Photo" icone={Camera} fichier={fichiers.photo} onChange={(f) => choisirFichier("photo", f)} />
          <Fichier label="CNIB recto" icone={FileImage} pdf fichier={fichiers.cni_recto} onChange={(f) => choisirFichier("cni_recto", f, true)} />
          <Fichier label="CNIB verso" icone={FileImage} pdf fichier={fichiers.cni_verso} onChange={(f) => choisirFichier("cni_verso", f, true)} />
        </div>
      </div>

      <Alerte>{erreur}</Alerte>
      <button disabled={loading} className="btn-primaire w-full py-3">{loading ? <Spinner /> : "Enregistrer le dossier"}</button>
      <p className="text-center text-xs text-stone-500">Le numéro de carte est attribué automatiquement. Le dossier démarre au statut « En attente ».</p>
    </form>
  )
}
