import { useEffect, useRef, useState } from "react"
import {
  motion, useInView, useMotionValue, useSpring, useTransform, useScroll, animate, useReducedMotion,
} from "motion/react"

const EASE = [0.22, 1, 0.36, 1]

/** Apparition douce quand l'élément entre dans l'écran. */
export function Reveal({ children, delai = 0, y = 28, className = "", as = "div" }) {
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, delay: delai, ease: EASE }}
    >
      {children}
    </Comp>
  )
}

/** Conteneur dont les enfants <Element> apparaissent en cascade. */
export function Cascade({ children, className = "", pas = 0.1, as = "div" }) {
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      initial="cache"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      variants={{ visible: { transition: { staggerChildren: pas } } }}
    >
      {children}
    </Comp>
  )
}

export function Element({ children, className = "", as = "div", ...rest }) {
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      variants={{
        cache: { opacity: 0, y: 32, scale: 0.98 },
        visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.8, ease: EASE } },
      }}
      {...rest}
    >
      {children}
    </Comp>
  )
}

/** Titre révélé mot par mot, chaque mot sortant d'un masque. */
export function MotsReveles({ texte, className = "", delai = 0, motClassName = "" }) {
  const mots = texte.split(" ")
  return (
    <span className={className} aria-label={texte}>
      {mots.map((mot, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden="true">
          <motion.span
            className={`inline-block ${motClassName}`}
            initial={{ y: "110%", rotate: 4 }}
            whileInView={{ y: "0%", rotate: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: delai + i * 0.07, ease: EASE }}
          >
            {mot}
          </motion.span>
          {i < mots.length - 1 && "\u00a0"}
        </span>
      ))}
    </span>
  )
}

/** Nombre qui s'incrémente à l'apparition. */
export function Compteur({ valeur = 0, className = "" }) {
  const ref = useRef(null)
  const visible = useInView(ref, { once: true })
  const [affiche, setAffiche] = useState(0)
  useEffect(() => {
    if (!visible) return
    const c = animate(0, valeur, { duration: 2, ease: EASE, onUpdate: (v) => setAffiche(Math.round(v)) })
    return () => c.stop()
  }, [visible, valeur])
  return <span ref={ref} className={className}>{new Intl.NumberFormat("fr-FR").format(affiche)}</span>
}

/** Bouton/lien attiré par le curseur. */
export function Magnetique({ children, force = 0.35, className = "" }) {
  const ref = useRef(null)
  const reduit = useReducedMotion()
  const x = useSpring(0, { stiffness: 200, damping: 15 })
  const y = useSpring(0, { stiffness: 200, damping: 15 })
  const bouger = (e) => {
    if (reduit || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * force)
    y.set((e.clientY - r.top - r.height / 2) * force)
  }
  return (
    <motion.div ref={ref} style={{ x, y }} onMouseMove={bouger} onMouseLeave={() => { x.set(0); y.set(0) }} className={`inline-block ${className}`}>
      {children}
    </motion.div>
  )
}

/** Bandeau défilant infini. */
export function Defilant({ elements, vitesse = 40, className = "" }) {
  const liste = [...elements, ...elements]
  return (
    <div className={`relative flex overflow-hidden ${className}`}>
      <motion.div
        className="flex shrink-0 items-center gap-10 pr-10"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: vitesse, ease: "linear", repeat: Infinity }}
      >
        {liste.map((e, i) => <div key={i} className="flex shrink-0 items-center gap-10">{e}</div>)}
      </motion.div>
    </div>
  )
}

/** Texte dont les mots s'allument au fil du défilement. */
export function TexteAuScroll({ texte, className = "" }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.35"] })
  const mots = texte.split(" ")
  return (
    <p ref={ref} className={className}>
      {mots.map((mot, i) => (
        <Mot key={i} progression={scrollYProgress} debut={i / mots.length} fin={(i + 1) / mots.length}>{mot}</Mot>
      ))}
    </p>
  )
}

function Mot({ children, progression, debut, fin }) {
  const opacity = useTransform(progression, [debut, fin], [0.14, 1])
  const or = children.startsWith("*")
  return (
    <motion.span style={{ opacity }} className={`mr-[0.25em] inline-block ${or ? "text-or-300" : ""}`}>
      {or ? children.slice(1) : children}
    </motion.span>
  )
}

