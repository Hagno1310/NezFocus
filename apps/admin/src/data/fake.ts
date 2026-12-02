// WORKFLOW 4: VITE_FAKE=<area>,<area> swaps those repositories for fakes with the same
// interface (same pattern as the app's EXPO_PUBLIC_FAKE).
export function parseFakeAreas(raw: string | undefined): Set<string> {
  return new Set(
    (raw ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );
}

const fakeAreas = parseFakeAreas(import.meta.env.VITE_FAKE);

export function pickRepository<T>(
  area: string,
  impls: { remote: () => T; fake: () => T },
  fakes: Set<string> = fakeAreas,
): T {
  return fakes.has(area) ? impls.fake() : impls.remote();
}

export const isFakeArea = (area: string) => fakeAreas.has(area);
