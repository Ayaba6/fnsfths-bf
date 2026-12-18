import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { supabase } from "../services/supabase"

// Exporté uniquement pour l'aperçu de développement (src/pages/dev/Apercu.jsx)
// eslint-disable-next-line react/only-export-components
export const AuthContext = createContext(null)

async function chargerProfil(user) {
  if (!user) return { role: null, organisationId: null, organisation: null }
  const { data: roleRow } = await supabase
    .from("user_roles")
    .select("role, organisation_id")
    .eq("user_id", user.id)
    .maybeSingle()

  const role = (roleRow?.role || "").toLowerCase().trim() || null
  let organisation = null

  if (roleRow?.organisation_id) {
    const { data } = await supabase.from("organisations").select("*").eq("id", roleRow.organisation_id).maybeSingle()
    organisation = data
  }
  if (!organisation && role && role !== "admin_federation") {
    const { data } = await supabase
      .from("organisations")
      .select("*")
      .eq("user_id", user.id)
      .neq("statut", "supprime")
      .limit(1)
      .maybeSingle()
    organisation = data
  }
  return { role, organisationId: organisation?.id || null, organisation }
}

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, role: null, organisationId: null, organisation: null, loading: true })

  const appliquerSession = useCallback(async (session) => {
    const user = session?.user || null
    const profil = await chargerProfil(user)
    setState({ user, ...profil, loading: false })
  }, [])

  useEffect(() => {
    let actif = true
    supabase.auth.getSession().then(({ data }) => {
      if (actif) appliquerSession(data?.session)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        // Hors du callback pour éviter un blocage du client Supabase
        setTimeout(() => appliquerSession(session), 0)
      }
    })
    return () => {
      actif = false
      listener.subscription.unsubscribe()
    }
  }, [appliquerSession])

  const value = useMemo(() => ({
    ...state,
    rafraichir: async () => {
      const { data } = await supabase.auth.getSession()
      await appliquerSession(data?.session)
    },
    deconnexion: async () => {
      await supabase.auth.signOut()
      setState({ user: null, role: null, organisationId: null, organisation: null, loading: false })
    },
  }), [state, appliquerSession])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react/only-export-components
export const useAuth = () => useContext(AuthContext)
