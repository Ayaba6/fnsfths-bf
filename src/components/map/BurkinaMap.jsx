import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet"

// Chefs-lieux des 13 régions
const COORDS = {
  "Centre": [12.3714, -1.5197], "Hauts-Bassins": [11.1771, -4.2979], "Nord": [13.5828, -2.4216],
  "Est": [12.0656, 0.3572], "Sahel": [14.0333, -0.0333], "Centre-Ouest": [12.25, -2.3667],
  "Centre-Est": [11.7833, -0.3667], "Centre-Nord": [13.0918, -1.0841], "Centre-Sud": [11.6667, -1.0667],
  "Boucle du Mouhoun": [12.4667, -3.4833], "Cascades": [10.6333, -4.7667], "Sud-Ouest": [10.3333, -3.1833],
  "Plateau-Central": [12.5833, -1.3],
}

/** Carte des praticiens par région : cercles proportionnels (une seule teinte). */
export default function BurkinaMap({ parRegion = {} }) {
  const max = Math.max(1, ...Object.values(parRegion))
  return (
    <MapContainer center={[12.3, -1.6]} zoom={6} scrollWheelZoom={false} className="z-0 h-[340px] w-full rounded-xl">
      <TileLayer attribution="© OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {Object.entries(COORDS).map(([region, pos]) => {
        const n = parRegion[region] || 0
        return (
          <CircleMarker
            key={region}
            center={pos}
            radius={n ? 8 + (n / max) * 18 : 5}
            pathOptions={{ color: "#ffffff", weight: 2, fillColor: n ? "#276d4b" : "#a8a29e", fillOpacity: n ? 0.85 : 0.5 }}
          >
            <Tooltip direction="top">{region} : {n} praticien{n > 1 ? "s" : ""}</Tooltip>
          </CircleMarker>
        )
      })}
    </MapContainer>
  )
}
