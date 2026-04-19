// ─────────────────────────────────────────────────────
// Circle Rate Data Module
// Realistic per-sqft rates for major Indian cities
// with zone-level granularity and geo-lookup
// ─────────────────────────────────────────────────────

interface CityZone {
  zone: string;
  rate: number; // ₹ per sqft
}

interface CityEntry {
  name: string;
  lat: number;
  lng: number;
  zones: CityZone[];
  avgRate: number; // ₹ per sqft — city-wide fallback
}

// --- City Data ---

const CITIES: CityEntry[] = [
  {
    name: 'Delhi',
    lat: 28.6139,
    lng: 77.2090,
    avgRate: 7500,
    zones: [
      { zone: 'Connaught Place', rate: 18000 },
      { zone: 'South Delhi', rate: 14000 },
      { zone: 'Dwarka', rate: 6500 },
      { zone: 'Rohini', rate: 5500 },
      { zone: 'East Delhi', rate: 4800 },
    ],
  },
  {
    name: 'Mumbai',
    lat: 19.0760,
    lng: 72.8777,
    avgRate: 12000,
    zones: [
      { zone: 'South Mumbai', rate: 35000 },
      { zone: 'Bandra', rate: 22000 },
      { zone: 'Andheri', rate: 14000 },
      { zone: 'Thane', rate: 7500 },
      { zone: 'Navi Mumbai', rate: 6500 },
    ],
  },
  {
    name: 'Bangalore',
    lat: 12.9716,
    lng: 77.5946,
    avgRate: 6000,
    zones: [
      { zone: 'MG Road / Indiranagar', rate: 12000 },
      { zone: 'Koramangala', rate: 10000 },
      { zone: 'Whitefield', rate: 5500 },
      { zone: 'Electronic City', rate: 4500 },
      { zone: 'Yelahanka', rate: 4000 },
    ],
  },
  {
    name: 'Hyderabad',
    lat: 17.3850,
    lng: 78.4867,
    avgRate: 5000,
    zones: [
      { zone: 'Banjara Hills', rate: 10000 },
      { zone: 'HITEC City', rate: 7500 },
      { zone: 'Gachibowli', rate: 6500 },
      { zone: 'Secunderabad', rate: 4500 },
      { zone: 'LB Nagar', rate: 3500 },
    ],
  },
  {
    name: 'Pune',
    lat: 18.5204,
    lng: 73.8567,
    avgRate: 5500,
    zones: [
      { zone: 'Koregaon Park', rate: 10000 },
      { zone: 'Viman Nagar', rate: 7500 },
      { zone: 'Hinjewadi', rate: 5500 },
      { zone: 'Kharadi', rate: 5000 },
      { zone: 'Wagholi', rate: 3500 },
    ],
  },
];

const DEFAULT_RATE = 4000; // ₹/sqft — unknown locations

// --- Haversine Distance (km) ---

function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// --- Public API ---

export interface CircleRateResult {
  city: string;
  rate: number;       // ₹ per sqft
  distance_km: number;
  is_fallback: boolean;
}

/**
 * Returns the circle rate (₹/sqft) for the nearest major city.
 * Falls back to a default rate if no city is within 150 km.
 */
export function getCircleRate(lat: number, lng: number): CircleRateResult {
  let nearest: CityEntry | null = null;
  let minDist = Infinity;

  for (const city of CITIES) {
    const dist = haversine(lat, lng, city.lat, city.lng);
    if (dist < minDist) {
      minDist = dist;
      nearest = city;
    }
  }

  // If too far from any known city, use fallback
  if (!nearest || minDist > 150) {
    return {
      city: 'Unknown',
      rate: DEFAULT_RATE,
      distance_km: Math.round(minDist),
      is_fallback: true,
    };
  }

  return {
    city: nearest.name,
    rate: nearest.avgRate,
    distance_km: Math.round(minDist),
    is_fallback: false,
  };
}

/**
 * Returns all zones and their rates for a given city name.
 * Useful for UI dropdowns or detailed breakdowns.
 */
export function getCityZones(cityName: string): CityZone[] | null {
  const city = CITIES.find((c) => c.name.toLowerCase() === cityName.toLowerCase());
  return city ? city.zones : null;
}

/**
 * Returns the full list of supported cities with their average rates.
 */
export function getSupportedCities(): { name: string; avgRate: number }[] {
  return CITIES.map(({ name, avgRate }) => ({ name, avgRate }));
}
