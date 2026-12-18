// Fonction serveur « gestion-comptes »
// Crée les comptes réseau / association avec la clé service_role,
// APRÈS avoir vérifié l'identité et le rôle de l'appelant.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const CORS = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") ?? "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}

const REGIONS = [
  "Boucle du Mouhoun", "Cascades", "Centre", "Centre-Est", "Centre-Nord",
  "Centre-Ouest", "Centre-Sud", "Est", "Hauts-Bassins", "Nord",
  "Plateau-Central", "Sahel", "Sud-Ouest",
]

class HttpError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } })

function texte(v: unknown, champ: string, { requis = false, max = 200 } = {}): string | null {
  if (v === undefined || v === null || v === "") {
    if (requis) throw new HttpError(400, `Champ requis : ${champ}`)
    return null
  }
  if (typeof v !== "string") throw new HttpError(400, `Champ invalide : ${champ}`)
  const t = v.trim()
  if (t.length > max) throw new HttpError(400, `Champ trop long : ${champ}`)
  if (requis && t.length === 0) throw new HttpError(400, `Champ requis : ${champ}`)
  return t || null
}

function verifierIdentifiants(email: unknown, password: unknown) {
  const e = texte(email, "email", { requis: true, max: 200 })!.toLowerCase()
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) throw new HttpError(400, "Adresse e-mail invalide")
  if (typeof password !== "string" || password.length < 10) {
    throw new HttpError(400, "Le mot de passe doit contenir au moins 10 caractères")
  }
  return { email: e, password }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS })
  if (req.method !== "POST") return json({ error: "Méthode non autorisée" }, 405)

  const url = Deno.env.get("SUPABASE_URL")!
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  try {
    // 1. Identité de l'appelant
    const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "")
    const { data: userData, error: userError } = await admin.auth.getUser(jwt)
    if (userError || !userData?.user) throw new HttpError(401, "Session invalide")
    const caller = userData.user

    const { data: roleRow } = await admin
      .from("user_roles").select("role, organisation_id").eq("user_id", caller.id).maybeSingle()
    const callerRole = (roleRow?.role ?? "").toLowerCase().trim()
    let callerOrg: string | null = roleRow?.organisation_id ?? null
    if (!callerOrg && callerRole !== "admin_federation") {
      const { data: org } = await admin.from("organisations")
        .select("id").eq("user_id", caller.id).neq("statut", "supprime").limit(1).maybeSingle()
      callerOrg = org?.id ?? null
    }

    const body = await req.json().catch(() => { throw new HttpError(400, "Requête invalide") })
    const action = body?.action

    // 2. Autorisations
    if (action === "create_reseau" || action === "reset_password") {
      if (callerRole !== "admin_federation") throw new HttpError(403, "Réservé à la fédération")
    } else if (action === "create_association") {
      if (!["admin_federation", "reseau"].includes(callerRole)) throw new HttpError(403, "Action non autorisée")
    } else {
      throw new HttpError(400, "Action inconnue")
    }

    // 3. Réinitialisation de mot de passe d'une structure
    if (action === "reset_password") {
      const orgId = texte(body.organisation_id, "organisation_id", { requis: true, max: 64 })
      if (typeof body.password !== "string" || body.password.length < 10) {
        throw new HttpError(400, "Le mot de passe doit contenir au moins 10 caractères")
      }
      const { data: org } = await admin.from("organisations").select("user_id").eq("id", orgId).maybeSingle()
      if (!org?.user_id) throw new HttpError(404, "Compte introuvable pour cette structure")
      const { error } = await admin.auth.admin.updateUserById(org.user_id, { password: body.password })
      if (error) throw new HttpError(400, error.message)
      return json({ success: true })
    }

    // 4. Création réseau / association
    const type = action === "create_reseau" ? "reseau" : "association"
    const { email, password } = verifierIdentifiants(body.email, body.password)
    const region = texte(body.region, "region", { requis: type === "reseau", max: 60 })
    if (region && !REGIONS.includes(region)) throw new HttpError(400, "Région inconnue")

    let parentId: string | null = null
    if (type === "association") {
      parentId = callerRole === "reseau" ? callerOrg : texte(body.parent_id, "parent_id", { requis: true, max: 64 })
      if (!parentId) throw new HttpError(400, "Réseau de rattachement introuvable")
      const { data: parent } = await admin.from("organisations")
        .select("id, type, statut").eq("id", parentId).maybeSingle()
      if (!parent || parent.type !== "reseau" || parent.statut === "supprime") {
        throw new HttpError(400, "Réseau de rattachement invalide")
      }
    }

    const champs = {
      nom: texte(body.nom, "nom", { requis: true, max: 150 }),
      responsable_nom: texte(body.responsable_nom, "responsable_nom", { max: 150 }),
      telephone: texte(body.telephone, "telephone", { max: 30 }),
      ville: texte(body.ville, "ville", { max: 80 }),
      description: texte(body.description, "description", { max: 1000 }),
      cnib_url: texte(body.cnib_path, "cnib_path", { max: 300 }),
      photo_url: texte(body.photo_path, "photo_path", { max: 300 }),
    }

    const { data: created, error: authError } = await admin.auth.admin.createUser({
      email, password, email_confirm: true,
      app_metadata: { role: type },
    })
    if (authError || !created?.user) throw new HttpError(400, authError?.message ?? "Création du compte impossible")
    const userId = created.user.id

    const { data: org, error: orgError } = await admin.from("organisations").insert([{
      ...champs,
      email,
      region,
      type,
      parent_id: parentId,
      user_id: userId,
      statut: "actif",
    }]).select("id, nom").single()

    if (orgError) {
      await admin.auth.admin.deleteUser(userId)
      throw new HttpError(400, orgError.message)
    }

    await admin.from("user_roles").delete().eq("user_id", userId)
    const { error: roleError } = await admin.from("user_roles")
      .insert([{ user_id: userId, role: type, organisation_id: org.id }])
    if (roleError) {
      await admin.from("organisations").delete().eq("id", org.id)
      await admin.auth.admin.deleteUser(userId)
      throw new HttpError(400, roleError.message)
    }

    return json({ success: true, organisation: org })
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500
    const message = err instanceof HttpError ? err.message : "Erreur interne"
    if (status === 500) console.error(err)
    return json({ error: message }, status)
  }
})
