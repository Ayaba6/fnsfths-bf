import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Link } from "react-router-dom"
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from "motion/react"
import {
  CalendarDays, MapPin, Play, X, ChevronLeft, ChevronRight, Images, Clapperboard, ArrowRight, ArrowDown, Store, Mic, Award,
} from "lucide-react"
import PublicLayout from "../layout/PublicLayout"
import { Reveal, Cascade, Element, MotsReveles, Particules, Magnetique, EASE } from "../../../components/motion/Motion"
import { PHOTOS, CATEGORIES, VIDEOS, photo, video, affiche } from "./donnees"

const TEMPS_FORTS = [
  {
    icone: Store,
    titre: "Les stands des praticiens",
    texte: "Pendant six jours, tradipraticiens et herboristes venus de tout le pays ont présenté leurs préparations, échangé avec les visiteurs et partagé leur savoir-faire.",
    image: "foire-04",
  },
  {
    icone: Mic,
    titre: "Échanges et débats",
    texte: "Sous la grande tente, praticiens, responsables d'associations et invités ont débattu de l'avenir de la médecine traditionnelle et de son encadrement.",
    image: "foire-09",
  },
  {
    icone: Award,
    titre: "Remise des attestations",
    texte: "Le 12 décembre, la foire s'est conclue par la remise d'attestations aux participants, en présence des autorités coutumières et des responsables de la fédération.",
    image: "foire-33",
  },
]

/* ------------------------------------------------------------------ */
/* En-tête vidéo plein écran                                           */
/* ------------------------------------------------------------------ */
function Ouverture() {
  const ref = useRef(null)
  const reduit = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const echelle = useTransform(scrollYProgress, [0, 1], [1, 1.15])
  const yTexte = useTransform(scrollYProgress, [0, 1], [0, 120])
  const opacite = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-foret-950">
      <motion.div style={{ scale: echelle }} className="absolute inset-0 -z-20">
        {reduit ? (
          <img src={affiche("ambiance")} alt="" className="h-full w-full object-cover" />
        ) : (
          <video className="h-full w-full object-cover" src={video("ambiance")} poster={affiche("ambiance")} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />
        )}
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-foret-950 via-foret-950/60 to-foret-950/30" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-foret-950/80 via-transparent to-transparent" />
      <Particules nombre={24} className="-z-10 opacity-60" />

      <motion.div style={{ y: yTexte, opacity: opacite }} className="mx-auto w-full max-w-7xl px-6 pb-20 pt-32 md:pb-28">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="flex flex-wrap items-center gap-2"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-or-300/30 bg-black/20 px-3.5 py-1.5 text-xs font-semibold text-or-200 backdrop-blur">
            <CalendarDays size={14} /> 7 – 12 décembre 2026
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/20 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur">
            <MapPin size={14} /> Nagréongo, Burkina Faso
          </span>
        </motion.div>

        <h1 className="mt-6 max-w-5xl font-serif text-[2.6rem] font-bold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-[5.5rem]">
          <MotsReveles texte="Foire des tradipraticiens" delai={0.1} />
          <br />
          <MotsReveles texte="et herboristes du Burkina" delai={0.35} motClassName="italic text-or-300" />
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.8, ease: EASE }}
          className="mt-6 max-w-2xl text-lg leading-relaxed text-foret-100/90"
        >
          Six jours de rencontres, d'expositions et d'échanges pour valoriser la médecine traditionnelle burkinabè.
          Revivez l'événement en images et en vidéos.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1, ease: EASE }}
          className="mt-9 flex flex-wrap gap-3"
        >
          <Magnetique>
            <a href="#videos" className="inline-flex items-center gap-2 rounded-full bg-or-400 px-7 py-4 font-semibold text-foret-950 shadow-[0_10px_40px_-10px_rgba(250,204,21,.8)]">
              <Clapperboard size={18} /> Voir les vidéos
            </a>
          </Magnetique>
          <Magnetique>
            <a href="#galerie" className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/10 px-7 py-4 font-semibold text-white backdrop-blur hover:bg-white/10">
              <Images size={18} /> {PHOTOS.length} photos
            </a>
          </Magnetique>
        </motion.div>
      </motion.div>

      <motion.a
        href="#recit"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-foret-200 md:flex"
      >
        Revivre la foire
        <motion.span animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity }}><ArrowDown size={16} /></motion.span>
      </motion.a>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Lecteur vidéo                                                       */
