import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { NavLink, useLocation, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "motion/react"
import { LogOut, X, ExternalLink, ChevronsLeft, ChevronDown, Search, ChevronsUpDown } from "lucide-react"
import { useAuth } from "../../context/AuthContext"
import { ROLES, initiales } from "../../lib/constants"
import { MENUS, LIEN_PARAMETRES, pageCourante } from "./menus"
import logo from "../../assets/logo-trans.png"

const EASE = [0.22, 1, 0.36, 1]
const fondu = { initial: { opacity: 0, x: -6 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -6 }, transition: { duration: 0.18 } }
const CLE_MODULE = "fnsfths-module-ouvert"

function Pastille({ valeur, point }) {
  if (!valeur) return null
  return point ? (
    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-or-400 ring-2 ring-foret-950" />
  ) : (
    <span className="ml-auto rounded-full bg-or-400 px-1.5 py-px text-[10px] font-bold tabular-nums text-foret-950">{valeur > 99 ? "99+" : valeur}</span>
  )
}

/* ------------------------------------------------------------------ */
/* Lien direct (Tableau de bord, Paramètres)                           */
/* ------------------------------------------------------------------ */
function LienDirect({ to, icon: Icone, label, fin, onClick, compact }) {
  return (
    <NavLink
      to={to}
      end={fin}
      onClick={onClick}
      title={compact ? label : undefined}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 rounded-xl py-2.5 text-[13px] font-medium transition-colors ${compact ? "justify-center" : "px-3"} ${
          isActive ? "text-white" : "text-foret-100/75 hover:bg-white/[0.05] hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span layoutId="sidebar-direct" className="absolute inset-0 rounded-xl bg-gradient-to-r from-white/[0.14] to-white/[0.04] ring-1 ring-white/10" transition={{ type: "spring", stiffness: 420, damping: 34 }}>
              <span className="absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-or-400 shadow-[0_0_12px_rgba(250,204,21,.8)]" />
            </motion.span>
          )}
          <Icone size={18} className={`relative shrink-0 ${isActive ? "text-or-300" : "text-foret-300/70 group-hover:text-foret-100"}`} />
          <AnimatePresence initial={false}>
            {!compact && <motion.span {...fondu} className="relative truncate">{label}</motion.span>}
          </AnimatePresence>
        </>
      )}
    </NavLink>
  )
}

