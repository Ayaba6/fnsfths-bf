import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence, animate, useInView } from "motion/react"
import { Loader2, X, Inbox, AlertCircle, CheckCircle2 } from "lucide-react"
import { urlSignee } from "../../lib/storage"
import { initiales } from "../../lib/constants"

const POINTS = { green: "bg-foret-500", amber: "bg-amber-500", blue: "bg-sky-500", red: "bg-red-500", gray: "bg-stone-400", gold: "bg-or-500" }

const TONS = {
  green: "bg-foret-50 text-foret-700 ring-foret-600/20",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/20",
  blue: "bg-sky-50 text-sky-700 ring-sky-600/20",
  red: "bg-red-50 text-red-700 ring-red-600/20",
  gray: "bg-stone-100 text-stone-600 ring-stone-500/20",
  gold: "bg-or-50 text-or-700 ring-or-600/20",
}

export function Badge({ ton = "gray", children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${TONS[ton] || TONS.gray}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${POINTS[ton] || POINTS.gray}`} />
      {children}
    </span>
  )
}

export function StatutBadge({ statut, table }) {
  const conf = table?.[statut] || { label: statut || "—", ton: "gray" }
  return <Badge ton={conf.ton}>{conf.label}</Badge>
}

export function Spinner({ className = "" }) {
  return <Loader2 className={`animate-spin ${className}`} size={18} />
}

export function Chargement({ texte = "Chargement…" }) {
  return (
    <div className="space-y-4 py-4" role="status" aria-label={texte}>
      <div className="h-8 w-64 animate-pulse rounded-xl bg-stone-200/70" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200/50" style={{ animationDelay: `${i * 120}ms` }} />)}
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-stone-200/40" />
      <span className="sr-only">{texte}</span>
    </div>
  )
}

/** Nombre animé de 0 à sa valeur ; `format` reçoit la valeur courante. */
export function NombreAnime({ valeur, format = (v) => v }) {
  const ref = useRef(null)
  const visible = useInView(ref, { once: true })
  const [courant, setCourant] = useState(0)
  useEffect(() => {
    if (!visible || typeof valeur !== "number") return
    const c = animate(0, valeur, { duration: 1.2, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setCourant(Math.round(v)) })
    return () => c.stop()
  }, [visible, valeur])
  return <span ref={ref}>{typeof valeur === "number" ? format(courant) : valeur}</span>
}

export function EnTetePage({ titre, sousTitre, icone: Icone, actions }) {
  return (
    <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex items-center gap-4">
        {Icone && (
          <motion.div
            initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="relative hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-foret-800 to-foret-950 text-or-300 shadow-lg shadow-foret-900/25 sm:flex"
          >
            <span className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
            <Icone size={21} />
          </motion.div>
        )}
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-foret-950 md:text-[32px]">{titre}</h1>
          {sousTitre && <p className="mt-1 text-sm text-stone-500">{sousTitre}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function CarteStat({ label, valeur, icone: Icone, aide, accent = "foret", format, indice = 0 }) {
  const accents = {
    foret: { icone: "from-foret-600 to-foret-800 text-white shadow-foret-700/30", halo: "bg-foret-400/20" },
    or: { icone: "from-or-300 to-or-500 text-foret-950 shadow-or-500/30", halo: "bg-or-300/30" },
    amber: { icone: "from-amber-400 to-amber-600 text-white shadow-amber-600/30", halo: "bg-amber-300/25" },
    red: { icone: "from-red-400 to-red-600 text-white shadow-red-600/30", halo: "bg-red-300/25" },
    sky: { icone: "from-sky-400 to-sky-600 text-white shadow-sky-600/30", halo: "bg-sky-300/25" },
  }
  const a = accents[accent] || accents.foret
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: indice * 0.07, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3 }}
      className="carte group relative overflow-hidden p-5"
    >
      <div className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl transition-opacity duration-500 ${a.halo} opacity-60 group-hover:opacity-100`} />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">{label}</p>
          <p className="mt-2.5 truncate text-2xl font-bold tracking-tight text-stone-900 tabular-nums md:text-[28px]">
            {format ? <NombreAnime valeur={valeur} format={format} /> : valeur}
          </p>
        </div>
        {Icone && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg ${a.icone}`}>
            <Icone size={19} />
          </div>
        )}
      </div>
      {aide && <p className="relative mt-3 border-t border-stone-100 pt-3 text-xs text-stone-500">{aide}</p>}
    </motion.div>
  )
}

export function Vide({ titre = "Rien à afficher", texte, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="relative mb-4">
        <div className="absolute inset-0 scale-150 rounded-full bg-foret-100/60 blur-xl" />
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-white to-stone-100 text-foret-600 shadow-doux ring-1 ring-stone-200">
          <Inbox size={24} />
        </div>
      </div>
      <p className="font-semibold text-stone-700">{titre}</p>
      {texte && <p className="mt-1 max-w-sm text-sm text-stone-500">{texte}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Alerte({ type = "erreur", children }) {
  if (!children) return null
  const ok = type === "succes"
  return (
    <div className={`flex items-start gap-2 rounded-xl border px-3.5 py-3 text-sm ${ok ? "border-foret-200 bg-foret-50 text-foret-800" : "border-red-200 bg-red-50 text-red-700"}`}>
      {ok ? <CheckCircle2 size={17} className="mt-0.5 shrink-0" /> : <AlertCircle size={17} className="mt-0.5 shrink-0" />}
      <span>{children}</span>
    </div>
  )
}

export function Modale({ ouvert, onFermer, titre, sousTitre, children, large = false }) {
  useEffect(() => {
    if (!ouvert) return
    const echap = (e) => e.key === "Escape" && onFermer?.()
    document.addEventListener("keydown", echap)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", echap)
      document.body.style.overflow = ""
    }
  }, [ouvert, onFermer])

  return createPortal(
    <AnimatePresence>
      {ouvert && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-foret-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={onFermer}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className={`relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-eleve sm:rounded-3xl ${large ? "sm:max-w-3xl" : "sm:max-w-xl"}`}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-stone-100 bg-white/90 px-6 py-4 backdrop-blur">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-foret-600 via-or-400 to-foret-600" />
              <div>
                <h2 className="font-serif text-xl font-bold text-foret-950">{titre}</h2>
                {sousTitre && <p className="text-xs text-stone-500">{sousTitre}</p>}
              </div>
              <button onClick={onFermer} className="rounded-full p-2 text-stone-400 transition hover:rotate-90 hover:bg-stone-100 hover:text-stone-700" aria-label="Fermer">
                <X size={18} />
              </button>
            </div>
            <div className="px-6 py-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

export function Champ({ label, aide, children }) {
  return (
    <label className="block">
      {label && <span className="etiquette">{label}</span>}
      {children}
      {aide && <span className="mt-1 block text-[11px] text-stone-400">{aide}</span>}
    </label>
  )
}

/** Image d'un document privé : URL signée générée à la volée. */
export function ImageSecurisee({ source, bucket = "documents-praticiens", alt = "", className = "", repli }) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    let actif = true
    if (!source) {
      setUrl(null)
      return
    }
    urlSignee(source, bucket).then((u) => actif && setUrl(u))
    return () => { actif = false }
  }, [source, bucket])
  if (!url) return repli ?? null
  return <img src={url} alt={alt} className={className} crossOrigin="anonymous" />
}

export function Avatar({ photo, nom, prenom, taille = "h-10 w-10", texte = "text-xs" }) {
  const repli = (
    <div className={`${taille} ${texte} flex shrink-0 items-center justify-center rounded-full bg-foret-100 font-bold text-foret-800`}>
      {initiales(nom, prenom)}
    </div>
  )
  if (!photo) return repli
  return <ImageSecurisee source={photo} alt="" className={`${taille} shrink-0 rounded-full object-cover`} repli={repli} />
}
