import { Link } from "react-router-dom"
import { Sprout, FlaskConical, HeartHandshake, ShieldCheck, Target, Telescope, MapPin, Quote } from "lucide-react"
import PublicLayout, { Bandeau } from "./layout/PublicLayout"
import aboutHeroImage from "../../assets/about-hero.jpg"
import presidentImage from "../../assets/president.jpeg"
import { FEDERATION } from "../../lib/constants"

const AXES = [
  { icone: Sprout, titre: "Biodiversité médicinale", texte: "Sauvegarder les espèces végétales locales et encourager leur culture durable." },
  { icone: FlaskConical, titre: "Modernisation", texte: "Passer d'une pratique empirique à une approche rigoureuse : dosage, hygiène, conservation." },
  { icone: HeartHandshake, titre: "Collaboration", texte: "Travailler en complémentarité avec les acteurs de la santé publique." },
  { icone: ShieldCheck, titre: "Encadrement", texte: "Défendre et professionnaliser le métier, sanctionner les dérives." },
]

export default function About() {
  return (
    <PublicLayout titre="À propos" description={`Histoire, mission et gouvernance de la ${FEDERATION.sigle}.`}>
      <Bandeau
        surtitre={`Depuis ${FEDERATION.creation}`}
        titre="Structurer, sécuriser et valoriser la pharmacopée traditionnelle"
        texte={`Créée en ${FEDERATION.creation}, la ${FEDERATION.sigle} rassemble les tradipraticiens et herboristes du Burkina Faso au sein d'un réseau national organisé en réseaux régionaux et associations locales.`}
        image={aboutHeroImage}
      />

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid items-center gap-12 md:grid-cols-[320px_1fr]">
          <div className="mx-auto text-center">
            <div className="relative mx-auto h-64 w-64 overflow-hidden rounded-[2rem] shadow-eleve ring-8 ring-white">
              <img src={presidentImage} alt="M. ZOUNGRANA Moussa, Président de la FNSFTHS-BF" className="h-full w-full object-cover" />
            </div>
            <p className="mt-6 font-serif text-2xl font-bold text-foret-950">M. ZOUNGRANA Moussa</p>
            <p className="text-sm font-semibold uppercase tracking-wider text-or-600">Président de la FNSFTHS-BF</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-stone-500"><MapPin size={13} /> {FEDERATION.siege}</p>
          </div>
          <div>
            <p className="surtitre">Le mot du Président</p>
            <Quote size={36} className="mt-4 text-or-300" />
            <blockquote className="mt-2 font-serif text-2xl leading-snug text-foret-950 md:text-3xl">
              Bâtir des ponts solides entre nos savoirs ancestraux et les exigences de la science moderne,
              pour la santé de tous les Burkinabè.
            </blockquote>
            <div className="mt-6 space-y-4 leading-relaxed text-stone-600">
              <p>
                La pharmacopée traditionnelle est un pan inestimable de notre patrimoine culturel et sanitaire.
                Trop longtemps laissée à l'empirisme, elle mérite d'être encadrée, modernisée et valorisée à sa juste valeur.
              </p>
              <p>
                Notre combat quotidien : fédérer les acteurs, lutter contre les dérives, garantir la sécurité et la qualité
                des soins par la formation et la standardisation des pratiques.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="surtitre">Nos axes</p>
          <h2 className="titre-section mt-3">Quatre priorités d'action</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {AXES.map(({ icone: Icone, titre, texte }) => (
              <div key={titre} className="flex gap-5 rounded-2xl border border-stone-200 p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-foret-900 text-or-300"><Icone size={22} /></div>
                <div>
                  <h3 className="font-serif text-xl font-bold text-foret-950">{titre}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{texte}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-5 px-6 py-20 md:grid-cols-2">
        <div className="rounded-3xl bg-foret-900 p-8 text-white">
          <Target size={26} className="text-or-300" />
          <h3 className="mt-4 font-serif text-2xl font-bold">Mission</h3>
          <p className="mt-2 text-foret-200">Fédérer les praticiens pour un accès à des soins traditionnels de qualité, sûrs et standardisés.</p>
        </div>
        <div className="rounded-3xl border border-or-200 bg-or-50 p-8">
          <Telescope size={26} className="text-or-700" />
          <h3 className="mt-4 font-serif text-2xl font-bold text-foret-950">Ambition</h3>
          <p className="mt-2 text-stone-700">Devenir un pilier institutionnel reconnu de la santé publique au Burkina Faso et en Afrique de l'Ouest.</p>
        </div>
        <div className="md:col-span-2 text-center">
          <Link to="/contact" className="btn-primaire px-6 py-3">Rejoindre la fédération</Link>
        </div>
      </section>
    </PublicLayout>
  )
}
