"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Circle, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export interface HeatPoint {
  lat: number;
  lng: number;
  weight: number; // 0–100
  label?: string;
  entregues?: number;
  insucessos?: number;
}

interface Props {
  center: [number, number];
  zoom?: number;
  points: HeatPoint[];
  height?: string;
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

export default function HeatmapMap({ center, zoom = 12, points, height = "400px" }: Props) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height, width: "100%" }}
      className="rounded-xl"
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      <HeatPane />
      {points.map((pt, i) => {
        const color = getHeatColor(pt.weight);
        return [
          <Circle key={`${i}-a`} center={[pt.lat, pt.lng]} radius={900} fillColor={color} fillOpacity={0.10} stroke={false} pane="heatmapPane" />,
          <Circle key={`${i}-b`} center={[pt.lat, pt.lng]} radius={600} fillColor={color} fillOpacity={0.15} stroke={false} pane="heatmapPane" />,
          <Circle key={`${i}-c`} center={[pt.lat, pt.lng]} radius={380} fillColor={color} fillOpacity={0.20} stroke={false} pane="heatmapPane" />,
          <Circle key={`${i}-d`} center={[pt.lat, pt.lng]} radius={200} fillColor={color} fillOpacity={0.30} stroke={false} pane="heatmapPane" />,
          <Circle key={`${i}-e`} center={[pt.lat, pt.lng]} radius={80}  fillColor={color} fillOpacity={0.42} stroke={false} pane="heatmapPane" />,
        ];
      })}
    </MapContainer>
  );
}
