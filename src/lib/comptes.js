import { supabase } from "../services/supabase"

/** Appel de la fonction serveur sécurisée « gestion-comptes ». */
export async function gestionComptes(action, payload) {
  const { data, error } = await supabase.functions.invoke("gestion-comptes", {
    body: { action, ...payload },
  })
  if (error) {
    let message = error.message
    try {
      const corps = await error.context?.json?.()
      if (corps?.error) message = corps.error
    } catch {
      /* réponse non JSON */
    }
    throw new Error(message)
  }
  if (data?.error) throw new Error(data.error)
  return data
}

/** Mot de passe provisoire robuste (12 caractères, sans caractères ambigus). */
export function genererMotDePasse() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#%"
  const valeurs = crypto.getRandomValues(new Uint32Array(12))
  return Array.from(valeurs, (v) => alphabet[v % alphabet.length]).join("")
}
