import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion, useScroll, useTransform, useSpring } from "motion/react"
import {
  Sprout, FlaskConical, HeartHandshake, ShieldCheck, ArrowRight, ArrowDown, BadgeCheck,
  Search, QrCode, ShoppingBag, Building2, Network, Landmark, Sparkles,
} from "lucide-react"
import PublicLayout from "./layout/PublicLayout"
import heroImage from "../../assets/hero-medicine.jpg"
import assembleeImage from "../../assets/about-hero.jpg"
import cheminImage from "../../assets/contact-hero.jpg"
import logo from "../../assets/logo-trans.png"
import { supabase } from "../../services/supabase"
import { FEDERATION, SPECIALITES } from "../../lib/constants"
import {
  Reveal, Cascade, Element, MotsReveles, Compteur, Magnetique, Defilant, TexteAuScroll,
  Particules, Botanique, Inclinable, Projecteur, ImageRevelee, EASE,
} from "../../components/motion/Motion"

// Les chiffres ne s'affichent qu'à partir d'un volume qui valorise la fédération
const SEUIL_CHIFFRES = 50

const PILIERS = [
  { icone: Sprout, titre: "Biodiversité", texte: "Préserver les plantes médicinales locales et soutenir le reboisement des espèces menacées." },
  { icone: FlaskConical, titre: "Qualité & sécurité", texte: "Hygiène, traçabilité et standardisation des dosages, du champ au patient." },
  { icone: HeartHandshake, titre: "Collaboration", texte: "Des passerelles concrètes entre médecine traditionnelle et système de santé." },
  { icone: ShieldCheck, titre: "Éthique", texte: "Lutter contre les dérives et garantir une reconnaissance professionnelle fiable." },
]

const ETAPES = [
  { icone: Building2, titre: "Association locale", texte: "Le praticien est inscrit par l'association de sa localité, qui constitue et contrôle son dossier." },
  { icone: Network, titre: "Réseau régional", texte: "Le réseau de la région suit les dossiers et accompagne les associations rattachées." },
  { icone: Landmark, titre: "Certification nationale", texte: "Le bureau national certifie le membre et lui délivre une carte vérifiable par QR code." },
]

