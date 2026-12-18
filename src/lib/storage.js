import { supabase } from "../services/supabase"

const TYPES_IMAGE = ["image/jpeg", "image/png", "image/webp"]
const TYPES_DOC = [...TYPES_IMAGE, "application/pdf"]
const TAILLE_MAX = 3 * 1024 * 1024 // 3 Mo

export function verifierFichier(file, { pdf = false } = {}) {
  if (!file) return null
  const types = pdf ? TYPES_DOC : TYPES_IMAGE
  if (!types.includes(file.type)) {
    return pdf ? "Formats acceptés : JPG, PNG, WEBP ou PDF." : "Formats acceptés : JPG, PNG ou WEBP."
  }
  if (file.size > TAILLE_MAX) return "Fichier trop lourd (3 Mo maximum)."
  return null
}

const extension = (file) => {
  const map = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" }
  return map[file.type] || "bin"
}

/** Envoie un fichier et renvoie son chemin dans le bucket (jamais une URL publique). */
export async function envoyerFichier(bucket, dossier, file, options) {
  if (!file) return null
  const erreur = verifierFichier(file, options)
  if (erreur) throw new Error(erreur)
  const chemin = `${dossier}/${crypto.randomUUID()}.${extension(file)}`
  const { error } = await supabase.storage.from(bucket).upload(chemin, file, {
    contentType: file.type,
    upsert: false,
  })
  if (error) throw error
  return chemin
}

/**
 * Les anciennes fiches stockent une URL publique complète, les nouvelles un chemin.
 * On retrouve dans les deux cas { bucket, chemin }.
 */
export function analyserReference(valeur, bucketParDefaut) {
  if (!valeur) return null
  const m = String(valeur).match(/\/storage\/v1\/object\/(?:public|sign|authenticated)\/([^/]+)\/([^?]+)/)
  if (m) return { bucket: m[1], chemin: decodeURIComponent(m[2]) }
  return { bucket: bucketParDefaut, chemin: String(valeur) }
}

const cache = new Map()

/** URL signée temporaire (1 h) pour un document privé. */
export async function urlSignee(valeur, bucketParDefaut = "documents-praticiens") {
  const ref = analyserReference(valeur, bucketParDefaut)
  if (!ref) return null
  const cle = `${ref.bucket}/${ref.chemin}`
  const enCache = cache.get(cle)
  if (enCache && enCache.expire > Date.now()) return enCache.url
  const { data, error } = await supabase.storage.from(ref.bucket).createSignedUrl(ref.chemin, 3600)
  if (error) return null
  cache.set(cle, { url: data.signedUrl, expire: Date.now() + 55 * 60 * 1000 })
  return data.signedUrl
}

export function urlBoutique(chemin) {
  if (!chemin) return null
  return supabase.storage.from("boutique").getPublicUrl(chemin).data.publicUrl
}
