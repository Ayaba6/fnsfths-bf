import { useState } from "react"
import { motion } from "motion/react"

/**
 * Barres verticales, une seule série (une teinte), extrémités arrondies 4 px,
 * infobulle au survol et au focus. Aucune légende : une seule série.
 */
export function BarresVerticales({ donnees, format = (v) => v, hauteur = 180, libelle }) {
  const [actif, setActif] = useState(null)
  const max = Math.max(1, ...donnees.map((d) => d.valeur))
  return (
    <figure>
      <div className="relative flex items-end gap-[2px] border-b border-stone-200 bg-[linear-gradient(to_top,rgba(0,0,0,.05)_1px,transparent_1px)] bg-[size:100%_25%]" style={{ height: hauteur }} role="img" aria-label={libelle}>
        {donnees.map((d, i) => (
          <button
            key={d.label}
            type="button"
            className="group relative flex h-full flex-1 items-end justify-center focus:outline-none"
            onMouseEnter={() => setActif(i)}
            onMouseLeave={() => setActif(null)}
            onFocus={() => setActif(i)}
            onBlur={() => setActif(null)}
            aria-label={`${d.label} : ${format(d.valeur)}`}
          >
            <motion.span
              className={`w-full max-w-[28px] rounded-t transition-colors ${actif === i ? "bg-foret-800" : "bg-foret-500"}`}
              style={{ minHeight: d.valeur > 0 ? 3 : 0 }}
              initial={{ height: 0 }}
              animate={{ height: `${(d.valeur / max) * 100}%` }}
              transition={{ duration: 0.8, delay: 0.2 + i * 0.04, ease: [0.22, 1, 0.36, 1] }}
            />
            {actif === i && (
              <span className="pointer-events-none absolute bottom-full z-10 mb-2 whitespace-nowrap rounded-lg bg-foret-950 px-2.5 py-1.5 text-xs text-white shadow-lg">
                <span className="block text-foret-300">{d.label}</span>
                <span className="font-semibold">{format(d.valeur)}</span>
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-[2px]">
        {donnees.map((d) => (
          <span key={d.label} className="flex-1 truncate text-center text-[10px] text-stone-400">{d.court || d.label}</span>
        ))}
      </div>
    </figure>
  )
}

/** Barres horizontales classées : libellé et valeur en texte, barre en une teinte. */
export function BarresHorizontales({ donnees, format = (v) => v, vide = "Aucune donnée" }) {
  const max = Math.max(1, ...donnees.map((d) => d.valeur))
  if (!donnees.length) return <p className="py-8 text-center text-sm text-stone-400">{vide}</p>
  return (
    <ul className="space-y-3">
      {donnees.map((d) => (
        <li key={d.label} title={`${d.label} : ${format(d.valeur)}`}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="truncate text-stone-700">{d.label}</span>
            <span className="font-semibold tabular-nums text-stone-900">{format(d.valeur)}</span>
          </div>
          <div className="h-2 rounded-full bg-stone-100">
            <motion.div
              className="h-2 rounded-full bg-foret-500"
              initial={{ width: 0 }}
              whileInView={{ width: `${(d.valeur / max) * 100}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
