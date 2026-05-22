"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface DriverPin {
  id: string;
  nome: string;
  status: string;
  statusLabel: string;
  lat: number;
  lng: number;
  placa: string;
  slaMedia: number;
}

const statusColor: Record<string, string> = {
  ON_ROUTE: "#16a34a",
  ACTIVE: "#2563eb",
  INACTIVE: "#9ca3af",
  BLOCKED: "#dc2626",
};

function makeIcon(color: string) {
  return L.divIcon({
    html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:${color};border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,.35);transform:rotate(-45deg)"></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -30],
    className: "",
  });
}

export default function DriversMap({ drivers }: { drivers: DriverPin[] }) {
  useEffect(() => {
    // Fix default marker icons (no-op since we use divIcon)
  }, []);

  return (
    <MapContainer
      center={[-23.5505, -46.6333]}
      zoom={12}
      style={{ height: "100%", width: "100%", borderRadius: "0.75rem" }}
      zoomControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />
      {drivers.map((d) => (
        <Marker
          key={d.id}
          position={[d.lat, d.lng]}
          icon={makeIcon(statusColor[d.status] ?? "#9ca3af")}
        >
          <Popup>
            <div className="text-sm min-w-[140px]">
              <p className="font-bold text-gray-900">{d.nome}</p>
              <p className="text-xs text-gray-500 mt-0.5">{d.placa}</p>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full text-white"
                  style={{ background: statusColor[d.status] ?? "#9ca3af" }}
                >
                  {d.statusLabel}
                </span>
                <span className="text-xs text-gray-500">SLA {d.slaMedia.toFixed(1)}%</span>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
