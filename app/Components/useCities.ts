import { useEffect, useState } from 'react';

const CITIES_URL =
  'https://data.gov.il/api/3/action/datastore_search?resource_id=e9701dcb-9f1c-43bb-bd44-eb380ade542f&limit=5000';

// Module-level cache: the list is downloaded once per app session instead of
// once per screen that needs it.
let cache: string[] | null = null;
let inflight: Promise<string[]> | null = null;

async function loadCities(): Promise<string[]> {
  if (cache) return cache;
  if (!inflight) {
    inflight = fetch(CITIES_URL)
      .then((r) => r.json())
      .then((data) => {
        const names = (data?.result?.records ?? [])
          .map((r: any) => String(r.name_in_english ?? '').trim())
          .filter(Boolean);
        cache = Array.from(new Set<string>(names)).sort();
        return cache;
      })
      .catch((error) => {
        console.error('Error fetching cities:', error);
        inflight = null; // allow a retry next time
        return [] as string[];
      });
  }
  return inflight;
}

export default function useCities(): string[] {
  const [cities, setCities] = useState<string[]>(cache ?? []);
  useEffect(() => {
    let alive = true;
    loadCities().then((c) => alive && setCities(c));
    return () => {
      alive = false;
    };
  }, []);
  return cities;
}
