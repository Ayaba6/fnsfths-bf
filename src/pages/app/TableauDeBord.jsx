import { lazy, Suspense, useEffect, useMemo, useState } from "react"
import { motion } from "motion/react"
import { Link } from "react-router-dom"
import {
  Users, BadgeCheck, Hourglass, Wallet, PackageCheck, Mail, ArrowRight, Plus, ShoppingBag, Sparkles, TrendingUp,
} from "lucide-react"
import { supabase } from "../../services/supabase"
import { useAuth } from "../../context/AuthContext"
import { ROLES, STATUTS_PRATICIEN, formatFCFA, formatNombre, formatDate } from "../../lib/constants"
import { CarteStat, Chargement, StatutBadge, Avatar, Modale } from "../../components/ui/kit"
import { BarresVerticales, BarresHorizontales } from "../../components/ui/Graphiques"
import PraticienForm from "../../components/modal/PraticienForm"
import PaiementForm from "../../components/modal/PaiementForm"

const BurkinaMap = lazy(() => import("../../components/map/BurkinaMap"))

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]

function douzeDerniersMois(paiements) {
  const maintenant = new Date()
  const mois = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(maintenant.getFullYear(), maintenant.getMonth() - 11 + i, 1)
    return { cle: `${d.getFullYear()}-${d.getMonth()}`, label: `${MOIS[d.getMonth()]} ${d.getFullYear()}`, court: MOIS[d.getMonth()], valeur: 0 }
  })
  const index = Object.fromEntries(mois.map((m, i) => [m.cle, i]))
  paiements.forEach((p) => {
    const d = new Date(p.created_at)
    const i = index[`${d.getFullYear()}-${d.getMonth()}`]
    if (i !== undefined) mois[i].valeur += p.montant
  })
  return mois
}