/** Particules dorées flottantes (pur SVG, positions déterministes). */
export function Particules({ nombre = 36, className = "" }) {
  const reduit = useReducedMotion()
  const points = Array.from({ length: nombre }, (_, i) => ({
    x: (i * 37.7) % 100,
    y: (i * 61.3) % 100,
    r: 0.6 + ((i * 13) % 10) / 9,
    d: 6 + ((i * 7) % 9),
    delai: (i % 9) * 0.6,
  }))
  return (
    <svg className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {points.map((p, i) => (
        <motion.circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={p.r * 0.18}
          fill="#facc15"
          initial={{ opacity: 0 }}
          animate={reduit ? { opacity: 0.5 } : { opacity: [0, 0.9, 0], cy: [p.y, p.y - 8, p.y - 16] }}
          transition={{ duration: p.d, delay: p.delai, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </svg>
  )
}

/** Branche botanique au trait, qui se dessine. */
export function Botanique({ className = "", delai = 0, couleur = "#facc15" }) {
  const feuilles = [
    { x: 160, y: 520, a: -40, s: 1.1 }, { x: 175, y: 430, a: 35, s: 1 }, { x: 205, y: 350, a: -50, s: 0.95 },
    { x: 240, y: 275, a: 30, s: 0.9 }, { x: 285, y: 205, a: -45, s: 0.8 }, { x: 330, y: 145, a: 20, s: 0.7 },
    { x: 375, y: 95, a: -30, s: 0.6 },
  ]
  const trace = (d, i, largeur = 1.4) => (
    <motion.path
      key={i}
      d={d}
      fill="none"
      stroke={couleur}
      strokeWidth={largeur}
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ pathLength: { duration: 2.2, delay: delai + i * 0.18, ease: EASE }, opacity: { duration: 0.3, delay: delai + i * 0.18 } }}
    />
  )
  return (
    <svg viewBox="0 0 480 620" className={className} aria-hidden="true">
      {trace("M150 610 C 160 470, 200 330, 290 210 S 420 60, 440 30", 0, 1.8)}
      {feuilles.map((f, i) => (
        <g key={i} transform={`translate(${f.x} ${f.y}) rotate(${f.a}) scale(${f.s})`}>
          {trace("M0 0 C 25 -38, 85 -38, 120 0 C 85 38, 25 38, 0 0 Z", i + 1)}
          {trace("M6 0 L 110 0", i + 1.5, 0.8)}
        </g>
      ))}
    </svg>
  )
}

/** Carte inclinable en 3D avec reflet holographique qui suit le curseur. */
export function Inclinable({ children, className = "" }) {
  const ref = useRef(null)
  const reduit = useReducedMotion()
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rx = useSpring(useTransform(my, [0, 1], [14, -14]), { stiffness: 150, damping: 18 })
  const ry = useSpring(useTransform(mx, [0, 1], [-18, 18]), { stiffness: 150, damping: 18 })
  const reflet = useTransform([mx, my], ([x, y]) =>
    `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,.45), rgba(255,255,255,0) 45%)`)
  const bouger = (e) => {
    if (reduit || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width)
    my.set((e.clientY - r.top) / r.height)
  }
  return (
    <div style={{ perspective: 1200 }} className={className}>
      <motion.div
        ref={ref}
        onMouseMove={bouger}
        onMouseLeave={() => { mx.set(0.5); my.set(0.5) }}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="relative"
      >
        {children}
        <motion.div style={{ background: reflet }} className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-soft-light" />
      </motion.div>
    </div>
  )
}

/** Halo lumineux qui suit le curseur dans une section. */
export function Projecteur({ className = "" }) {
  const ref = useRef(null)
  const x = useSpring(-400, { stiffness: 80, damping: 20 })
  const y = useSpring(-400, { stiffness: 80, damping: 20 })
  useEffect(() => {
    const parent = ref.current?.parentElement
    if (!parent) return
    const bouger = (e) => {
      const r = parent.getBoundingClientRect()
      x.set(e.clientX - r.left - 300)
      y.set(e.clientY - r.top - 300)
    }
    parent.addEventListener("mousemove", bouger)
    return () => parent.removeEventListener("mousemove", bouger)
  }, [x, y])
  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      className={`pointer-events-none absolute left-0 top-0 h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.16),transparent_60%)] ${className}`}
      aria-hidden="true"
    />
  )
}

/** Image révélée par un rideau, avec léger effet de profondeur au défilement. */
export function ImageRevelee({ src, alt, className = "", classeImage = "" }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"])
  return (
    <motion.div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      initial={{ clipPath: "inset(18% 18% 18% 18% round 32px)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 32px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 1.4, ease: EASE }}
    >
      <motion.img src={src} alt={alt} style={{ y, scale: 1.18 }} className={`h-full w-full object-cover ${classeImage}`} />
    </motion.div>
  )
}

export { EASE }
