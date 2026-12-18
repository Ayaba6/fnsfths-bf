// Médias de la foire de Nagréongo (7 au 12 décembre 2026).
// Fichiers optimisés dans public/foire/ ; originaux dans videos/ (hors git).

export const PHOTOS = [
  { id: "foire-01", l: 900, h: 1600, cat: "stands", jour: 8 },
  { id: "foire-02", l: 900, h: 1600, cat: "stands", jour: 8 },
  { id: "foire-03", l: 900, h: 1600, cat: "stands", jour: 8 },
  { id: "foire-04", l: 1600, h: 1004, cat: "stands", jour: 9 },
  { id: "foire-05", l: 1376, h: 1600, cat: "stands", jour: 9 },
  { id: "foire-06", l: 900, h: 1600, cat: "stands", jour: 9 },
  { id: "foire-07", l: 1600, h: 900, cat: "officiels", jour: 12 },
  { id: "foire-08", l: 1600, h: 900, cat: "officiels", jour: 12 },
  { id: "foire-09", l: 1600, h: 900, cat: "officiels", jour: 12 },
  { id: "foire-10", l: 1600, h: 900, cat: "officiels", jour: 12 },
  { id: "foire-11", l: 1600, h: 900, cat: "officiels", jour: 12 },
  { id: "foire-12", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-13", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-14", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-15", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-16", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-17", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-18", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-19", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-20", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-21", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-22", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-23", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-24", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-25", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-26", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-27", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-28", l: 900, h: 1600, cat: "attestations", jour: 12 },
  { id: "foire-29", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-30", l: 900, h: 1600, cat: "attestations", jour: 12 },
  { id: "foire-31", l: 900, h: 1600, cat: "attestations", jour: 12 },
  { id: "foire-32", l: 900, h: 1600, cat: "attestations", jour: 12 },
  { id: "foire-33", l: 1600, h: 900, cat: "attestations", jour: 12 },
  { id: "foire-34", l: 900, h: 1600, cat: "attestations", jour: 12 },
  { id: "foire-35", l: 900, h: 1600, cat: "attestations", jour: 12 },
  { id: "foire-36", l: 900, h: 1600, cat: "attestations", jour: 12 },
]

export const CATEGORIES = [
  { cle: "", label: "Tout" },
  { cle: "stands", label: "Stands" },
  { cle: "officiels", label: "Tribune officielle" },
  { cle: "attestations", label: "Remise des attestations" },
]

export const VIDEOS = [
  { id: "debats", titre: "Échanges sous la tente", texte: "Prises de parole des praticiens lors des débats du 11 décembre.", jour: "11 déc." },
  { id: "stand-produits", titre: "Au cœur des stands", texte: "Présentation des préparations à base de plantes aux visiteurs.", jour: "11 déc." },
  { id: "stand-presentation", titre: "Un praticien présente son savoir", texte: "Explications sur les traitements proposés au stand.", jour: "11 déc." },
  { id: "attestations", titre: "Remise des attestations", texte: "Les participants reçoivent leur attestation de participation.", jour: "12 déc." },
]

export const photo = (id, mini = false) => `/foire/photos/${id}${mini ? "-mini" : ""}.webp`
export const video = (id) => `/foire/videos/${id}.mp4`
export const affiche = (id) => `/foire/videos/${id}.jpg`