/* ------------------------------------------------------------------ */
function CarteVideo({ v, indice }) {
  const [lecture, setLecture] = useState(false)
  return (
    <Element className={`group relative overflow-hidden rounded-3xl bg-foret-900 ring-1 ring-white/10 ${indice === 0 ? "md:col-span-2 md:row-span-3" : ""}`}>
      <div className={`relative ${indice === 0 ? "aspect-video md:h-full md:aspect-auto" : "aspect-video"}`}>
        {lecture ? (
          <video className="absolute inset-0 h-full w-full bg-black object-contain" src={video(v.id)} poster={affiche(v.id)} controls autoPlay playsInline preload="metadata" />
        ) : (
          <button onClick={() => setLecture(true)} className="absolute inset-0 h-full w-full text-left" aria-label={`Lire la vidéo : ${v.titre}`}>
            <img src={affiche(v.id)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            <span className="absolute inset-0 bg-gradient-to-t from-foret-950 via-foret-950/30 to-transparent" />
            <span className={`absolute left-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center ${indice === 0 ? "top-[34%] md:top-1/2" : "top-[34%]"}`}>
              <span className="absolute h-20 w-20 animate-ping rounded-full bg-or-400/30" />
              <span className={`relative grid place-items-center rounded-full bg-or-400 text-foret-950 shadow-2xl transition group-hover:scale-110 ${indice === 0 ? "h-12 w-12 md:h-16 md:w-16" : "h-12 w-12"}`}>
                <Play size={indice === 0 ? 26 : 20} className="ml-1" fill="currentColor" />
              </span>
            </span>
            <span className="absolute inset-x-0 bottom-0 p-4 md:p-6">
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{v.jour}</span>
              <span className={`mt-3 block font-serif font-bold text-white ${indice === 0 ? "text-2xl md:text-3xl" : "text-lg"}`}>{v.titre}</span>
              <span className={`mt-1 text-sm text-foret-200 ${indice === 0 ? "hidden md:block" : "hidden lg:block"}`}>{v.texte}</span>
            </span>
          </button>
        )}
      </div>
    </Element>
  )
}

/* ------------------------------------------------------------------ */
/* Visionneuse photo                                                   */
/* ------------------------------------------------------------------ */
function Visionneuse({ liste, index, onFermer, onChanger }) {
  const courant = liste[index]
  const precedent = useCallback(() => onChanger((index - 1 + liste.length) % liste.length), [index, liste.length, onChanger])
  const suivant = useCallback(() => onChanger((index + 1) % liste.length), [index, liste.length, onChanger])
  const debutX = useRef(null)

  useEffect(() => {
    const clavier = (e) => {
      if (e.key === "Escape") onFermer()
      if (e.key === "ArrowLeft") precedent()
      if (e.key === "ArrowRight") suivant()
    }
    document.addEventListener("keydown", clavier)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", clavier)
      document.body.style.overflow = ""
    }
  }, [onFermer, precedent, suivant])

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[150] flex flex-col bg-black/95 backdrop-blur"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onTouchStart={(e) => { debutX.current = e.touches[0].clientX }}
      onTouchEnd={(e) => {
        if (debutX.current === null) return
        const dx = e.changedTouches[0].clientX - debutX.current
        if (Math.abs(dx) > 50) (dx > 0 ? precedent : suivant)()
        debutX.current = null
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Visionneuse de photos"
    >
      <div className="flex items-center justify-between px-5 py-4 text-sm text-white/70">
        <span className="tabular-nums">{index + 1} / {liste.length}</span>
        <button onClick={onFermer} className="rounded-full p-2 text-white transition hover:rotate-90 hover:bg-white/10" aria-label="Fermer"><X size={22} /></button>
      </div>
      <div className="relative flex flex-1 items-center justify-center px-4 pb-6 md:px-20" onClick={onFermer}>
        <AnimatePresence mode="wait">
          <motion.img
            key={courant.id}
            src={photo(courant.id)}
            alt={`Foire de Nagréongo, photo ${index + 1}`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="max-h-[80vh] max-w-full rounded-xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </AnimatePresence>
        <button onClick={(e) => { e.stopPropagation(); precedent() }} className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 p-3 text-white backdrop-blur transition hover:bg-white/20 md:block" aria-label="Photo précédente"><ChevronLeft size={24} /></button>
        <button onClick={(e) => { e.stopPropagation(); suivant() }} className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 p-3 text-white backdrop-blur transition hover:bg-white/20 md:block" aria-label="Photo suivante"><ChevronRight size={24} /></button>
      </div>
    </motion.div>,
    document.body,
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function Foire() {
  const [categorie, setCategorie] = useState("")
  const [ouverte, setOuverte] = useState(null)
  const liste = useMemo(() => PHOTOS.filter((p) => !categorie || p.cat === categorie), [categorie])
  const fermer = useCallback(() => setOuverte(null), [])

  return (
    <PublicLayout
      titre="Foire de Nagréongo 2026"
      description="Foire des tradipraticiens et herboristes du Burkina Faso, du 7 au 12 décembre 2026 à Nagréongo : photos, vidéos et temps forts."
    >
      <Ouverture />

      {/* ===== Récit : temps forts ===== */}
      <section id="recit" className="relative mx-auto max-w-7xl px-6 py-28">
        <div className="max-w-3xl">
          <Reveal><p className="surtitre">Temps forts</p></Reveal>
          <h2 className="titre-section mt-4 md:text-5xl"><MotsReveles texte="Six jours au service de la médecine traditionnelle." /></h2>
        </div>

        <div className="mt-20 space-y-24 md:space-y-32">
          {TEMPS_FORTS.map(({ icone: Icone, titre, texte, image }, i) => (
            <div key={titre} className={`grid items-center gap-10 md:grid-cols-2 md:gap-16 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
              <motion.div
                initial={{ clipPath: "inset(12% 12% 12% 12% round 28px)", opacity: 0.4 }}
                whileInView={{ clipPath: "inset(0% 0% 0% 0% round 28px)", opacity: 1 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 1.3, ease: EASE }}
                className="relative aspect-[4/3] overflow-hidden"
              >
                <img src={photo(image)} alt={titre} loading="lazy" className="h-full w-full object-cover" />
                <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 font-mono text-xs font-bold text-foret-900 backdrop-blur">0{i + 1}</span>
              </motion.div>
              <div>
                <Reveal>
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-foret-950 text-or-300 shadow-xl shadow-foret-950/20"><Icone size={24} /></span>
                </Reveal>
                <h3 className="mt-6 font-serif text-3xl font-bold text-foret-950 md:text-4xl"><MotsReveles texte={titre} /></h3>
                <Reveal delai={0.2}><p className="mt-4 text-lg leading-relaxed text-stone-600">{texte}</p></Reveal>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Vidéos ===== */}
      <section id="videos" className="relative scroll-mt-20 overflow-hidden bg-foret-950 py-28">
        <Particules nombre={16} className="opacity-40" />
        <div className="relative mx-auto max-w-7xl px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <Reveal><p className="surtitre text-or-300">En vidéo</p></Reveal>
              <h2 className="mt-4 font-serif text-4xl font-bold text-white md:text-5xl"><MotsReveles texte="La foire comme si vous y étiez." /></h2>
            </div>
            <Reveal delai={0.2}><p className="max-w-sm text-foret-200">Extraits filmés sur place. Appuyez sur une vidéo pour la lancer avec le son.</p></Reveal>
          </div>
          <Cascade className="mt-12 grid gap-5 md:grid-cols-3 md:grid-rows-3" pas={0.12}>
            {VIDEOS.map((v, i) => <CarteVideo key={v.id} v={v} indice={i} />)}
          </Cascade>
        </div>
      </section>

      {/* ===== Galerie ===== */}
      <section id="galerie" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Reveal><p className="surtitre">Galerie</p></Reveal>
            <h2 className="titre-section mt-4 md:text-5xl"><MotsReveles texte="Les images de la foire." /></h2>
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-full bg-white p-1.5 shadow-doux ring-1 ring-stone-200">
            {CATEGORIES.map((c) => (
              <button
                key={c.cle}
                onClick={() => setCategorie(c.cle)}
                className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors ${categorie === c.cle ? "text-white" : "text-stone-600 hover:text-foret-800"}`}
              >
                {categorie === c.cle && <motion.span layoutId="filtre-galerie" className="absolute inset-0 rounded-full bg-foret-800" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                <span className="relative">{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        <motion.div layout className="mt-12 columns-2 gap-4 md:columns-3 lg:columns-4">
          <AnimatePresence mode="popLayout">
            {liste.map((p, i) => (
              <motion.button
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.4, ease: EASE }}
                onClick={() => setOuverte(i)}
                className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-stone-200"
                style={{ aspectRatio: `${p.l} / ${p.h}` }}
                aria-label={`Agrandir la photo ${i + 1}`}
              >
                <img src={photo(p.id, true)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-foret-950/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                <span className="absolute bottom-3 left-3 translate-y-2 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-foret-900 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                  {p.jour} déc.
                </span>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* ===== Appel ===== */}
      <section className="px-6 pb-28">
        <Reveal>
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem]">
            <img src={photo("foire-34")} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-foret-950 via-foret-950/85 to-foret-950/40" />
            <div className="relative px-8 py-16 md:px-14 md:py-20">
              <p className="surtitre text-or-300">Prochaine édition</p>
              <h2 className="mt-4 max-w-xl font-serif text-4xl font-bold leading-tight text-white md:text-5xl">Participez à la prochaine foire avec la fédération.</h2>
              <p className="mt-4 max-w-lg text-foret-100">Les membres certifiés sont informés en priorité des prochains événements et peuvent y tenir un stand.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/contact" className="inline-flex items-center gap-2 rounded-full bg-or-400 px-7 py-4 font-semibold text-foret-950">Devenir membre <ArrowRight size={18} /></Link>
                <Link to="/annuaire" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-4 font-semibold text-white hover:bg-white/10">Voir l'annuaire</Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <AnimatePresence>
        {ouverte !== null && <Visionneuse liste={liste} index={ouverte} onFermer={fermer} onChanger={setOuverte} />}
      </AnimatePresence>
    </PublicLayout>
  )
}