/* ------------------------------------------------------------------ */
/* Carte de membre (illustration)                                      */
/* ------------------------------------------------------------------ */
function CarteMembreIllustration() {
  return (
    <Inclinable className="w-full max-w-[420px]">
      <div className="relative aspect-[1.586/1] overflow-hidden rounded-[22px] border border-white/20 bg-gradient-to-br from-[#166534] via-foret-900 to-[#052e16] p-6 shadow-[0_40px_80px_-20px_rgba(0,0,0,.6)]">
        <motion.div
          className="absolute inset-0 opacity-60"
          style={{ background: "linear-gradient(115deg, transparent 30%, rgba(250,204,21,.35) 45%, rgba(134,239,172,.25) 52%, transparent 65%)", backgroundSize: "250% 100%" }}
          animate={{ backgroundPosition: ["120% 0%", "-120% 0%"] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.5 }}
        />
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-or-300/20" />
        <div className="absolute -right-4 -top-4 h-28 w-28 rounded-full border border-or-300/20" />
        <div className="relative flex h-full flex-col justify-between" style={{ transform: "translateZ(40px)" }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-white p-1"><img src={logo} alt="" className="h-8 w-8 object-contain" /></div>
              <div className="leading-tight">
                <p className="font-serif text-sm font-bold text-white">FNSFTHS-BF</p>
                <p className="text-[9px] uppercase tracking-[0.2em] text-or-300">Carte de membre</p>
              </div>
            </div>
            <span className="flex items-center gap-1 rounded-full bg-foret-500/30 px-2 py-0.5 text-[10px] font-semibold text-foret-100 ring-1 ring-foret-300/30">
              <BadgeCheck size={12} /> Certifié
            </span>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-foret-300">Tradipraticien · Herboriste</p>
              <p className="mt-1 font-serif text-xl text-white">Membre certifié</p>
              <p className="mt-1 font-mono text-xs tracking-wider text-or-200">FNSFTHS-2026-00001</p>
            </div>
            <div className="grid h-14 w-14 place-items-center rounded-lg bg-white text-foret-950"><QrCode size={40} strokeWidth={1.5} /></div>
          </div>
        </div>
      </div>
    </Inclinable>
  )
}

/* ------------------------------------------------------------------ */
/* Scène 1 : ouverture                                                 */
/* ------------------------------------------------------------------ */
function Ouverture({ stats }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const yTexte = useTransform(scrollYProgress, [0, 1], [0, 140])
  const yCarte = useTransform(scrollYProgress, [0, 1], [0, -80])
  const opacite = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-foret-950 pt-10">
      {/* Aurores */}
      <motion.div
        className="absolute -left-40 top-10 -z-10 h-[38rem] w-[38rem] rounded-full bg-foret-600/40 blur-[120px]"
        animate={{ x: [0, 80, 0], y: [0, 40, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-32 -top-20 -z-10 h-[30rem] w-[30rem] rounded-full bg-or-500/25 blur-[120px]"
        animate={{ x: [0, -60, 0], y: [0, 60, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.035)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <Particules className="-z-10 opacity-70" />
      <Projecteur />
      <Botanique className="absolute -right-10 bottom-0 -z-10 h-[90%] opacity-30 md:right-[8%]" delai={0.4} />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-6 py-16 lg:grid-cols-[1.15fr_1fr]">
        <motion.div style={{ y: yTexte, opacity: opacite }}>
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="inline-flex items-center gap-2 rounded-full border border-or-300/25 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-or-200 backdrop-blur"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-or-300 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-or-300" />
            </span>
            Registre national officiel · Burkina Faso
          </motion.span>

          <h1 className="mt-7 font-serif text-[2.7rem] font-bold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-[5.2rem]">
            <MotsReveles texte="Le savoir des anciens," delai={0.15} />
            <br />
            <MotsReveles
              texte="enfin reconnu."
              delai={0.45}
              motClassName="bg-gradient-to-r from-or-200 via-or-400 to-or-200 bg-[length:200%_auto] bg-clip-text text-transparent animate-[brillance_6s_linear_infinite] italic"
            />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.9, ease: EASE }}
            className="mt-7 max-w-xl text-lg leading-relaxed text-foret-200/90"
          >
            La fédération certifie les tradipraticiens et herboristes du pays, pour une médecine traditionnelle
            sûre, tracée et digne de confiance.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.1, ease: EASE }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <Magnetique>
              <Link to="/annuaire" className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-or-400 px-7 py-4 text-base font-semibold text-foret-950 shadow-[0_10px_40px_-10px_rgba(250,204,21,.8)]">
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <Search size={18} /> Trouver un praticien certifié
              </Link>
            </Magnetique>
            <Magnetique>
              <Link to="/verifier" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-4 text-base font-semibold text-white backdrop-blur transition hover:border-or-300/60 hover:bg-white/5">
                <QrCode size={18} /> Vérifier une carte
              </Link>
            </Magnetique>
          </motion.div>

          {stats?.praticiens >= SEUIL_CHIFFRES && (
            <motion.dl
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1.4 }}
              className="mt-14 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/10 pt-6"
            >
              {[["Praticiens certifiés", stats.praticiens], ["Régions couvertes", stats.regions], ["Associations", stats.associations]].map(([l, v]) => (
                <div key={l}>
                  <dd className="font-serif text-4xl font-bold text-white"><Compteur valeur={v} /></dd>
                  <dt className="mt-1 text-xs uppercase tracking-wider text-foret-300">{l}</dt>
                </div>
              ))}
            </motion.dl>
          )}
        </motion.div>

        <motion.div style={{ y: yCarte }} className="relative mx-auto w-full max-w-[440px]">
          <motion.div
            initial={{ opacity: 0, scale: 0.6, rotate: -90 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1.6, delay: 0.3, ease: EASE }}
            className="absolute left-1/2 top-1/2 -z-10 h-[125%] w-[125%] -translate-x-1/2 -translate-y-1/2"
          >
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }} className="h-full w-full rounded-full border border-dashed border-or-300/25" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 60, rotateX: 40 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 1.4, delay: 0.6, ease: EASE }}
          >
            <motion.div animate={{ y: [0, -14, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
              <CarteMembreIllustration />
            </motion.div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 1.5, ease: EASE }}
            className="absolute -bottom-36 -left-10 hidden w-56 overflow-hidden rounded-2xl border border-white/10 bg-white/10 p-1.5 backdrop-blur-md sm:block"
          >
            <img src={heroImage} alt="Plantation d'un jeune plant médicinal" className="h-28 w-full rounded-xl object-cover" />
            <p className="px-2 py-2 text-xs text-foret-100">Reboisement des espèces médicinales</p>
          </motion.div>
        </motion.div>
      </div>

      <motion.a
        href="#manifeste"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-foret-300 md:flex"
      >
        Découvrir
        <motion.span animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity }}><ArrowDown size={16} /></motion.span>
      </motion.a>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Scène 3 : parcours, ligne qui se trace au défilement                */