export default function TableauDeBord() {
  const { role, organisation } = useAuth()
  const admin = role === "admin_federation"
  const [donnees, setDonnees] = useState(null)
  const [modale, setModale] = useState(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const requetes = [
      supabase.from("praticiens").select("id, nom, prenom, photo, statut, region, numero_adherent, created_at").neq("statut", "supprime").order("created_at", { ascending: false }),
      supabase.from("paiements").select("montant, created_at").eq("statut", "paye"),
    ]
    if (admin) {
      requetes.push(
        supabase.from("commandes").select("id", { count: "exact", head: true }).eq("statut", "nouvelle"),
        supabase.from("messages_contact").select("id", { count: "exact", head: true }).eq("statut", "nouveau"),
        supabase.from("produits").select("id", { count: "exact", head: true }).eq("statut", "soumis"),
      )
    }
    Promise.all(requetes).then(([prat, pai, cmd, msg, prod]) => {
      setDonnees({
        praticiens: prat.data || [],
        paiements: pai.data || [],
        commandes: cmd?.count || 0,
        messages: msg?.count || 0,
        produitsSoumis: prod?.count || 0,
      })
    })
  }, [admin, version])

  const calc = useMemo(() => {
    if (!donnees) return null
    const { praticiens, paiements } = donnees
    const annee = new Date().getFullYear()
    const parStatut = praticiens.reduce((a, p) => ({ ...a, [p.statut]: (a[p.statut] || 0) + 1 }), {})
    const parRegion = praticiens.reduce((a, p) => (p.region ? { ...a, [p.region]: (a[p.region] || 0) + 1 } : a), {})
    return {
      parStatut,
      parRegion,
      regions: Object.entries(parRegion).map(([label, valeur]) => ({ label, valeur })).sort((a, b) => b.valeur - a.valeur),
      statuts: Object.entries(parStatut).map(([s, valeur]) => ({ label: STATUTS_PRATICIEN[s]?.label || s, valeur })).sort((a, b) => b.valeur - a.valeur),
      encaisseAnnee: paiements.filter((p) => new Date(p.created_at).getFullYear() === annee).reduce((s, p) => s + p.montant, 0),
      encaisseTotal: paiements.reduce((s, p) => s + p.montant, 0),
      mois: douzeDerniersMois(paiements),
      aTraiter: admin ? parStatut.transmis_federation || 0 : role === "reseau" ? parStatut.transmis_federation || 0 : parStatut.en_attente || 0,
    }
  }, [donnees, admin, role])

  if (!calc) return <Chargement />

  const base = ROLES[role]?.base || "/admin"
  const salutation = new Date().getHours() < 13 ? "Bonjour" : "Bonsoir"

  return (
    <>
      {/* Bandeau d'accueil */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative mb-6 overflow-hidden rounded-3xl bg-foret-950 px-6 py-7 text-white shadow-xl shadow-foret-950/20 md:px-9 md:py-9"
      >
        <motion.div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-or-400/25 blur-3xl" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-foret-500/30 blur-3xl" animate={{ x: [0, 40, 0] }} transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }} />
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,.07)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:linear-gradient(to_left,black,transparent_70%)]" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-or-300">
              <Sparkles size={14} /> {ROLES[role]?.label}
            </p>
            <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight md:text-4xl">
              {salutation}{organisation?.responsable_nom ? `, ${organisation.responsable_nom.split(" ")[0]}` : ""}
            </h1>
            <p className="mt-2 max-w-lg text-sm text-foret-200">
              {calc.aTraiter > 0
                ? <>Vous avez <b className="text-or-300">{calc.aTraiter} dossier{calc.aTraiter > 1 ? "s" : ""}</b> {admin ? "à certifier" : role === "reseau" ? "en attente à la fédération" : "à transmettre"}.</>
                : admin ? "Vue d'ensemble de la fédération : tout est à jour." : `${organisation?.nom || ""} : tout est à jour.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setModale("paiement")} className="btn border border-white/15 bg-white/10 text-white backdrop-blur hover:bg-white/15"><Wallet size={16} /> Encaisser</button>
            <button onClick={() => setModale("praticien")} className="btn-or"><Plus size={16} /> Nouveau praticien</button>
          </div>
        </div>
      </motion.section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CarteStat indice={0} label="Praticiens" valeur={donnees.praticiens.length} format={formatNombre} icone={Users} aide={`${formatNombre(calc.parStatut.certifie || 0)} certifiés`} />
        <CarteStat
          indice={1}
          label={admin || role === "reseau" ? "À certifier" : "À transmettre"}
          valeur={calc.aTraiter}
          format={formatNombre}
          icone={Hourglass}
          accent="amber"
          aide={<Link to={`${base}/praticiens`} className="font-semibold text-foret-700 hover:underline">Voir les dossiers →</Link>}
        />
        <CarteStat indice={2} label={`Encaissé en ${new Date().getFullYear()}`} valeur={calc.encaisseAnnee} format={formatFCFA} icone={Wallet} accent="or" aide={`${formatFCFA(calc.encaisseTotal)} depuis le début`} />
        {admin ? (
          <CarteStat
            indice={3}
            label="Boutique"
            valeur={`${formatNombre(donnees.commandes)} commande${donnees.commandes > 1 ? "s" : ""}`}
            icone={PackageCheck}
            accent="sky"
            aide={`${donnees.produitsSoumis} produit(s) à valider · ${donnees.messages} message(s)`}
          />
        ) : (
          <CarteStat indice={3} label="Certifiés" valeur={calc.parStatut.certifie || 0} format={formatNombre} icone={BadgeCheck} accent="sky" aide="Visibles dans l'annuaire public" />
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="carte p-6 lg:col-span-3">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 font-semibold text-stone-900"><TrendingUp size={16} className="text-foret-600" /> Encaissements</h2>
              <p className="text-xs text-stone-500">12 derniers mois, en FCFA</p>
            </div>
            <Link to={`${base}/cotisations`} className="text-sm font-semibold text-foret-700 hover:underline">Détail</Link>
          </div>
          <BarresVerticales donnees={calc.mois} format={formatFCFA} libelle="Encaissements des 12 derniers mois" />
        </section>
        <section className="carte p-6 lg:col-span-2">
          <h2 className="font-semibold text-stone-900">{admin ? "Praticiens par région" : "Dossiers par statut"}</h2>
          <p className="mb-5 text-xs text-stone-500">Nombre de dossiers actifs</p>
          <BarresHorizontales donnees={(admin ? calc.regions : calc.statuts).slice(0, 8)} format={formatNombre} />
        </section>
      </div>

      {admin && (
        <section className="carte mt-6 p-6">
          <h2 className="mb-4 font-semibold text-stone-900">Couverture territoriale</h2>
          <Suspense fallback={<Chargement />}><BurkinaMap parRegion={calc.parRegion} /></Suspense>
        </section>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="carte overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
            <h2 className="font-semibold text-stone-900">Derniers dossiers</h2>
            <Link to={`${base}/praticiens`} className="flex items-center gap-1 text-sm font-semibold text-foret-700 hover:underline">Tout voir <ArrowRight size={14} /></Link>
          </div>
          <ul className="divide-y divide-stone-100">
            {donnees.praticiens.slice(0, 6).map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-6 py-3 transition hover:bg-stone-50/70">
                <Avatar photo={p.photo} nom={p.nom} prenom={p.prenom} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-stone-900">{p.nom} {p.prenom}</p>
                  <p className="text-xs text-stone-500">{p.region || "—"} · {formatDate(p.created_at)}</p>
                </div>
                <StatutBadge statut={p.statut} table={STATUTS_PRATICIEN} />
              </li>
            ))}
            {donnees.praticiens.length === 0 && <li className="px-6 py-10 text-center text-sm text-stone-500">Aucun dossier pour l'instant.</li>}
          </ul>
        </section>

        <section className="space-y-3">
          {[
            admin && { to: "/admin/messages", icone: Mail, titre: "Messages du site", texte: `${donnees.messages} non traité(s)` },
            admin && { to: "/admin/commandes", icone: PackageCheck, titre: "Commandes boutique", texte: `${donnees.commandes} nouvelle(s)` },
            { to: `${base}/boutique`, icone: ShoppingBag, titre: "Produits labellisés", texte: admin ? `${donnees.produitsSoumis} à valider` : "Proposer un produit à la boutique" },
            { to: `${base}/cotisations`, icone: Wallet, titre: "Cotisations", texte: "Encaissements et reçus" },
          ].filter(Boolean).map(({ to, icone: Icone, titre, texte }) => (
            <Link key={to} to={to} className="carte group flex items-center gap-4 p-4 transition duration-300 hover:-translate-y-0.5 hover:border-or-200 hover:shadow-eleve">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-foret-800 to-foret-950 text-or-300 transition group-hover:rotate-[-6deg] group-hover:scale-105"><Icone size={18} /></div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-stone-900">{titre}</p>
                <p className="truncate text-xs text-stone-500">{texte}</p>
              </div>
              <ArrowRight size={16} className="text-stone-400 transition group-hover:translate-x-1 group-hover:text-foret-700" />
            </Link>
          ))}
        </section>
      </div>

      <Modale ouvert={modale === "praticien"} onFermer={() => setModale(null)} titre="Nouveau dossier praticien" large>
        <PraticienForm onSuccess={() => { setModale(null); setVersion((v) => v + 1) }} />
      </Modale>
      <Modale ouvert={modale === "paiement"} onFermer={() => { setModale(null); setVersion((v) => v + 1) }} titre="Encaisser un paiement">
        <PaiementForm />
      </Modale>
    </>
  )
}
