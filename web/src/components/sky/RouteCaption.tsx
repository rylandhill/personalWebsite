import type { CityId } from "@/content/types";
import { getCity } from "@/components/city/cityMaps";

// Where the city footage is flying, in the bottom-right corner. Stays up in bare mode (that's
// when you're watching the city). Keyed by city so it fades in afresh on each change.
// Layout and colours are inline so a stale dev stylesheet can't break them.
export function RouteCaption({ city }: { city: CityId }) {
  const route = getCity(city).route;
  if (!route) return null;
  return (
    <p
      key={city}
      className="sky-route pointer-events-none fixed z-[55] text-right"
      style={{
        right: 12,
        bottom: 12,
        padding: "5px 9px",
        borderRadius: 6,
        background: "rgba(24, 30, 40, 0.58)",
        backdropFilter: "blur(4px)",
        WebkitBackdropFilter: "blur(4px)",
        color: "rgba(255, 255, 255, 0.94)",
        lineHeight: 1.35,
      }}
    >
      {route}
    </p>
  );
}
