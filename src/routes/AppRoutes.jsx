import { lazy, Suspense, useEffect } from "react"
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom"
import ProtectedRoute from "./ProtectedRoute"
import { Chargement } from "../components/ui/kit"

// Pages publiques
import LandingPage from "../pages/public/LandingPage"
const PublicPage = lazy(() => import("../pages/public/PublicPage"))
const About = lazy(() => import("../pages/public/About"))
const Contact = lazy(() => import("../pages/public/Contact"))
const Boutique = lazy(() => import("../pages/public/Boutique"))
const Verifier = lazy(() => import("../pages/public/Verifier"))
const Foire = lazy(() => import("../pages/public/foire/Foire"))
const MentionsLegales = lazy(() => import("../pages/public/MentionsLegales"))
const NotFound = lazy(() => import("../pages/public/NotFound"))
const Login = lazy(() => import("../pages/auth/Login"))

// Application
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"))
const PraticiensPage = lazy(() => import("../pages/admin/PraticiensPage"))
const ReseauxPage = lazy(() => import("../pages/admin/ReseauxPage"))
const AssociationsPage = lazy(() => import("../pages/admin/AssociationsPage"))
const CotisationsPage = lazy(() => import("../pages/app/CotisationsPage"))
const ProduitsPage = lazy(() => import("../pages/app/ProduitsPage"))
const CommandesPage = lazy(() => import("../pages/app/CommandesPage"))
const MessagesPage = lazy(() => import("../pages/app/MessagesPage"))
const Parametres = lazy(() => import("../pages/app/Parametres"))
const AttestationManager = lazy(() => import("../pages/admin/AttestationManager"))
const LettreAdministrativeManager = lazy(() => import("../pages/admin/LettreAdministrativeManager"))
const CarteList = lazy(() => import("../pages/praticiens/CarteList"))
const CartePDF = lazy(() => import("../pages/praticiens/CartePDF"))
const ReseauDashboard = lazy(() => import("../pages/reseau/ReseauDashboard"))
const AssociationDashboard = lazy(() => import("../pages/association/AssociationDashboard"))

// Aperçu de l'application sans connexion : développement uniquement, retiré du build
const Apercu = import.meta.env.DEV ? lazy(() => import("../pages/dev/Apercu")) : null

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

const ADMIN = ["admin_federation"]
const RESEAU = ["reseau"]
const ASSO = ["association"]

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<Chargement />}>
        <Routes>
          {/* ===== Site vitrine ===== */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/annuaire" element={<PublicPage />} />
          <Route path="/boutique" element={<Boutique />} />
          <Route path="/verifier" element={<Verifier />} />
          <Route path="/verifier/:numero" element={<Verifier />} />
          <Route path="/foire-nagreongo-2026" element={<Foire />} />
          <Route path="/a-propos" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/mentions-legales" element={<MentionsLegales />} />
          <Route path="/login" element={<Login />} />

          {/* ===== Bureau national ===== */}
          <Route element={<ProtectedRoute allowedRoles={ADMIN} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/praticiens" element={<PraticiensPage />} />
            <Route path="/admin/reseaux" element={<ReseauxPage />} />
            <Route path="/admin/associations" element={<AssociationsPage />} />
            <Route path="/admin/cotisations" element={<CotisationsPage />} />
            <Route path="/admin/boutique" element={<ProduitsPage />} />
            <Route path="/admin/commandes" element={<CommandesPage />} />
            <Route path="/admin/messages" element={<MessagesPage />} />
            <Route path="/admin/praticiens/carte" element={<CarteList />} />
            <Route path="/admin/praticiens/carte/:id" element={<CartePDF />} />
            <Route path="/admin/attestations" element={<AttestationManager />} />
            <Route path="/admin/lettres" element={<LettreAdministrativeManager />} />
          </Route>

          {/* ===== Réseau régional ===== */}
          <Route element={<ProtectedRoute allowedRoles={RESEAU} />}>
            <Route path="/reseau" element={<ReseauDashboard />} />
            <Route path="/reseau/associations" element={<AssociationsPage />} />
            <Route path="/reseau/praticiens" element={<PraticiensPage />} />
            <Route path="/reseau/cotisations" element={<CotisationsPage />} />
            <Route path="/reseau/boutique" element={<ProduitsPage />} />
          </Route>

          {/* ===== Association locale ===== */}
          <Route element={<ProtectedRoute allowedRoles={ASSO} />}>
            <Route path="/association" element={<AssociationDashboard />} />
            <Route path="/association/praticiens" element={<PraticiensPage />} />
            <Route path="/association/cotisations" element={<CotisationsPage />} />
            <Route path="/association/boutique" element={<ProduitsPage />} />
          </Route>

          {/* ===== Commun ===== */}
          <Route element={<ProtectedRoute />}>
            <Route path="/parametres" element={<Parametres />} />
          </Route>

          {Apercu && <Route path="/__apercu/*" element={<Apercu />} />}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
