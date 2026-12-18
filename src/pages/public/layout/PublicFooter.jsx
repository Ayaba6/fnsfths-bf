import { Link } from "react-router-dom"
import { Phone, Mail, MapPin } from "lucide-react"
import logo from "../../../assets/logo-trans.png"
import { FEDERATION } from "../../../lib/constants"

export default function PublicFooter() {
  return (
    <footer className="bg-foret-950 text-foret-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white p-1.5"><img src={logo} alt="" className="h-12 w-12 object-contain" /></div>
            <div>
              <p className="font-serif text-xl font-bold text-white">FNSFTHS-BF</p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-or-300">Depuis {FEDERATION.creation}</p>
            </div>
          </div>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-foret-300">
            {FEDERATION.nom}. Structurer, encadrer et valoriser la médecine traditionnelle au service de la santé des populations.
          </p>
        </div>

        <div className="md:col-span-3">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-or-300">La fédération</p>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/annuaire" className="hover:text-white">Annuaire officiel</Link></li>
            <li><Link to="/boutique" className="hover:text-white">Produits labellisés</Link></li>
            <li><Link to="/verifier" className="hover:text-white">Vérifier une carte de membre</Link></li>
            <li><Link to="/foire-nagreongo-2026" className="hover:text-white">Foire de Nagréongo 2026</Link></li>
            <li><Link to="/a-propos" className="hover:text-white">À propos</Link></li>
            <li><Link to="/contact" className="hover:text-white">Adhérer / Nous contacter</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-or-300">Siège</p>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-3"><MapPin size={16} className="mt-0.5 text-or-300" /> {FEDERATION.siege}</li>
            <li><a href={FEDERATION.telephoneLien} className="flex items-center gap-3 hover:text-white"><Phone size={16} className="text-or-300" /> {FEDERATION.telephone}</a></li>
            <li><a href={`mailto:${FEDERATION.email}`} className="flex items-center gap-3 hover:text-white"><Mail size={16} className="text-or-300" /> {FEDERATION.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-5 text-xs text-foret-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} FNSFTHS-BF. Tous droits réservés.</p>
          <div className="flex gap-5">
            <Link to="/mentions-legales" className="hover:text-white">Mentions légales & données personnelles</Link>
            <Link to="/login" className="hover:text-white">Espace membre</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