/* ------------------------------------------------------------------ */
function Parcours() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.55"] })
  const largeur = useSpring(useTransform(scrollYProgress, [0, 1], ["0%", "100%"]), { stiffness: 60, damping: 20 })

  return (
    <section ref={ref} className="relative overflow-hidden bg-white py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="max-w-2xl">
          <Reveal><p className="surtitre">Certification</p></Reveal>
          <h2 className="titre-section mt-4 md:text-5xl"><MotsReveles texte="Trois niveaux de contrôle, une seule carte de confiance." /></h2>
        </div>

        <div className="relative mt-20">
          <div className="absolute left-0 right-0 top-7 hidden h-px bg-stone-200 md:block" />
          <motion.div style={{ width: largeur }} className="absolute left-0 top-7 hidden h-px bg-gradient-to-r from-foret-600 via-or-400 to-or-500 md:block" />
          <Cascade className="grid gap-10 md:grid-cols-3" pas={0.2}>
            {ETAPES.map(({ icone: Icone, titre, texte }, i) => (
              <Element key={titre} className="relative">
                <div className="relative z-10 grid h-14 w-14 place-items-center rounded-2xl bg-foret-950 text-or-300 shadow-xl shadow-foret-950/20">
                  <Icone size={22} />
                </div>
                <p className="mt-6 font-mono text-xs text-or-600">Étape 0{i + 1}</p>
                <h3 className="mt-1 font-serif text-2xl font-bold text-foret-950">{titre}</h3>
                <p className="mt-3 leading-relaxed text-stone-600">{texte}</p>
              </Element>
            ))}
          </Cascade>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function LandingPage() {
  const [stats, setStats] = useState(null)
  const navigate = useNavigate()
  const [numero, setNumero] = useState("")

  useEffect(() => {
    supabase.rpc("stats_publiques").then(({ data, error }) => {
      if (!error && data) setStats(data)
    })
  }, [])

  const verifier = (e) => {
    e.preventDefault()
    if (numero.trim()) navigate(`/verifier/${encodeURIComponent(numero.trim())}`)
  }

  return (
    <PublicLayout transparent description="Registre officiel des tradipraticiens et herboristes certifiés du Burkina Faso. Annuaire, vérification des cartes de membre et produits labellisés.">
      <Ouverture stats={stats} />

      {/* ===== Bandeau défilant ===== */}
      <div className="border-y border-or-300/20 bg-foret-900 py-5">
        <Defilant
          vitesse={45}
          elements={[...SPECIALITES, "Biodiversité", "Éthique", "Traçabilité"].map((s) => (
            <span key={s} className="flex items-center gap-10 whitespace-nowrap font-serif text-2xl italic text-foret-100/90 md:text-3xl">
              {s} <Sparkles size={18} className="text-or-300" />
            </span>
          ))}
        />
      </div>

      {/* ===== Scène 2 : manifeste ===== */}
      <section id="manifeste" className="relative overflow-hidden bg-foret-950 py-32 md:py-44">
        <Particules nombre={18} className="opacity-40" />
        <div className="relative mx-auto max-w-5xl px-6">
          <Reveal><p className="surtitre text-or-300">Notre engagement</p></Reveal>
          <TexteAuScroll
            className="mt-8 font-serif text-3xl leading-[1.25] text-white md:text-5xl md:leading-[1.2]"
            texte="Depuis 2020, nous rassemblons celles et ceux qui soignent par les plantes pour *structurer *la *profession, *garantir *la *sécurité des patients et *protéger la biodiversité de notre pays."
          />
        </div>
      </section>

      {/* ===== Piliers ===== */}
      <section className="relative mx-auto max-w-7xl px-6 py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <Reveal><p className="surtitre">Nos piliers</p></Reveal>
            <h2 className="titre-section mt-4 md:text-5xl"><MotsReveles texte="Allier la sagesse des anciens aux exigences d'aujourd'hui." /></h2>
          </div>
          <Reveal delai={0.2}><Link to="/a-propos" className="group inline-flex items-center gap-2 font-semibold text-foret-800">Notre histoire <ArrowRight size={16} className="transition group-hover:translate-x-1" /></Link></Reveal>
        </div>

        <Cascade className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILIERS.map(({ icone: Icone, titre, texte }, i) => (
            <Element key={titre} whileHover={{ y: -8 }} className="group relative overflow-hidden rounded-3xl border border-stone-200 bg-white p-7 shadow-doux">
              <div className="absolute inset-x-0 -bottom-24 h-48 rounded-full bg-or-300/0 blur-2xl transition duration-500 group-hover:bg-or-300/30" />
              <span className="absolute right-6 top-5 font-serif text-5xl font-bold text-stone-100 transition group-hover:text-or-100">0{i + 1}</span>
              <div className="relative grid h-12 w-12 place-items-center rounded-2xl bg-foret-50 text-foret-700 transition duration-500 group-hover:rotate-[-8deg] group-hover:bg-foret-900 group-hover:text-or-300">
                <Icone size={22} />
              </div>
              <h3 className="relative mt-8 font-serif text-2xl font-bold text-foret-950">{titre}</h3>
              <p className="relative mt-3 text-sm leading-relaxed text-stone-600">{texte}</p>
            </Element>
          ))}
        </Cascade>
      </section>

      {/* ===== Communauté : images révélées ===== */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-28 lg:grid-cols-2">
        <div className="grid grid-cols-5 gap-4">
          <ImageRevelee src={assembleeImage} alt="Assemblée de praticiens membres de la fédération" className="col-span-3 aspect-[4/5]" />
          <div className="col-span-2 flex flex-col gap-4 pt-16">
            <ImageRevelee src={cheminImage} alt="Allée boisée" className="aspect-square" />
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
              className="rounded-3xl bg-or-400 p-5 text-foret-950"
            >
              <p className="font-serif text-4xl font-bold">13</p>
              <p className="text-sm font-semibold">régions du Burkina Faso</p>
            </motion.div>
          </div>
        </div>
        <div>
          <Reveal><p className="surtitre">Une communauté</p></Reveal>
          <h2 className="titre-section mt-4 md:text-5xl"><MotsReveles texte="Un réseau national, des racines locales." /></h2>
          <Reveal delai={0.2}>
            <p className="mt-6 text-lg leading-relaxed text-stone-600">
              Associations locales, réseaux régionaux et bureau national travaillent ensemble pour accompagner chaque
              praticien : formation, encadrement, reconnaissance et défense du métier.
            </p>
          </Reveal>
          <Reveal delai={0.3}>
            <Link to="/annuaire" className="btn-primaire mt-8 px-6 py-3.5">Explorer l'annuaire <ArrowRight size={16} /></Link>
          </Reveal>
        </div>
      </section>

      {/* ===== Événement : foire de Nagréongo ===== */}
      <section className="px-6 pb-28">
        <Reveal>
          <Link to="/foire-nagreongo-2026" className="group relative mx-auto block max-w-7xl overflow-hidden rounded-[2.5rem] bg-foret-950">
            <video
              className="absolute inset-0 h-full w-full object-cover opacity-60 transition duration-700 group-hover:scale-105 group-hover:opacity-75"
              src="/foire/videos/ambiance.mp4"
              poster="/foire/videos/ambiance.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-foret-950 via-foret-950/70 to-transparent" />
            <div className="relative px-8 py-16 md:px-14 md:py-24">
              <span className="inline-flex items-center gap-2 rounded-full bg-or-400 px-3 py-1 text-xs font-bold uppercase tracking-wider text-foret-950">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-foret-950" /> Retour en images
              </span>
              <h2 className="mt-5 max-w-2xl font-serif text-4xl font-bold leading-tight text-white md:text-6xl">
                Foire des tradipraticiens et herboristes
              </h2>
              <p className="mt-4 text-lg text-or-200">Nagréongo · 7 – 12 décembre 2026</p>
              <span className="mt-8 inline-flex items-center gap-2 font-semibold text-white">
                Photos et vidéos de l'événement <ArrowRight size={18} className="transition group-hover:translate-x-2" />
              </span>
            </div>
          </Link>
        </Reveal>
      </section>

      <Parcours />

      {/* ===== Vérification + boutique ===== */}
      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-28 lg:grid-cols-5">
        <Reveal className="lg:col-span-3">
          <div className="relative h-full overflow-hidden rounded-[2rem] bg-foret-950 p-8 text-white md:p-12">
            <Particules nombre={14} className="opacity-50" />
            <Botanique className="absolute -bottom-10 -right-16 h-[120%] opacity-20" />
            <div className="relative">
              <QrCode size={30} className="text-or-300" />
              <h2 className="mt-6 font-serif text-3xl font-bold md:text-4xl">Un doute sur un praticien&nbsp;?</h2>
              <p className="mt-3 max-w-md text-foret-200">Saisissez le numéro de sa carte ou scannez le QR code : le registre national vous répond en une seconde.</p>
              <form onSubmit={verifier} className="mt-8 flex max-w-lg flex-col gap-2 rounded-2xl bg-white/5 p-1.5 ring-1 ring-white/10 backdrop-blur sm:flex-row">
                <input
                  value={numero}
                  onChange={(e) => setNumero(e.target.value)}
                  placeholder="FNSFTHS-2026-00012"
                  className="w-full rounded-xl bg-transparent px-4 py-3 font-mono text-sm text-white placeholder:text-foret-400 outline-none"
                  maxLength={40}
                  aria-label="Numéro de carte"
                />
                <button className="btn-or shrink-0 rounded-xl">Vérifier</button>
              </form>
            </div>
          </div>
        </Reveal>
        <Reveal delai={0.15} className="lg:col-span-2">
          <Link to="/boutique" className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[2rem] border border-or-200 bg-gradient-to-br from-or-50 to-or-100 p-8 md:p-10">
            <motion.div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-or-300/40 blur-2xl" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 6, repeat: Infinity }} />
            <div className="relative">
              <ShoppingBag size={30} className="text-or-700" />
              <h2 className="mt-6 font-serif text-3xl font-bold text-foret-950">Produits labellisés</h2>
              <p className="mt-3 text-stone-700">Tisanes, poudres, baumes : issus de membres certifiés et examinés par la fédération avant publication.</p>
            </div>
            <span className="relative mt-10 inline-flex items-center gap-2 font-semibold text-foret-900">
              Découvrir la boutique <ArrowRight size={18} className="transition group-hover:translate-x-2" />
            </span>
          </Link>
        </Reveal>
      </section>

      {/* ===== Appel final ===== */}
      <section className="px-6 pb-28">
        <Reveal>
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-foret-950 px-8 py-20 text-center md:py-28">
            <motion.div
              className="absolute inset-[-50%] bg-[conic-gradient(from_0deg,transparent,rgba(250,204,21,.35),transparent_30%)]"
              animate={{ rotate: 360 }}
              transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
            />
            <div className="absolute inset-[2px] rounded-[2.4rem] bg-foret-950" />
            <Particules nombre={20} className="opacity-60" />
            <div className="relative">
              <p className="surtitre text-or-300">Adhésion</p>
              <h2 className="mx-auto mt-5 max-w-3xl font-serif text-4xl font-bold leading-tight text-white md:text-6xl">
                <MotsReveles texte="Rejoignez la fédération." />
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-lg text-foret-200">
                Carte de membre, visibilité dans l'annuaire national, formations et accompagnement de votre réseau régional.
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                <Magnetique><Link to="/contact" className="inline-flex items-center gap-2 rounded-full bg-or-400 px-8 py-4 font-semibold text-foret-950">Demander mon adhésion <ArrowRight size={18} /></Link></Magnetique>
                <Magnetique><a href={FEDERATION.telephoneLien} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-8 py-4 font-semibold text-white hover:bg-white/5">{FEDERATION.telephone}</a></Magnetique>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </PublicLayout>
  )
}
