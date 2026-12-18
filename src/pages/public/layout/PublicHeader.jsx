import { useEffect, useState } from "react"
import { Link, NavLink, useLocation } from "react-router-dom"
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "motion/react"
import { Menu, X, ArrowRight, Phone } from "lucide-react"
import logo from "../../../assets/logo-trans.png"
import { FEDERATION } from "../../../lib/constants"

const LIENS = [
  { name: "Accueil", to: "/" },
  { name: "Annuaire", to: "/annuaire" },
  { name: "Boutique", to: "/boutique" },
  { name: "Vérifier", to: "/verifier" },
  { name: "Foire 2026", to: "/foire-nagreongo-2026" },
  { name: "À propos", to: "/a-propos" },
  { name: "Contact", to: "/contact" },
]

export default function PublicHeader() {
  const [ouvert, setOuvert] = useState(false)
  const [solide, setSolide] = useState(false)
  const [masque, setMasque] = useState(false)
  const { pathname } = useLocation()
  const { scrollY } = useScroll()

  useEffect(() => setOuvert(false), [pathname])
  useEffect(() => {
    document.body.style.overflow = ouvert ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [ouvert])

  useMotionValueEvent(scrollY, "change", (y) => {
    const precedent = scrollY.getPrevious() ?? 0
    setSolide(y > 40)
    setMasque(y > 300 && y > precedent && !ouvert)
  })

  const actif = (to) => (to === "/" ? pathname === "/" : pathname.startsWith(to))

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: masque ? -110 : 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-5"
      >
        <nav
          className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-500 md:px-5 ${
            solide ? "bg-foret-950/80 shadow-[0_10px_40px_-15px_rgba(0,0,0,.5)] ring-1 ring-white/10 backdrop-blur-xl" : "bg-transparent"
          }`}
        >
          <Link to="/" className="flex items-center gap-3" aria-label="Accueil FNSFTHS-BF">
            <motion.div whileHover={{ rotate: -8, scale: 1.05 }} className="rounded-xl bg-white p-1 shadow-lg">
              <img src={logo} alt="" className="h-9 w-9 object-contain md:h-10 md:w-10" />
            </motion.div>
            <div className="leading-tight">
              <span className="block font-serif text-lg font-bold text-white">FNSFTHS-BF</span>
              <span className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-or-300 sm:block">Tradipraticiens & Herboristes</span>
            </div>
          </Link>

          <div className="hidden items-center gap-0.5 rounded-full bg-white/5 p-1 ring-1 ring-white/10 xl:flex">
            {LIENS.map((l) => (
              <NavLink key={l.to} to={l.to} className="relative whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium text-foret-100 transition-colors hover:text-white">
                {actif(l.to) && (
                  <motion.span layoutId="nav-actif" className="absolute inset-0 rounded-full bg-white/15 ring-1 ring-white/20" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                <span className="relative">{l.name}</span>
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link to="/login" className="group hidden items-center gap-2 whitespace-nowrap rounded-full bg-or-400 px-5 py-2.5 text-sm font-semibold text-foret-950 transition hover:bg-or-300 sm:inline-flex">
              Espace membre <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
            </Link>
            <button className="rounded-xl p-2 text-white hover:bg-white/10 xl:hidden" onClick={() => setOuvert(!ouvert)} aria-label="Menu" aria-expanded={ouvert}>
              {ouvert ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {ouvert && (
          <motion.div
            initial={{ clipPath: "circle(0% at calc(100% - 40px) 40px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 40px) 40px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 40px) 40px)" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-foret-950 px-8 pb-10 pt-28 xl:hidden"
          >
            <nav className="space-y-1">
              {LIENS.map((l, i) => (
                <motion.div key={l.to} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.06 }}>
                  <NavLink to={l.to} className={`block py-2 font-serif text-4xl font-bold ${actif(l.to) ? "text-or-300" : "text-white"}`}>{l.name}</NavLink>
                </motion.div>
              ))}
            </nav>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="space-y-4">
              <Link to="/login" className="btn-or w-full py-4 text-base">Espace membre</Link>
              <a href={FEDERATION.telephoneLien} className="flex items-center justify-center gap-2 text-sm text-foret-300"><Phone size={14} /> {FEDERATION.telephone}</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
