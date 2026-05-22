export interface GPSPoint {
  lat: number;
  lng: number;
  timestamp: number;
}

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function calculateTotalKm(gpsPoints: GPSPoint[]): number {
  if (gpsPoints.length < 2) return 0;
  let totalMeters = 0;
  for (let i = 1; i < gpsPoints.length; i++) {
    const d = haversineMeters(
      gpsPoints[i - 1].lat, gpsPoints[i - 1].lng,
      gpsPoints[i].lat, gpsPoints[i].lng,
    );
    // ignore outliers > 1 km between consecutive points (invalid GPS)
    if (d < 1000) totalMeters += d;
  }
  return totalMeters / 1000;
}

export function formatKm(km: number): string {
  return km.toFixed(1).replace(".", ",") + " km";
}

interface OrderTiming {
  startedAt?: Date;
  completedAt?: Date;
  status: string;
}

export function calculateEstimatedEndTime(
  totalStops: number,
  completedStops: number,
  orders: OrderTiming[],
): Date {
  const remainingStops = totalStops - completedStops;
  const DEFAULT_MIN_PER_STOP = 15;

  const completedTimes = orders
    .filter((o) => o.completedAt && o.startedAt)
    .map((o) => (o.completedAt!.getTime() - o.startedAt!.getTime()) / 60000);

  const avgMin =
    completedTimes.length > 0
      ? completedTimes.reduce((a, b) => a + b, 0) / completedTimes.length
      : DEFAULT_MIN_PER_STOP;

  const remainingMs = remainingStops * avgMin * 60000;
  return new Date(Date.now() + remainingMs);
}