/* ------------------------------------------------------------------ */
/* Sous-lien d'un module, sur une ligne-guide verticale               */
/* ------------------------------------------------------------------ */
function SousLien({ to, label, fin, compteur, onClick, dansPopover }) {
  return (
    <NavLink
      to={to}
      end={fin}
      onClick={onClick}
      className={({ isActive }) =>
        `group relative flex items-center gap-2 rounded-lg py-2 pr-2 text-[13px] transition-colors ${dansPopover ? "pl-3" : "pl-4"} ${
          isActive ? "bg-white/[0.08] font-semibold text-white" : "text-foret-200/70 hover:bg-white/[0.04] hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {!dansPopover && (
            <span className={`absolute -left-[13px] top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full transition ${isActive ? "bg-or-400 shadow-[0_0_8px_rgba(250,204,21,.9)]" : "bg-foret-700 group-hover:bg-foret-400"}`} />
          )}
          <span className="truncate">{label}</span>
          <Pastille valeur={compteur} />
        </>
      )}
    </NavLink>
  )
}

/* ------------------------------------------------------------------ */
/* Module dépliable (mode large)                                       */
/* ------------------------------------------------------------------ */
function Module({ entree, ouvert, actif, onBasculer, compteurs, onClick }) {
  const { module, icon: Icone, liens } = entree
  const total = liens.reduce((s, l) => s + (compteurs[l.compteur] || 0), 0)
  return (
    <div>
      <button
        onClick={onBasculer}
        aria-expanded={ouvert}
        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${
          actif ? "text-white" : "text-foret-100/75 hover:bg-white/[0.05] hover:text-white"
        } ${ouvert ? "bg-white/[0.03]" : ""}`}
      >
        <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg transition ${actif ? "bg-or-400/15 text-or-300 ring-1 ring-or-400/30" : "bg-white/[0.04] text-foret-300/80 group-hover:text-foret-100"}`}>
          <Icone size={15} />
        </span>
        <span className="truncate">{module}</span>
        {!ouvert && total > 0 && <Pastille valeur={total} />}
        <ChevronDown size={15} className={`shrink-0 text-foret-400 transition-transform duration-300 ${total > 0 && !ouvert ? "" : "ml-auto"} ${ouvert ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {ouvert && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="relative ml-[26px] mt-0.5 space-y-0.5 border-l border-white/10 pb-1.5 pl-2.5">
              {liens.map((l, i) => (
                <motion.div key={l.to} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i + 0.05 }}>
                  <SousLien {...l} compteur={compteurs[l.compteur]} onClick={onClick} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Module en mode replié : icône + menu flottant au survol             */
/* ------------------------------------------------------------------ */
function ModuleCompact({ entree, actif, compteurs }) {
  const { module, icon: Icone, liens } = entree
  const ref = useRef(null)
  const minuterie = useRef(null)
  const [position, setPosition] = useState(null)
  const total = liens.reduce((s, l) => s + (compteurs[l.compteur] || 0), 0)

  const ouvrir = () => {
    clearTimeout(minuterie.current)
    const r = ref.current.getBoundingClientRect()
    setPosition({ top: r.top, left: r.right + 10 })
  }
  const fermer = () => {
    minuterie.current = setTimeout(() => setPosition(null), 140)
  }
  useEffect(() => () => clearTimeout(minuterie.current), [])

  return (
    <>
      <button
        ref={ref}
        onMouseEnter={ouvrir}
        onMouseLeave={fermer}
        onFocus={ouvrir}
        onClick={() => (position ? setPosition(null) : ouvrir())}
        aria-label={module}
        aria-haspopup="menu"
        className={`relative mx-auto grid h-10 w-10 place-items-center rounded-xl transition ${
          actif ? "bg-or-400/15 text-or-300 ring-1 ring-or-400/30" : "text-foret-300/80 hover:bg-white/[0.07] hover:text-white"
        }`}
      >
        <Icone size={18} />
        <Pastille valeur={total} point />
      </button>
      {createPortal(
        <AnimatePresence>
          {position && (
            <motion.div
              role="menu"
              onMouseEnter={ouvrir}
              onMouseLeave={fermer}
              initial={{ opacity: 0, x: -8, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              style={{ top: position.top, left: position.left }}
              className="fixed z-[90] w-60 origin-left rounded-2xl bg-foret-950 p-2 text-white shadow-[0_20px_50px_-12px_rgba(0,0,0,.6)] ring-1 ring-white/10"
            >
              <p className="flex items-center gap-2 px-3 pb-2 pt-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-or-300">
                <Icone size={13} /> {module}
              </p>
              <div className="space-y-0.5">
                {liens.map((l) => <SousLien key={l.to} {...l} compteur={compteurs[l.compteur]} onClick={() => setPosition(null)} dansPopover />)}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Barre latérale                                                      */
/* ------------------------------------------------------------------ */
export default function Sidebar({ onClose, compact = false, onBasculer, compteurs = {}, onRecherche }) {
  const { role, organisation, user, deconnexion } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const entrees = MENUS[role] || []
  const moduleActif = pageCourante(role, pathname)?.section
  const nom = organisation?.responsable_nom || organisation?.nom || user?.email || "Compte"

  // Accordéon : un seul module ouvert à la fois, celui de la page courante par défaut
  const [ouvert, setOuvert] = useState(() => localStorage.getItem(CLE_MODULE) || moduleActif || null)
  useEffect(() => {
    if (moduleActif && entrees.some((e) => e.module === moduleActif)) setOuvert(moduleActif)
  }, [moduleActif]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (ouvert) localStorage.setItem(CLE_MODULE, ouvert)
    else localStorage.removeItem(CLE_MODULE)
  }, [ouvert])

  const toutReplier = () => setOuvert(null)

  const sortir = async () => {
    await deconnexion()
    navigate("/login")
  }

  return (
    <aside className="relative flex h-full flex-col overflow-hidden bg-foret-950 text-white">
      {/* Décor */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-or-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-foret-500/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,.06)_1px,transparent_1px)] bg-[size:18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent_35%)]" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-white/0 via-white/10 to-white/0" />

      <button onClick={onClose} className="absolute right-3 top-5 z-10 rounded-lg p-2 text-foret-300 hover:bg-white/10 md:hidden" aria-label="Fermer le menu">
        <X size={18} />
      </button>

      {/* Marque */}
      <div className={`relative flex items-center gap-3 pb-4 pt-6 ${compact ? "justify-center px-3" : "px-5"}`}>
        <motion.div whileHover={{ rotate: -6, scale: 1.05 }} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-lg shadow-black/30">
          <img src={logo} alt="Logo FNSFTHS-BF" className="h-full w-full object-contain" />
        </motion.div>
        <AnimatePresence initial={false}>
          {!compact && (
            <motion.div {...fondu} className="min-w-0">
              <p className="font-serif text-lg font-bold leading-none">FNSFTHS-BF</p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-or-300/90">Plateforme officielle</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Recherche */}
      <div className={`relative pb-3 ${compact ? "px-3" : "px-4"}`}>
        <button
          onClick={onRecherche}
          title={compact ? "Rechercher (Ctrl K)" : undefined}
          className={`flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] py-2 text-[13px] text-foret-300 transition hover:border-white/20 hover:bg-white/[0.07] ${compact ? "justify-center" : "px-3"}`}
        >
          <Search size={15} />
          {!compact && (
            <>
              <span>Rechercher…</span>
              <kbd className="ml-auto rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 font-sans text-[10px] text-foret-300">Ctrl K</kbd>
            </>
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className={`relative flex-1 overflow-y-auto overflow-x-hidden pb-4 pt-1 [scrollbar-width:none] ${compact ? "space-y-1.5 px-3" : "space-y-1 px-4"}`}>
        {!compact && (
          <div className="mb-1 flex items-center justify-between px-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-foret-400/80">Navigation</p>
            {ouvert && (
              <button onClick={toutReplier} title="Tout replier" aria-label="Tout replier" className="rounded p-0.5 text-foret-400 transition hover:text-foret-100">
                <ChevronsUpDown size={13} />
              </button>
            )}
          </div>
        )}
        {entrees.map((e) => {
          if (!e.module) return <LienDirect key={e.to} {...e} compact={compact} onClick={onClose} />
          if (compact) return <ModuleCompact key={e.module} entree={e} actif={moduleActif === e.module} compteurs={compteurs} />
          return (
            <Module
              key={e.module}
              entree={e}
              ouvert={ouvert === e.module}
              actif={moduleActif === e.module}
              onBasculer={() => setOuvert(ouvert === e.module ? null : e.module)}
              compteurs={compteurs}
              onClick={onClose}
            />
          )
        })}
      </nav>

      {/* Pied : compte */}
      <div className={`relative border-t border-white/10 pt-3 ${compact ? "px-3 pb-3" : "px-4 pb-4"}`}>
        <div className="space-y-0.5">
          <a href="/" target="_blank" rel="noopener" title={compact ? "Voir le site public" : undefined} className={`flex items-center gap-3 rounded-xl py-2 text-[13px] text-foret-200/70 hover:bg-white/5 hover:text-white ${compact ? "justify-center" : "px-3"}`}>
            <ExternalLink size={17} className="shrink-0 text-foret-300/60" /> {!compact && "Voir le site public"}
          </a>
          <LienDirect {...LIEN_PARAMETRES} compact={compact} onClick={onClose} />
        </div>

        <div className={`mt-3 flex items-center gap-3 rounded-2xl bg-white/[0.05] p-2 ring-1 ring-white/10 ${compact ? "flex-col" : ""}`}>
          <div className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-or-300 to-or-500 text-xs font-bold text-foret-950">
            {initiales(...nom.split(" ").slice(0, 2).reverse())}
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-foret-950" />
          </div>
          {!compact && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold">{organisation?.nom || user?.email}</p>
              <p className="truncate text-[11px] text-foret-300">{ROLES[role]?.label || "Compte"}</p>
            </div>
          )}
          <button onClick={sortir} title="Déconnexion" aria-label="Déconnexion" className="rounded-lg p-2 text-foret-300 transition hover:bg-red-500/15 hover:text-red-300">
            <LogOut size={16} />
          </button>
        </div>

        {onBasculer && (
          <button
            onClick={onBasculer}
            className="mt-2 hidden w-full items-center justify-center gap-2 rounded-lg py-1.5 text-[11px] text-foret-400 transition hover:text-foret-100 md:flex"
            aria-label={compact ? "Déplier le menu" : "Replier le menu"}
          >
            <ChevronsLeft size={14} className={`transition-transform duration-300 ${compact ? "rotate-180" : ""}`} />
            {!compact && "Replier"}
          </button>
        )}
      </div>
    </aside>
  )
}
