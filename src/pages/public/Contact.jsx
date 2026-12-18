import { useState } from "react"
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from "lucide-react"
import PublicLayout, { Bandeau } from "./layout/PublicLayout"
import contactHeroImage from "../../assets/contact-hero.jpg"
import { supabase } from "../../services/supabase"
import { FEDERATION } from "../../lib/constants"
import { Champ, Alerte, Spinner } from "../../components/ui/kit"

const VIDE = { nom: "", email: "", telephone: "", sujet: "Adhésion", message: "", site: "" }
const SUJETS = ["Adhésion", "Vérification d'un praticien", "Partenariat", "Boutique / commande", "Autre"]

export default function Contact() {
  const [form, setForm] = useState(VIDE)
  const [loading, setLoading] = useState(false)
  const [succes, setSucces] = useState(false)
  const [erreur, setErreur] = useState("")
  const maj = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const envoyer = async (e) => {
    e.preventDefault()
    setErreur("")
    if (form.site) return setSucces(true) // champ piège : robot ignoré silencieusement
    if (form.message.trim().length < 10) return setErreur("Votre message est trop court.")
    setLoading(true)
    const { error } = await supabase.from("messages_contact").insert([{
      nom: form.nom.trim(),
      email: form.email.trim(),
      telephone: form.telephone.trim() || null,
      sujet: form.sujet,
      message: form.message.trim(),
    }])
    setLoading(false)
    if (error) return setErreur(`L'envoi a échoué. Vous pouvez nous écrire directement à ${FEDERATION.email}.`)
    setSucces(true)
    setForm(VIDE)
  }

  return (
    <PublicLayout titre="Contact" description="Contactez la FNSFTHS-BF : adhésion, partenariat, vérification d'un praticien.">
      <Bandeau surtitre="Nous écrire" titre="Contactez la fédération" texte="Adhésion, partenariat, signalement ou simple question : le secrétariat vous répond sous quelques jours ouvrés." image={contactHeroImage} />

      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-16 lg:grid-cols-[1fr_360px]">
        <div className="carte p-6 md:p-8">
          {succes ? (
            <div className="py-12 text-center">
              <CheckCircle2 size={48} className="mx-auto text-foret-600" />
              <h2 className="mt-4 font-serif text-2xl font-bold text-foret-950">Message bien reçu</h2>
              <p className="mt-2 text-stone-600">Le secrétariat vous recontactera rapidement.</p>
              <button onClick={() => setSucces(false)} className="btn-secondaire mt-6">Envoyer un autre message</button>
            </div>
          ) : (
            <form onSubmit={envoyer} className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-foret-950">Envoyer un message</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Champ label="Nom complet"><input required name="nom" minLength={2} maxLength={120} value={form.nom} onChange={maj} className="champ" autoComplete="name" /></Champ>
                <Champ label="Adresse e-mail"><input required type="email" name="email" maxLength={200} value={form.email} onChange={maj} className="champ" autoComplete="email" /></Champ>
                <Champ label="Téléphone (facultatif)"><input type="tel" name="telephone" maxLength={30} value={form.telephone} onChange={maj} className="champ" autoComplete="tel" /></Champ>
                <Champ label="Sujet">
                  <select name="sujet" value={form.sujet} onChange={maj} className="champ">{SUJETS.map((s) => <option key={s}>{s}</option>)}</select>
                </Champ>
              </div>
              <Champ label="Message"><textarea required name="message" rows={6} minLength={10} maxLength={5000} value={form.message} onChange={maj} className="champ resize-none" /></Champ>
              <input name="site" tabIndex={-1} autoComplete="off" value={form.site} onChange={maj} className="hidden" aria-hidden="true" />
              <p className="text-xs text-stone-500">Vos données servent uniquement à traiter votre demande. Voir nos <a href="/mentions-legales" className="underline">mentions légales</a>.</p>
              <Alerte>{erreur}</Alerte>
              <button disabled={loading} className="btn-primaire w-full py-3 sm:w-auto">
                {loading ? <Spinner /> : <><Send size={16} /> Envoyer</>}
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-3xl bg-foret-950 p-6 text-white">
            <h2 className="font-serif text-xl font-bold">Secrétariat national</h2>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex gap-3"><MapPin size={18} className="shrink-0 text-or-300" /> {FEDERATION.siege}</li>
              <li><a href={FEDERATION.telephoneLien} className="flex gap-3 hover:text-or-200"><Phone size={18} className="shrink-0 text-or-300" /> {FEDERATION.telephone}</a></li>
              <li><a href={`mailto:${FEDERATION.email}`} className="flex gap-3 break-all hover:text-or-200"><Mail size={18} className="shrink-0 text-or-300" /> {FEDERATION.email}</a></li>
              <li className="flex gap-3"><Clock size={18} className="shrink-0 text-or-300" /> Lundi – vendredi, 8 h – 17 h</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-or-200 bg-or-50 p-6 text-sm text-stone-700">
            <p className="font-semibold text-foret-950">Pour adhérer</p>
            <p className="mt-2">Rapprochez-vous de l'association de votre localité, ou écrivez-nous : nous vous orienterons vers votre réseau régional.</p>
          </div>
        </aside>
      </section>
    </PublicLayout>
  )
}
