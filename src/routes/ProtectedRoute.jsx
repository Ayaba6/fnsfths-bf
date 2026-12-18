import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { ROLES } from "../lib/constants"
import Layout from "../components/layout/Layout"
import { Chargement } from "../components/ui/kit"

/**
 * Garde d'accès côté interface. La vraie protection est en base (RLS) :
 * ce composant sert uniquement à orienter l'utilisateur.
 */
export default function ProtectedRoute({ allowedRoles = [] }) {
  const { user, role, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div className="min-h-screen bg-stone-50"><Chargement /></div>
  if (!user) return <Navigate to="/login" replace state={{ depuis: location.pathname }} />
  if (!role) return <Navigate to="/login" replace state={{ erreur: "Aucun rôle n'est attribué à ce compte." }} />
  if (allowedRoles.length && !allowedRoles.includes(role)) {
    return <Navigate to={ROLES[role]?.base || "/"} replace />
  }
  return (
    <Layout>
      <Outlet />
    </Layout>
  )
}
