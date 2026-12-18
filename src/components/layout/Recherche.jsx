import { useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "motion/react"
import { Search, CornerDownLeft, User } from "lucide-react"
import { supabase } from "../../services/supabase"
import { useAuth } from "../../context/AuthContext"
import { ROLES } from "../../lib/constants"
import { liensDuRole } from "./menus"

/** Palette de commandes : pages de l'application + praticiens (Ctrl/Cmd K). */
export default function Recherche({ ouvert, onFermer }) {
  const { role } = useAuth()
  const navigate = useNavigate()
  const [q, setQ] = useState("")
  const [index, setIndex] = useState(0)
  const [praticiens, setPraticiens] = useState([])
  const champ = useRef(null)

  useEffect(() => {
    if (!ouvert) return
    setQ("")
    setIndex(0)
    setPraticiens([])
    setTimeout(() => champ.current?.focus(), 30)
  }, [ouvert])

  // Recherche de praticiens (limitée au périmètre autorisé par la base)
  useEffect(() => {
    const terme = q.trim().replace(/[%,()]/g, "")
    if (terme.length < 2) {
      setPraticiens([])
      return
    }
    const t = setTimeout(async () => {
      const { data } = await supabase
        .from("praticiens")
        .select("id, nom, prenom, numero_adherent, region")
        .neq("statut", "supprime")
        .or(`nom.ilike.%${terme}%,prenom.ilike.%${terme}%,numero_adherent.ilike.%${terme}%`)
        .limit(5)
      setPraticiens(data || [])
    }, 220)
    return () => clearTimeout(t)
  }, [q])

  const resultats = useMemo(() => {
    const terme = q.trim().toLowerCase()
    const pages = liensDuRole(role)
      .filter((l) => !terme || l.label.toLowerCase().includes(terme) || l.section.toLowerCase().includes(terme))
      .map((l) => ({ type: "page", cle: l.to, titre: l.label, sous: l.section, icone: l.icon, aller: l.to }))
    const base = ROLES[role]?.base || "/admin"
    const pers = praticiens.map((p) => ({
      type: "praticien", cle: p.id, titre: `${p.nom} ${p.prenom}`, sous: `${p.numero_adherent || "Sans numéro"} · ${p.region || "—"}`, icone: User,
      aller: `${base}/praticiens?q=${encodeURIComponent(p.numero_adherent || p.nom)}`,
    }))
    return [...pers, ...pages]
  }, [q, role, praticiens])

  const choisir = (r) => {
    if (!r) return
    navigate(r.aller)
    onFermer()
  }

  const clavier = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setIndex((i) => Math.min(i + 1, resultats.length - 1)) }
    if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)) }
    if (e.key === "Enter") { e.preventDefault(); choisir(resultats[index]) }
    if (e.key === "Escape") onFermer()
  }

  return createPortal(
    <AnimatePresence>
      {ouvert && (
        <motion.div
          className="fixed inset-0 z-[120] flex items-start justify-center bg-foret-950/40 px-4 pt-[12vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={onFermer}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Recherche"
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onMouseDown={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-[0_30px_80px_-20px_rgba(5,46,22,.5)] ring-1 ring-stone-200"
          >
            <div className="flex items-center gap-3 border-b border-stone-100 px-4">
              <Search size={18} className="text-stone-400" />
              <input
                ref={champ}
                value={q}
                onChange={(e) => { setQ(e.target.value); setIndex(0) }}
                onKeyDown={clavier}
                placeholder="Aller à une page, chercher un praticien…"
                className="h-14 w-full bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-[15px] text-stone-800 outline-none placeholder:text-stone-400"
                maxLength={60}
              />
              <kbd className="rounded-md border border-stone-200 px-1.5 py-0.5 text-[10px] text-stone-400">Échap</kbd>
            </div>
            <ul className="max-h-[50vh] overflow-y-auto p-2">
              {resultats.map((r, i) => {
                const Icone = r.icone
                return (
                  <li key={`${r.type}-${r.cle}`}>
                    <button
                      onMouseEnter={() => setIndex(i)}
                      onClick={() => choisir(r)}
                      className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${i === index ? "bg-foret-50" : ""}`}
                    >
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${r.type === "praticien" ? "bg-or-100 text-or-700" : "bg-foret-900 text-or-300"}`}>
                        <Icone size={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-stone-800">{r.titre}</span>
                        <span className="block truncate text-xs text-stone-500">{r.sous}</span>
                      </span>
                      {i === index && <CornerDownLeft size={14} className="text-stone-400" />}
                    </button>
                  </li>
                )
              })}
              {resultats.length === 0 && <li className="px-3 py-10 text-center text-sm text-stone-500">Aucun résultat pour « {q} »</li>}
            </ul>
            <div className="flex items-center gap-4 border-t border-stone-100 bg-stone-50 px-4 py-2 text-[11px] text-stone-400">
              <span>↑↓ naviguer</span><span>↵ ouvrir</span><span className="ml-auto">FNSFTHS-BF</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
