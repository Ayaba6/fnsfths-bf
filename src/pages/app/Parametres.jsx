import { useState } from "react"
import { Settings, KeyRound, Building2 } from "lucide-react"
import { supabase } from "../../services/supabase"
import { useAuth } from "../../context/AuthContext"
import { ROLES } from "../../lib/constants"
import { EnTetePage, Champ, Alerte, Spinner } from "../../components/ui/kit"

export default function Parametres() {
  const { user, role, organisation, rafraichir } = useAuth()
  const [mdp, setMdp] = useState({ nouveau: "", confirmation: "" })
  const [msgMdp, setMsgMdp] = useState({})
  const [org, setOrg] = useState({ responsable_nom: organisation?.responsable_nom || "", telephone: organisation?.telephone || "", description: organisation?.description || "" })
  const [msgOrg, setMsgOrg] = useState({})
  const [loading, setLoading] = useState("")

  const changerMotDePasse = async (e) => {
    e.preventDefault()
    setMsgMdp({})
    if (mdp.nouveau.length < 10) return setMsgMdp({ type: "erreur", texte: "10 caractères minimum." })
    if (mdp.nouveau !== mdp.confirmation) return setMsgMdp({ type: "erreur", texte: "Les deux mots de passe ne correspondent pas." })
    setLoading("mdp")
    const { error } = await supabase.auth.updateUser({ password: mdp.nouveau })
    setLoading("")
    if (error) return setMsgMdp({ type: "erreur", texte: error.message })
    setMdp({ nouveau: "", confirmation: "" })
    setMsgMdp({ type: "succes", texte: "Mot de passe mis à jour." })
  }

  const enregistrerOrg = async (e) => {
    e.preventDefault()
    setLoading("org")
    const { error } = await supabase.from("organisations").update(org).eq("id", organisation.id)
    setLoading("")
    setMsgOrg(error ? { type: "erreur", texte: error.message } : { type: "succes", texte: "Informations enregistrées." })
    if (!error) rafraichir()
  }

  return (
    <>
      <EnTetePage icone={Settings} titre="Paramètres" sousTitre={`${user?.email} · ${ROLES[role]?.label || ""}`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={changerMotDePasse} className="carte space-y-4 p-6">
          <h2 className="flex items-center gap-2 font-semibold text-stone-900"><KeyRound size={18} className="text-or-600" /> Mot de passe</h2>
          <Champ label="Nouveau mot de passe" aide="10 caractères minimum. Évitez un mot de passe déjà utilisé ailleurs.">
            <input type="password" autoComplete="new-password" className="champ" value={mdp.nouveau} onChange={(e) => setMdp({ ...mdp, nouveau: e.target.value })} />
          </Champ>
          <Champ label="Confirmation"><input type="password" autoComplete="new-password" className="champ" value={mdp.confirmation} onChange={(e) => setMdp({ ...mdp, confirmation: e.target.value })} /></Champ>
          <Alerte type={msgMdp.type}>{msgMdp.texte}</Alerte>
          <button disabled={loading === "mdp"} className="btn-primaire">{loading === "mdp" ? <Spinner /> : "Mettre à jour"}</button>
        </form>

        {organisation && (
          <form onSubmit={enregistrerOrg} className="carte space-y-4 p-6">
            <h2 className="flex items-center gap-2 font-semibold text-stone-900"><Building2 size={18} className="text-or-600" /> {organisation.nom}</h2>
            <Champ label="Responsable"><input maxLength={150} className="champ" value={org.responsable_nom} onChange={(e) => setOrg({ ...org, responsable_nom: e.target.value })} /></Champ>
            <Champ label="Téléphone"><input maxLength={30} className="champ" value={org.telephone} onChange={(e) => setOrg({ ...org, telephone: e.target.value })} /></Champ>
            <Champ label="Description"><textarea rows={3} maxLength={1000} className="champ resize-none" value={org.description} onChange={(e) => setOrg({ ...org, description: e.target.value })} /></Champ>
            <Alerte type={msgOrg.type}>{msgOrg.texte}</Alerte>
            <button disabled={loading === "org"} className="btn-primaire">{loading === "org" ? <Spinner /> : "Enregistrer"}</button>
          </form>
        )}
      </div>
    </>
  )
}
