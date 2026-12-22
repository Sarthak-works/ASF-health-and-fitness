"use client";

/* The interactive MapLibre map (~1 MB of JS). Kept in its own module so
   Map.tsx can load it only when the section scrolls near the viewport. */
import {
  Map,
  MapMarker,
  MarkerContent,
  MarkerLabel,
  MarkerPopup,
  MapControls,
} from "@/components/ui/map";
import { useEffect, useState } from "react";

type Location = {
  id: number;
  name: string;
  label: string;
  lng: number;
  lat: number;
  dot: string;
};

export default function DubaiMap({ locations }: { locations: Location[] }) {
  // Client-only component, so window is available for the initial value.
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <Map
      center={[55.2962, 25.2048]}
      zoom={10.5}
      scrollZoom={!isMobile}
      touchZoomRotate={!isMobile}
      touchPitch={!isMobile}
      dragPan={!isMobile}
    >
      <MapControls
        position="bottom-right"
        showZoom
        showLocate
        showFullscreen
      />

      {locations.map((loc) => (
        <MapMarker key={loc.id} longitude={loc.lng} latitude={loc.lat}>
          <MarkerContent>
            <div className="relative flex items-center justify-center">
              <span
                className="absolute inline-flex h-5 w-5 rounded-full opacity-40 animate-ping"
                style={{ backgroundColor: loc.dot }}
              />
              <div
                className="relative size-4 rounded-full border-2 border-white shadow-lg cursor-pointer hover:scale-125 transition-transform duration-150"
                style={{ backgroundColor: loc.dot }}
              />
            </div>
            <MarkerLabel position="bottom">{loc.label}</MarkerLabel>
          </MarkerContent>

          <MarkerPopup className="w-36 overflow-hidden" closeButton>
            <div className="px-3 py-3">
              <p className="font-bold text-foreground text-sm leading-tight">
                {loc.name}
              </p>
            </div>
          </MarkerPopup>
        </MapMarker>
      ))}
    </Map>
  );
}
