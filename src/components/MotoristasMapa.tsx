"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface DriverPin {
  id: string;
  nome: string;
  status: "ON_ROUTE" | "ACTIVE" | "INACTIVE" | "BLOCKED";
  statusLabel: string;
  lat: number;
  lng: number;
  placa: string;
  slaMedia: number;
}

export interface HeatPoint {
  lat: number;
  lng: number;
  weight: number;
}

interface Props {
  drivers: DriverPin[];
  selectedDriverId: string | null;
  heatPoints: HeatPoint[];
  onDriverClick: (id: string) => void;
}

const STATUS_COLORS: Record<DriverPin["status"], string> = {
  ON_ROUTE: "#16a34a",
  ACTIVE:   "#2563eb",
  INACTIVE: "#9ca3af",
  BLOCKED:  "#dc2626",
};

function createDriverIcon(driver: DriverPin, isSelected: boolean): L.DivIcon {
  const color = STATUS_COLORS[driver.status];
  const ring = isSelected ? `box-shadow:0 0 0 3px ${color}40;` : "";
  return L.divIcon({
    className: "",
    html: `<div style="background:${color};color:#fff;border-radius:50%;width:${isSelected ? 44 : 36}px;height:${isSelected ? 44 : 36}px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;border:2px solid #fff;${ring}box-shadow:0 2px 8px rgba(0,0,0,0.25);transition:all .2s;">
      ${driver.nome.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
    </div>`,
    iconSize: [isSelected ? 44 : 36, isSelected ? 44 : 36],
    iconAnchor: [isSelected ? 22 : 18, isSelected ? 22 : 18],
  });
}

function lerpHex(a: string, b: string, t: number): string {
  const parse = (s: string, o: number) => parseInt(s.slice(o, o + 2), 16);
  const r = Math.round(parse(a, 1) + (parse(b, 1) - parse(a, 1)) * t);
  const g = Math.round(parse(a, 3) + (parse(b, 3) - parse(a, 3)) * t);
  const bl = Math.round(parse(a, 5) + (parse(b, 5) - parse(a, 5)) * t);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${bl.toString(16).padStart(2, "0")}`;
}

function getHeatColor(weight: number): string {
  const stops = [
    { at: 0,   color: "#2563eb" },
    { at: 33,  color: "#16a34a" },
    { at: 66,  color: "#eab308" },
    { at: 100, color: "#dc2626" },
  ];
  const w = Math.max(0, Math.min(100, weight));
  for (let i = 0; i < stops.length - 1; i++) {
    const lo = stops[i], hi = stops[i + 1];
    if (w <= hi.at) {
      const t = (w - lo.at) / (hi.at - lo.at);
      return lerpHex(lo.color, hi.color, t);
    }
  }
  return stops[stops.length - 1].color;
}

function HeatPane() {
  const map = useMap();
  useEffect(() => {
    if (!map.getPane("heatmapPane")) {
      const pane = map.createPane("heatmapPane");
      pane.style.zIndex = "399";
      pane.style.filter = "blur(18px)";
      pane.style.opacity = "0.88";
    }
  }, [map]);
  return null;
}

function FlyTo({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], 14, { animate: true, duration: 0.7 });
  }, [map, lat, lng]);
  return null;
}

export default function MotoristasMapa({ drivers, selectedDriverId, heatPoints, onDriverClick }: Props) {
  const selectedDriver = drivers.find((d) => d.id === selectedDriverId);

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={[-23.56, -46.65]}
        zoom={12}
        style={{ width: "100%", height: "100%" }}
        zoomControl={true}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        <HeatPane />

        {/* Driver markers via DivIcon */}
        {drivers.map((driver) => (
          <Marker
            key={driver.id}
            position={[driver.lat, driver.lng]}
            icon={createDriverIcon(driver, driver.id === selectedDriverId)}
            eventHandlers={{ click: () => onDriverClick(driver.id) }}
          />
        ))}

        {/* Heatmap circles for selected driver */}
        {selectedDriverId && heatPoints.map((pt, i) => {
          const color = getHeatColor(pt.weight);
          return [
            <Circle key={`${i}-a`} center={[pt.lat, pt.lng]} radius={900} fillColor={color} fillOpacity={0.10} stroke={false} pane="heatmapPane" />,
            <Circle key={`${i}-b`} center={[pt.lat, pt.lng]} radius={600} fillColor={color} fillOpacity={0.15} stroke={false} pane="heatmapPane" />,
            <Circle key={`${i}-c`} center={[pt.lat, pt.lng]} radius={380} fillColor={color} fillOpacity={0.20} stroke={false} pane="heatmapPane" />,
            <Circle key={`${i}-d`} center={[pt.lat, pt.lng]} radius={200} fillColor={color} fillOpacity={0.30} stroke={false} pane="heatmapPane" />,
            <Circle key={`${i}-e`} center={[pt.lat, pt.lng]} radius={80}  fillColor={color} fillOpacity={0.42} stroke={false} pane="heatmapPane" />,
          ];
        })}

        {/* Fly to selected driver */}
        {selectedDriver && <FlyTo lat={selectedDriver.lat} lng={selectedDriver.lng} />}
      </MapContainer>

      {/* Heatmap legend */}
      {selectedDriverId && (
        <div className="absolute bottom-4 right-4 z-[1000] bg-white/90 backdrop-blur-sm rounded-xl shadow-lg px-3 py-2.5 text-xs font-semibold">
          <p className="text-gray-500 mb-1.5">Densidade entregas</p>
          <div className="flex items-center gap-1.5">
            {[["#2563eb","Baixa"],["#16a34a","Média"],["#eab308","Alta"],["#dc2626","Máx"]].map(([c,l]) => (
              <div key={l} className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full" style={{ background: c }} />
                <span className="text-[10px] text-gray-600">{l}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
