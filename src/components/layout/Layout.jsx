import { useEffect, useRef, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { motion, AnimatePresence } from "motion/react"
import { Menu, Search, Bell, ChevronRight, CalendarDays, ChevronLeft, Globe } from "lucide-react"
import Sidebar from "./Sidebar"
import Recherche from "./Recherche"
import { pageCourante, liensDuRole } from "./menus"
import { useCompteurs, LIBELLES_COMPTEURS } from "./useCompteurs"
import { useAuth } from "../../context/AuthContext"
import { ROLES } from "../../lib/constants"
import logo from "../../assets/logo-trans.png"

const LARGEUR = { normal: 244, compact: 64 }

function Notifications({ compteurs, role }) {
  const [ouvert, setOuvert] = useState(false)
  const ref = useRef(null)
  const liens = liensDuRole(role)
  const elements = Object.entries(compteurs)
    .filter(([, v]) => v > 0)
    .map(([cle, v]) => ({ cle, v, texte: LIBELLES_COMPTEURS[cle]?.[role], lien: liens.find((l) => l.compteur === cle) }))
    .filter((e) => e.texte && e.lien)
  const total = elements.reduce((s, e) => s + e.v, 0)

  useEffect(() => {
    if (!ouvert) return
    const clic = (e) => !ref.current?.contains(e.target) && setOuvert(false)
    document.addEventListener("mousedown", clic)
    return () => document.removeEventListener("mousedown", clic)
  }, [ouvert])

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOuvert(!ouvert)} className="relative grid h-10 w-10 place-items-center rounded-xl text-stone-500 transition hover:bg-stone-100 hover:text-stone-800" aria-label={`Notifications (${total})`}>
        <Bell size={19} />
        {total > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-or-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
            {total > 9 ? "9+" : total}
          </span>
        )}
      </button>
      <AnimatePresence>
        {ouvert && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-12 z-50 w-80 origin-top-right overflow-hidden rounded-2xl bg-white shadow-eleve ring-1 ring-stone-200"
          >
            <p className="border-b border-stone-100 px-4 py-3 text-sm font-semibold text-stone-900">À traiter</p>
            {elements.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-stone-500">Tout est à jour. 🌿</p>
            ) : (
              <ul className="p-1.5">
                {elements.map(({ cle, v, texte, lien }) => {
                  const Icone = lien.icon
                  return (
                    <li key={cle}>
                      <Link to={lien.to} onClick={() => setOuvert(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-stone-50">
                        <span className="grid h-9 w-9 place-items-center rounded-lg bg-or-50 text-or-700"><Icone size={16} /></span>
                        <span className="text-sm text-stone-700"><b className="text-stone-900">{v}</b> {texte}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Layout({ children }) {
  const { role } = useAuth()
  const { pathname } = useLocation()
  const [ouvert, setOuvert] = useState(false)
  const [compact, setCompact] = useState(() => localStorage.getItem("fnsfths-menu-compact") === "1")
  const [recherche, setRecherche] = useState(false)
  const compteurs = useCompteurs(role)
  const page = pageCourante(role, pathname)
  const largeur = compact ? LARGEUR.compact : LARGEUR.normal

  useEffect(() => localStorage.setItem("fnsfths-menu-compact", compact ? "1" : "0"), [compact])
  useEffect(() => setOuvert(false), [pathname])
  useEffect(() => {
    const raccourci = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setRecherche((r) => !r)
      }
    }
    document.addEventListener("keydown", raccourci)
    return () => document.removeEventListener("keydown", raccourci)
  }, [])

  const date = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(new Date())

  return (
    <div className="min-h-screen bg-[#f6f5f1]" style={{ "--largeur-menu": `${largeur}px` }}>
      {/* Menu latéral, bureau */}
      <motion.div
        className="no-print fixed inset-y-0 left-0 z-50 hidden md:block"
        animate={{ width: largeur }}
        initial={false}
        transition={{ type: "spring", stiffness: 300, damping: 32 }}
      >
        <Sidebar compact={compact} compteurs={compteurs} onRecherche={() => setRecherche(true)} />
        {/* Repli : simple icône posée sur le bord droit */}
        <button
          onClick={() => setCompact(!compact)}
          title={compact ? "Déplier le menu" : "Replier le menu"}
          aria-label={compact ? "Déplier le menu" : "Replier le menu"}
          className="absolute -right-3 top-7 z-10 grid h-6 w-6 place-items-center rounded-full bg-white text-foret-800 shadow-md ring-1 ring-stone-200 transition hover:scale-110 hover:bg-or-300 hover:text-foret-950"
        >
          <ChevronLeft size={14} className={`transition-transform duration-300 ${compact ? "rotate-180" : ""}`} />
        </button>
      </motion.div>

      {/* Menu latéral, mobile */}
      <AnimatePresence>
        {ouvert && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-foret-950/50 backdrop-blur-sm md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOuvert(false)}
            />
            <motion.div
              className="no-print fixed inset-y-0 left-0 z-50 w-[260px] md:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
            >
              <Sidebar onClose={() => setOuvert(false)} compteurs={compteurs} onRecherche={() => { setOuvert(false); setRecherche(true) }} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <motion.div
        className="min-w-0 md:ml-[var(--largeur-menu)]"
        animate={{ "--largeur-menu": `${largeur}px` }}
        initial={false}
        transition={{ type: "spring", stiffness: 300, damping: 32 }}
      >
        {/* Barre supérieure */}
        <header className="no-print sticky top-0 z-30 border-b border-stone-200/70 bg-[#f6f5f1]/80 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-10">
            <button onClick={() => setOuvert(true)} className="-ml-1 rounded-xl p-2 text-stone-600 hover:bg-stone-100 md:hidden" aria-label="Ouvrir le menu">
              <Menu size={22} />
            </button>
            <img src={logo} alt="" className="h-8 w-8 object-contain md:hidden" />

            <nav aria-label="Fil d'Ariane" className="hidden min-w-0 items-center gap-1.5 text-sm sm:flex">
              <span className="text-stone-400">{ROLES[role]?.label}</span>
              {page && (
                <>
                  <ChevronRight size={14} className="text-stone-300" />
                  <span className="text-stone-400">{page.section}</span>
                  <ChevronRight size={14} className="text-stone-300" />
                  <span className="truncate font-semibold text-stone-800">{page.label}</span>
                </>
              )}
            </nav>

            <div className="ml-auto flex items-center gap-1.5">
              <span className="mr-2 hidden items-center gap-1.5 text-xs capitalize text-stone-500 lg:flex"><CalendarDays size={14} /> {date}</span>
              <button
                onClick={() => setRecherche(true)}
                className="flex h-10 items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-400 shadow-sm transition hover:border-stone-300 hover:text-stone-600"
                aria-label="Rechercher"
              >
                <Search size={16} />
                <span className="hidden pr-6 lg:inline">Rechercher…</span>
                <kbd className="hidden rounded border border-stone-200 px-1 text-[10px] lg:inline">Ctrl K</kbd>
              </button>
              <a
                href="/"
                target="_blank"
                rel="noopener"
                title="Voir le site public"
                aria-label="Voir le site public"
                className="grid h-10 w-10 place-items-center rounded-xl text-stone-500 transition hover:bg-stone-100 hover:text-foret-700"
              >
                <Globe size={19} />
              </a>
              <Notifications compteurs={compteurs} role={role} />
            </div>
          </div>
        </header>

        <main>
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8"
          >
            {children}
          </motion.div>
        </main>
      </motion.div>

      <Recherche ouvert={recherche} onFermer={() => setRecherche(false)} />
    </div>
  )
}
