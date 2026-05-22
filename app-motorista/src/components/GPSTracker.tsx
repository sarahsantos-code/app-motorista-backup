"use client";

import { useEffect, useState } from "react";
import { MapPin, Loader2, AlertCircle } from "lucide-react";

interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
}

interface GPSTrackerProps {
  onLocation?: (coords: Coordinates) => void;
  showStatus?: boolean;
}

export function GPSTracker({ onLocation, showStatus = true }: GPSTrackerProps) {
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("GPS não disponível neste dispositivo");
      setLoading(false);
      return;
    }

    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const c: Coordinates = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        };
        setCoords(c);
        setError(null);
        setLoading(false);
        onLocation?.(c);
      },
      (err) => {
        setError(err.code === 1 ? "Permissão de localização negada" : "Não foi possível obter localização");
        setLoading(false);
      },
      { enableHighAccuracy: true, maximumAge: 30000, timeout: 15000 }
    );

    return () => navigator.geolocation.clearWatch(id);
  }, [onLocation]);

  if (!showStatus) return null;

  return (
    <div className="flex items-center gap-2 text-xs">
      {loading && <Loader2 size={12} className="animate-spin text-blue-500" />}
      {error && <AlertCircle size={12} className="text-red-500" />}
      {coords && <MapPin size={12} className="text-green-500" />}

      <span className={loading ? "text-gray-400" : error ? "text-red-500" : "text-green-600"}>
        {loading ? "Obtendo localização..." : error ?? `GPS ativo (±${Math.round(coords!.accuracy)}m)`}
      </span>
    </div>
  );
}
