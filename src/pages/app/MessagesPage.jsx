import { useCallback, useEffect, useState } from "react"
import { Mail, Phone, Check, Archive } from "lucide-react"
import { supabase } from "../../services/supabase"
import { formatDate } from "../../lib/constants"
import { EnTetePage, Chargement, Vide, Badge } from "../../components/ui/kit"

export default function MessagesPage() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtre, setFiltre] = useState("nouveau")

  const charger = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from("messages_contact").select("*").order("created_at", { ascending: false })
    setMessages(data || [])
    setLoading(false)
  }, [])
  useEffect(() => { charger() }, [charger])

  const changer = async (m, statut) => {
    await supabase.from("messages_contact").update({ statut }).eq("id", m.id)
    charger()
  }

  const visibles = messages.filter((m) => !filtre || m.statut === filtre)

  return (
    <>
      <EnTetePage icone={Mail} titre="Messages reçus" sousTitre="Demandes envoyées depuis le formulaire de contact du site." />
      <div className="mb-5 flex gap-1 rounded-2xl bg-white p-1 ring-1 ring-stone-200">
        {[["nouveau", "Nouveaux"], ["traite", "Traités"], ["archive", "Archivés"], ["", "Tous"]].map(([k, l]) => (
          <button key={l} onClick={() => setFiltre(k)} className={`rounded-xl px-4 py-2 text-sm font-medium ${filtre === k ? "bg-foret-900 text-white" : "text-stone-600 hover:bg-stone-50"}`}>{l}</button>
        ))}
      </div>
      {loading ? <Chargement /> : visibles.length === 0 ? <div className="carte"><Vide titre="Aucun message" /></div> : (
        <div className="space-y-3">
          {visibles.map((m) => (
            <article key={m.id} className="carte p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2"><p className="font-semibold text-stone-900">{m.nom}</p>{m.sujet && <Badge ton="gold">{m.sujet}</Badge>}</div>
                  <div className="mt-1 flex flex-wrap gap-x-4 text-sm">
                    <a href={`mailto:${m.email}`} className="flex items-center gap-1.5 text-foret-700 hover:underline"><Mail size={13} /> {m.email}</a>
                    {m.telephone && <a href={`tel:${m.telephone}`} className="flex items-center gap-1.5 text-foret-700 hover:underline"><Phone size={13} /> {m.telephone}</a>}
                  </div>
                </div>
                <span className="text-xs text-stone-400">{formatDate(m.created_at)}</span>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-stone-700">{m.message}</p>
              <div className="mt-4 flex gap-2">
                {m.statut === "nouveau" && <button onClick={() => changer(m, "traite")} className="btn-primaire btn-sm"><Check size={14} /> Marquer traité</button>}
                {m.statut !== "archive" && <button onClick={() => changer(m, "archive")} className="btn-fantome btn-sm"><Archive size={14} /> Archiver</button>}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
