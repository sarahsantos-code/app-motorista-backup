"use client";

import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";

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

export interface DriverStop {
  lat: number;
  lng: number;
  label: string;
  done: boolean;
}

interface Props {
  drivers: DriverPin[];
  selectedDriverId: string | null;
  heatPoints?: HeatPoint[];
  stops?: DriverStop[];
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

function createStopIcon(num: number, done: boolean): L.DivIcon {
  const bg = done ? "#16a34a" : "#2563eb";
  const border = done ? "#dcfce7" : "#dbeafe";
  return L.divIcon({
    className: "",
    html: `<div style="background:${bg};color:#fff;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;border:2.5px solid ${border};box-shadow:0 2px 6px rgba(0,0,0,0.22);">${num}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

const DEFAULT_CENTER: [number, number] = [-23.56, -46.65];
const DEFAULT_ZOOM = 12;

function ViewController({ selectedDriver }: { selectedDriver: DriverPin | undefined }) {
  const map = useMap();
  const prevIdRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    const prevId = prevIdRef.current;
    prevIdRef.current = selectedDriver?.id;
    if (selectedDriver) {
      map.flyTo([selectedDriver.lat, selectedDriver.lng], 14, { animate: true, duration: 0.7 });
    } else if (prevId !== undefined) {
      map.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { animate: true, duration: 0.7 });
    }
  }, [map, selectedDriver]);
  return null;
}

function HeatLayer({ points }: { points: HeatPoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    const data = points.map(p => [p.lat, p.lng, p.weight] as [number, number, number]);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const layer = (L as any).heatLayer(data, {
      radius: 45,
      blur: 35,
      maxZoom: 17,
      max: 1.0,
      gradient: { 0.2: "#3b82f6", 0.45: "#22c55e", 0.7: "#eab308", 1.0: "#ef4444" },
    }).addTo(map);
    return () => { map.removeLayer(layer); };
  }, [map, points]);
  return null;
}

export default function MotoristasMapa({ drivers, selectedDriverId, heatPoints, stops = [], onDriverClick }: Props) {
  const selectedDriver = drivers.find((d) => d.id === selectedDriverId);

  return (
    <div className="relative w-full" style={{ height: "100%", minHeight: 400 }}>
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

        {heatPoints && heatPoints.length > 0 && <HeatLayer points={heatPoints} />}

        {/* Driver markers */}
        {drivers.map((driver) => (
          <Marker
            key={driver.id}
            position={[driver.lat, driver.lng]}
            icon={createDriverIcon(driver, driver.id === selectedDriverId)}
            eventHandlers={{ click: () => onDriverClick(driver.id) }}
          />
        ))}

        {/* Stop markers for selected driver */}
        {selectedDriverId && stops.map((stop, i) => (
          <Marker
            key={`stop-${i}`}
            position={[stop.lat, stop.lng]}
            icon={createStopIcon(i + 1, stop.done)}
          />
        ))}

        <ViewController selectedDriver={selectedDriver} />
      </MapContainer>

      {/* Stop legend */}
      {selectedDriverId && stops.length > 0 && (
        <div className="absolute bottom-4 right-4 z-[1000] bg-white/90 backdrop-blur-sm rounded-xl shadow-lg px-3 py-2.5 text-xs font-semibold">
          <p className="text-gray-500 mb-1.5">Paradas do motorista</p>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-green-600 flex items-center justify-center text-white text-[9px] font-bold">✓</div>
              <span className="text-[10px] text-gray-600">Concluída</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-white text-[9px] font-bold">1</div>
              <span className="text-[10px] text-gray-600">Pendente</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
