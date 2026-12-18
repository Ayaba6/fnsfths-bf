import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { Mail, Lock, ArrowLeft, Eye, EyeOff, ShieldCheck } from "lucide-react"
import { supabase } from "../../services/supabase"
import { useAuth } from "../../context/AuthContext"
import { ROLES } from "../../lib/constants"
import { Alerte, Spinner } from "../../components/ui/kit"
import logo from "../../assets/logo-trans.png"
import heroImage from "../../assets/hero-medicine.jpg"

export default function Login() {
  const { user, role, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [voir, setVoir] = useState(false)
  const [loading, setLoading] = useState(false)
  const [erreur, setErreur] = useState(location.state?.erreur || "")
  const [info, setInfo] = useState("")
  const [mode, setMode] = useState("connexion")

  useEffect(() => {
    document.title = "Espace membre · FNSFTHS-BF"
  }, [])

  // Déjà connecté : redirection vers son espace
  useEffect(() => {
    if (!authLoading && user && role && ROLES[role]) {
      navigate(location.state?.depuis || ROLES[role].base, { replace: true })
    }
  }, [authLoading, user, role, navigate, location.state])

  const connexion = async (e) => {
    e.preventDefault()
    setErreur("")
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
    setLoading(false)
    if (error) {
      setErreur(error.message === "Invalid login credentials" ? "E-mail ou mot de passe incorrect." : "Connexion impossible pour le moment. Réessayez.")
    }
  }

  const oubli = async (e) => {
    e.preventDefault()
    setErreur("")
    setLoading(true)
    await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/parametres`,
    })
    setLoading(false)
    // Message identique que le compte existe ou non (pas d'énumération des comptes)
    setInfo("Si un compte existe pour cette adresse, un lien de réinitialisation vient d'être envoyé.")
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-foret-950 lg:block">
        <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-foret-950 via-foret-950/60 to-foret-950/30" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-foret-200 hover:text-white"><ArrowLeft size={16} /> Retour au site</Link>
          <div>
            <p className="surtitre text-or-300">Plateforme officielle</p>
            <h1 className="mt-4 max-w-md font-serif text-4xl font-bold leading-tight">Gérez les membres, les cotisations et les documents de la fédération.</h1>
            <p className="mt-4 flex items-center gap-2 text-sm text-foret-200"><ShieldCheck size={16} className="text-or-300" /> Accès réservé aux responsables habilités</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center bg-stone-50 px-6 py-12">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-stone-500 hover:text-foret-900 lg:hidden"><ArrowLeft size={16} /> Retour au site</Link>
          <img src={logo} alt="FNSFTHS-BF" className="h-16 w-16 object-contain" />
          <h2 className="mt-6 font-serif text-3xl font-bold text-foret-950">{mode === "connexion" ? "Espace membre" : "Mot de passe oublié"}</h2>
          <p className="mt-1 text-sm text-stone-500">
            {mode === "connexion" ? "Bureau national, réseaux et associations." : "Recevez un lien de réinitialisation par e-mail."}
          </p>

          <form onSubmit={mode === "connexion" ? connexion : oubli} className="mt-8 space-y-4">
            <label className="block">
              <span className="etiquette">Adresse e-mail</span>
              <div className="relative">
                <Mail size={17} className="absolute left-3.5 top-3 text-stone-400" />
                <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="champ pl-10" placeholder="nom@exemple.com" />
              </div>
            </label>
            {mode === "connexion" && (
              <label className="block">
                <span className="etiquette">Mot de passe</span>
                <div className="relative">
                  <Lock size={17} className="absolute left-3.5 top-3 text-stone-400" />
                  <input type={voir ? "text" : "password"} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="champ px-10" />
                  <button type="button" onClick={() => setVoir(!voir)} className="absolute right-3 top-2.5 p-0.5 text-stone-400 hover:text-stone-600" aria-label={voir ? "Masquer" : "Afficher"}>
                    {voir ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </label>
            )}
            <Alerte>{erreur}</Alerte>
            <Alerte type="succes">{info}</Alerte>
            <button disabled={loading} className="btn-primaire w-full py-3">
              {loading ? <Spinner /> : mode === "connexion" ? "Se connecter" : "Envoyer le lien"}
            </button>
          </form>

          <button
            onClick={() => { setMode(mode === "connexion" ? "oubli" : "connexion"); setErreur(""); setInfo("") }}
            className="mt-6 text-sm font-semibold text-foret-700 hover:text-foret-900"
          >
            {mode === "connexion" ? "Mot de passe oublié ?" : "← Revenir à la connexion"}
          </button>
        </div>
      </div>
    </div>
  )
}
