import { useEffect, useRef, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { QrCode, Search, ShieldCheck, ShieldAlert, ShieldX, Camera, X } from "lucide-react"
import PublicLayout, { Bandeau } from "./layout/PublicLayout"
import { supabase } from "../../services/supabase"
import { Spinner } from "../../components/ui/kit"

/** Le QR code peut contenir une URL /verifier/NUMERO (nouvelles cartes) ou un JSON (anciennes cartes). */
function extraireNumero(texte) {
  if (!texte) return ""
  const m = texte.match(/\/verifier\/([^/?#]+)/)
  if (m) return decodeURIComponent(m[1])
  try {
    const obj = JSON.parse(texte)
    return obj.id || obj.numero || ""
  } catch {
    return texte.trim()
  }
}

function Scanner({ onResultat, onFermer }) {
  const ref = useRef(null)
  useEffect(() => {
    let scanner
    let arrete = false
    import("html5-qrcode").then(({ Html5Qrcode }) => {
      if (arrete) return
      scanner = new Html5Qrcode("lecteur-qr")
      scanner
        .start({ facingMode: "environment" }, { fps: 10, qrbox: 220 }, (texte) => {
          scanner.stop().catch(() => {})
          onResultat(texte)
        })
        .catch(() => onFermer("Impossible d'accéder à la caméra. Autorisez-la ou saisissez le numéro."))
    })
    return () => {
      arrete = true
      if (scanner?.isScanning) scanner.stop().catch(() => {})
    }
  }, [onResultat, onFermer])

  return (
    <div className="relative mt-6 overflow-hidden rounded-2xl bg-black">
      <div id="lecteur-qr" ref={ref} className="mx-auto max-w-md" />
      <button onClick={() => onFermer()} className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-stone-700" aria-label="Fermer la caméra">
        <X size={16} />
      </button>
    </div>
  )
}

export default function Verifier() {
  const { numero: numeroUrl } = useParams()
  const navigate = useNavigate()
  const [saisie, setSaisie] = useState(numeroUrl || "")
  const [resultat, setResultat] = useState(null)
  const [loading, setLoading] = useState(false)
  const [scan, setScan] = useState(false)
  const [erreurScan, setErreurScan] = useState("")

  useEffect(() => {
    if (!numeroUrl) {
      setResultat(null)
      return
    }
    setSaisie(numeroUrl)
    setLoading(true)
    supabase.rpc("verifier_carte", { p_numero: numeroUrl }).then(({ data, error }) => {
      setResultat(error ? { erreur: true } : data?.[0] || { introuvable: true })
      setLoading(false)
    })
  }, [numeroUrl])

  const lancer = (e) => {
    e?.preventDefault()
    const n = extraireNumero(saisie)
    if (n) navigate(`/verifier/${encodeURIComponent(n)}`)
  }

  const surScan = (texte) => {
    setScan(false)
    const n = extraireNumero(texte)
    if (n) navigate(`/verifier/${encodeURIComponent(n)}`)
  }

  const fermerScan = (msg) => {
    setScan(false)
    setErreurScan(msg || "")
  }

  return (
    <PublicLayout titre="Vérifier une carte" description="Vérifiez en ligne l'authenticité d'une carte de membre FNSFTHS-BF.">
      <Bandeau surtitre="Authenticité" titre="Vérifier une carte de membre" texte="Saisissez le numéro inscrit sur la carte ou scannez son QR code. Le résultat provient directement du registre national." />

      <section className="mx-auto -mt-10 max-w-2xl px-6 pb-20">
        <div className="carte relative p-6 md:p-8">
          <form onSubmit={lancer} className="flex flex-col gap-2 sm:flex-row">
            <label className="relative flex-1">
              <Search size={18} className="absolute left-3.5 top-3 text-stone-400" />
              <input className="champ pl-10 font-mono uppercase" placeholder="FNSFTHS-2026-00012" value={saisie} onChange={(e) => setSaisie(e.target.value)} maxLength={60} aria-label="Numéro de carte" />
            </label>
            <button className="btn-primaire">Vérifier</button>
            <button type="button" onClick={() => { setErreurScan(""); setScan(true) }} className="btn-secondaire">
              <Camera size={16} /> Scanner
            </button>
          </form>
          {erreurScan && <p className="mt-3 text-sm text-red-600">{erreurScan}</p>}
          {scan && <Scanner onResultat={surScan} onFermer={fermerScan} />}

          {loading && <div className="mt-8 flex justify-center text-stone-500"><Spinner /></div>}

          {!loading && resultat && (
            <div className="mt-8">
              {resultat.erreur && <p className="text-sm text-red-600">Service de vérification indisponible. Réessayez plus tard.</p>}
              {resultat.introuvable && (
                <div className="flex items-start gap-4 rounded-2xl border border-red-200 bg-red-50 p-5">
                  <ShieldX size={28} className="shrink-0 text-red-600" />
                  <div>
                    <p className="font-semibold text-red-800">Carte introuvable</p>
                    <p className="mt-1 text-sm text-red-700">Ce numéro ne figure pas au registre national. La carte peut être falsifiée : contactez la fédération.</p>
                  </div>
                </div>
              )}
              {resultat.statut && (
                <div className={`rounded-2xl border p-6 ${resultat.statut === "valide" ? "border-foret-200 bg-foret-50" : "border-amber-200 bg-amber-50"}`}>
                  <div className="flex items-center gap-3">
                    {resultat.statut === "valide"
                      ? <ShieldCheck size={30} className="text-foret-700" />
                      : <ShieldAlert size={30} className="text-amber-600" />}
                    <div>
                      <p className={`text-xs font-bold uppercase tracking-wider ${resultat.statut === "valide" ? "text-foret-700" : "text-amber-700"}`}>
                        {resultat.statut === "valide" ? "Membre certifié" : resultat.statut === "suspendu" ? "Membre suspendu" : "Certification en cours"}
                      </p>
                      <p className="font-serif text-2xl font-bold text-foret-950">{resultat.nom} {resultat.prenom}</p>
                    </div>
                  </div>
                  <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                    <div><dt className="text-stone-500">N° de carte</dt><dd className="font-mono font-semibold">{resultat.numero_adherent}</dd></div>
                    <div><dt className="text-stone-500">Région</dt><dd className="font-semibold">{resultat.region || "—"}</dd></div>
                    <div><dt className="text-stone-500">Spécialité</dt><dd className="font-semibold">{resultat.specialite || "—"}</dd></div>
                    <div><dt className="text-stone-500">Association</dt><dd className="font-semibold">{resultat.association || "—"}</dd></div>
                  </dl>
                </div>
              )}
            </div>
          )}

          {!resultat && !loading && !scan && (
            <div className="mt-8 flex items-center gap-3 rounded-2xl bg-stone-50 p-4 text-sm text-stone-600">
              <QrCode size={22} className="shrink-0 text-or-600" />
              Le QR code des nouvelles cartes renvoie directement vers cette page.
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  )
}
