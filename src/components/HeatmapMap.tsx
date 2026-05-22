"use client";

import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export interface HeatPoint {
  lat: number;
  lng: number;
  weight: number;
  label: string;
  entregues: number;
  insucessos: number;
}

function getColor(weight: number): string {
  if (weight >= 80) return "#dc2626";
  if (weight >= 60) return "#ea580c";
  if (weight >= 40) return "#ca8a04";
  if (weight >= 20) return "#16a34a";
  return "#2563eb";
}

export default function HeatmapMap({ points }: { points: HeatPoint[] }) {
  return (
    <MapContainer
      center={[-23.5505, -46.6333]}
      zoom={12}
      style={{ height: "100%", width: "100%", borderRadius: "0.75rem" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {points.map((p, i) => (
        <CircleMarker
          key={i}
          center={[p.lat, p.lng]}
          radius={Math.max(10, p.weight * 0.5)}
          fillColor={getColor(p.weight)}
          fillOpacity={0.55}
          color={getColor(p.weight)}
          weight={1}
          opacity={0.8}
        >
          <Popup>
            <div className="text-sm min-w-[120px]">
              <p className="font-bold text-gray-900 text-xs">{p.label}</p>
              <p className="text-xs text-green-600 mt-1">✓ {p.entregues} entregues</p>
              <p className="text-xs text-red-500">✗ {p.insucessos} insucessos</p>
              <p className="text-xs text-gray-400 mt-1">Intensidade: {p.weight}</p>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
