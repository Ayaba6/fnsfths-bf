import { NavLink, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "motion/react"
import { LogOut, X, ExternalLink, ChevronsLeft, Search } from "lucide-react"
import { useAuth } from "../../context/AuthContext"
import { ROLES, initiales } from "../../lib/constants"
import { MENUS, LIEN_PARAMETRES } from "./menus"
import logo from "../../assets/logo-trans.png"

const fondu = { initial: { opacity: 0, x: -6 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -6 }, transition: { duration: 0.18 } }

function Pastille({ valeur, compact }) {
  if (!valeur) return null
  return compact ? (
    <span className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-or-400 ring-2 ring-foret-950" />
  ) : (
    <span className="ml-auto rounded-full bg-or-400 px-1.5 py-px text-[10px] font-bold tabular-nums text-foret-950">{valeur > 99 ? "99+" : valeur}</span>
  )
}

function Lien({ to, icon: Icone, label, fin, onClick, compact, compteur }) {
  return (
    <NavLink
      to={to}
      end={fin}
      onClick={onClick}
      title={compact ? label : undefined}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 rounded-xl py-2.5 text-[13px] font-medium transition-colors ${compact ? "justify-center px-0" : "px-3"} ${
          isActive ? "text-white" : "text-foret-200/70 hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="sidebar-actif"
              className="absolute inset-0 rounded-xl bg-gradient-to-r from-white/[0.13] to-white/[0.04] ring-1 ring-white/10"
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
            >
              <span className="absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-or-400 shadow-[0_0_12px_rgba(250,204,21,.8)]" />
            </motion.span>
          )}
          <span className="absolute inset-0 rounded-xl bg-white/0 transition group-hover:bg-white/[0.04]" />
          <Icone size={18} className={`relative shrink-0 transition ${isActive ? "text-or-300" : "text-foret-300/60 group-hover:text-foret-100"}`} />
          <AnimatePresence initial={false}>
            {!compact && <motion.span {...fondu} className="relative truncate">{label}</motion.span>}
          </AnimatePresence>
          <Pastille valeur={compteur} compact={compact} />
        </>
      )}
    </NavLink>
  )
}

export default function Sidebar({ onClose, compact = false, onBasculer, compteurs = {}, onRecherche }) {
  const { role, organisation, user, deconnexion } = useAuth()
  const navigate = useNavigate()
  const sections = MENUS[role] || []
  const nom = organisation?.responsable_nom || organisation?.nom || user?.email || "Compte"

  const sortir = async () => {
    await deconnexion()
    navigate("/login")
  }

  return (
    <aside className="relative flex h-full flex-col overflow-hidden bg-foret-950 text-white">
      {/* Décor */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-or-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-foret-500/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,.06)_1px,transparent_1px)] bg-[size:18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent_40%)]" />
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
          className={`flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] py-2 text-[13px] text-foret-300 transition hover:border-white/20 hover:bg-white/[0.07] ${compact ? "justify-center px-0" : "px-3"}`}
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
      <nav className={`relative flex-1 space-y-5 overflow-y-auto overflow-x-hidden pb-4 pt-2 [scrollbar-width:none] ${compact ? "px-3" : "px-4"}`}>
        {sections.map((s) => (
          <div key={s.titre}>
            {compact ? (
              <div className="mx-auto mb-2 h-px w-6 bg-white/10" />
            ) : (
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-foret-400/80">{s.titre}</p>
            )}
            <div className="space-y-0.5">
              {s.liens.map((l) => <Lien key={l.to} {...l} compteur={compteurs[l.compteur]} compact={compact} onClick={onClose} />)}
            </div>
          </div>
        ))}
      </nav>

      {/* Pied : compte */}
      <div className={`relative border-t border-white/10 pt-3 ${compact ? "px-3 pb-3" : "px-4 pb-4"}`}>
        <div className="space-y-0.5">
          <a href="/" target="_blank" rel="noopener" title={compact ? "Voir le site public" : undefined} className={`flex items-center gap-3 rounded-xl py-2 text-[13px] text-foret-200/70 hover:bg-white/5 hover:text-white ${compact ? "justify-center" : "px-3"}`}>
            <ExternalLink size={17} className="shrink-0 text-foret-300/60" /> {!compact && "Voir le site public"}
          </a>
          <Lien {...LIEN_PARAMETRES} compact={compact} onClick={onClose} />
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
