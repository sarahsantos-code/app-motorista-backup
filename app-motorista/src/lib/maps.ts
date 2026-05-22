export interface MapStop {
  lat?: number;
  lng?: number;
  address: string;
}

function addressQuery(stop: MapStop) {
  if (stop.lat && stop.lng) return `${stop.lat},${stop.lng}`;
  return encodeURIComponent(stop.address);
}

export function openGoogleMaps(stop: MapStop) {
  const q = addressQuery(stop);
  const url = stop.lat && stop.lng
    ? `https://www.google.com/maps/dir/?api=1&destination=${q}&travelmode=driving`
    : `https://maps.google.com/?q=${q}`;
  window.open(url, "_blank");
}

export function openWaze(stop: MapStop) {
  const url = stop.lat && stop.lng
    ? `https://waze.com/ul?ll=${stop.lat},${stop.lng}&navigate=yes`
    : `https://waze.com/ul?q=${encodeURIComponent(stop.address)}&navigate=yes`;
  window.open(url, "_blank");
}

export function openAppleMaps(stop: MapStop) {
  const q = addressQuery(stop);
  const url = stop.lat && stop.lng
    ? `http://maps.apple.com/?daddr=${q}&dirflg=d`
    : `http://maps.apple.com/?q=${q}`;
  window.open(url, "_blank");
}

export function openFullRoute(stops: MapStop[]) {
  if (stops.length < 2) {
    if (stops.length === 1) openGoogleMaps(stops[0]);
    return;
  }
  const origin = addressQuery(stops[0]);
  const destination = addressQuery(stops[stops.length - 1]);
  const waypoints = stops
    .slice(1, -1)
    .slice(0, 9)
    .map(addressQuery)
    .join("|");
  const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${waypoints ? `&waypoints=${waypoints}` : ""}&travelmode=driving`;
  window.open(url, "_blank");
}

export function isIOS() {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}
