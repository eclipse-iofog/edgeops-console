import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker as LeafletCircleMarker,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Maximize2 as ZoomOutMap, WifiOff } from "lucide-react";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "",
  iconUrl: "",
  shadowUrl: "",
});

/** Tile errors with no tile loaded before the map counts as offline. */
export const OFFLINE_TILE_ERRORS = 4;

export function isMapOffline(tilesLoaded: number, tileErrors: number) {
  return tilesLoaded === 0 && tileErrors >= OFFLINE_TILE_ERRORS;
}

interface MarkerData {
  id: string | number;
  position: [number, number];
  color?: string;
  label?: string;
  [key: string]: any;
}

interface CustomLeafletProps {
  center: [number, number];
  zoom?: number;
  fallbackZoom?: number;
  markers: MarkerData[];
  className?: string;
  height?: string;
  width?: string;
  tileUrl?: string;
  attribution?: string;
  onMarkerAction?: (marker: MarkerData) => void;
  collapsed: boolean;
  selectedMarkerId?: string;
}

const FIT_BOUNDS_PADDING: L.PointExpression = [40, 40];
const FIT_BOUNDS_MAX_ZOOM = 8;

function markerPositionsKey(markers: MarkerData[]): string {
  return markers
    .map((marker) => `${marker.id}:${marker.position[0]},${marker.position[1]}`)
    .sort()
    .join("|");
}

function buildViewKey(
  markers: MarkerData[],
  fallbackCenter: [number, number],
  fallbackZoom: number,
): string {
  if (markers.length > 0) {
    return `markers:${markerPositionsKey(markers)}`;
  }
  return `fallback:${fallbackCenter[0]},${fallbackCenter[1]}:${fallbackZoom}`;
}

function applyAutoMapView(
  map: L.Map,
  markers: MarkerData[],
  fallbackCenter: [number, number],
  fallbackZoom: number,
) {
  if (markers.length > 0) {
    const bounds = L.latLngBounds(markers.map((marker) => marker.position));
    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        padding: FIT_BOUNDS_PADDING,
        maxZoom: FIT_BOUNDS_MAX_ZOOM,
      });
      return;
    }
  }
  map.setView(fallbackCenter, fallbackZoom);
}

function MapViewController({
  markers,
  fallbackCenter,
  fallbackZoom,
  onRegisterReset,
}: {
  markers: MarkerData[];
  fallbackCenter: [number, number];
  fallbackZoom: number;
  onRegisterReset?: (reset: () => void) => void;
}) {
  const map = useMap();
  const lastAppliedViewKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!onRegisterReset) {
      return;
    }
    onRegisterReset(() => {
      applyAutoMapView(map, markers, fallbackCenter, fallbackZoom);
      lastAppliedViewKeyRef.current = buildViewKey(
        markers,
        fallbackCenter,
        fallbackZoom,
      );
    });
  }, [map, markers, fallbackCenter, fallbackZoom, onRegisterReset]);

  useEffect(() => {
    const viewKey = buildViewKey(markers, fallbackCenter, fallbackZoom);
    if (lastAppliedViewKeyRef.current === viewKey) {
      return;
    }
    lastAppliedViewKeyRef.current = viewKey;
    applyAutoMapView(map, markers, fallbackCenter, fallbackZoom);
  }, [markers, fallbackCenter, fallbackZoom, map]);

  return null;
}

const CustomLeaflet: React.FC<CustomLeafletProps> = ({
  center,
  zoom = 13,
  fallbackZoom,
  markers,
  className = "",
  height = "100%",
  width = "100%",
  tileUrl = "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution = "&copy; OpenStreetMap contributors",
  onMarkerAction,
  collapsed,
  selectedMarkerId,
}) => {
  const [selectedMarker, setSelectedMarker] = useState<MarkerData | null>(null);
  const [tileCounts, setTileCounts] = useState({ loaded: 0, errors: 0 });
  const offline = isMapOffline(tileCounts.loaded, tileCounts.errors);
  const resolvedFallbackZoom = fallbackZoom ?? zoom;
  const resetMapViewRef = useRef<(() => void) | null>(null);
  const registerResetView = useCallback((reset: () => void) => {
    resetMapViewRef.current = reset;
  }, []);

  const mapRef = useRef<L.Map>(null);

  useEffect(() => {
    if (selectedMarkerId && mapRef.current) {
      const foundMarker = markers.find((m) => m.id === selectedMarkerId);
      if (foundMarker) {
        mapRef.current.setView(foundMarker.position, mapRef.current.getZoom());
        mapRef.current.flyTo(foundMarker.position, 16, { duration: 0.5 });
        setSelectedMarker(foundMarker);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMarkerId]);

  function groupMarkersByPosition(markers: any[]): any[] {
    const grouped: Record<string, any[]> = {};

    for (const marker of markers) {
      const key = marker.position.join(",");
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(marker);
    }

    const adjustedMarkers: any[] = [];

    for (const group of Object.values(grouped)) {
      if (group.length === 1) {
        adjustedMarkers.push(group[0]);
      } else {
        group.forEach((marker, index) => {
          const offsetLat = marker.position[0] + 0.0001 * index;
          const offsetLng = marker.position[1] + 0.0001 * index;
          adjustedMarkers.push({
            ...marker,
            position: [offsetLat, offsetLng],
          });
        });
      }
    }

    return adjustedMarkers;
  }

  const adjustedMarkers = groupMarkersByPosition(markers);

  const CustomMarker = ({ marker }: { marker: MarkerData }) => {
    const map = useMap();
    const isSelected = selectedMarker?.id === marker.id;

    const handleClick = (e: any) => {
      e.originalEvent.stopPropagation();
      setSelectedMarker(marker);
      map.setView(marker.position, map.getZoom());
      map.flyTo(marker.position, 16, { duration: 0.5 });
    };

    return (
      <LeafletCircleMarker
        center={marker.position}
        pathOptions={{
          color: isSelected ? "blue" : marker.color || "gray",
          fillColor: isSelected ? "blue" : marker.color || "gray",
          fillOpacity: 0.8,
        }}
        radius={isSelected ? 12 : 10}
        eventHandlers={{
          click: handleClick,
        }}
      />
    );
  };

  const MapResizer = ({ collapsed }: { collapsed: boolean }) => {
    const map = useMap();

    useEffect(() => {
      const frame = requestAnimationFrame(() => {
        map.invalidateSize();
      });
      return () => cancelAnimationFrame(frame);
    }, [collapsed, map]);

    useEffect(() => {
      const container = map.getContainer();
      const resizeTarget = container.parentElement ?? container;

      const observer = new ResizeObserver(() => {
        map.invalidateSize();
      });
      observer.observe(resizeTarget);

      return () => observer.disconnect();
    }, [map]);

    return null;
  };

  const ZoomOutButton = () => {
    const handleZoomOut = () => {
      resetMapViewRef.current?.();
    };

    return (
      <div className="absolute bottom-4 right-4 z-[1000]">
        <button
          onClick={handleZoomOut}
          className="bg-ds-surface text-ds-text border border-ds-border rounded-full shadow-md w-10 h-10 flex items-center justify-center hover:bg-ds-surface-raised transition focus-visible:outline-2 focus-visible:outline-ds-focus"
          title="Reset map view"
          aria-label="Reset map view"
        >
          <ZoomOutMap size={20} strokeWidth={1.5} />
        </button>
      </div>
    );
  };

  return (
    <div className={`relative ${className}`} style={{ height, width }}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        className="h-full w-full rounded-xl shadow-lg z-0"
        ref={mapRef}
      >
        <TileLayer
          url={tileUrl}
          attribution={attribution}
          eventHandlers={{
            tileload: () =>
              setTileCounts((c) => (c.loaded ? c : { ...c, loaded: 1 })),
            tileerror: () =>
              setTileCounts((c) =>
                c.errors >= OFFLINE_TILE_ERRORS
                  ? c
                  : { ...c, errors: c.errors + 1 },
              ),
          }}
        />
        <MapViewController
          markers={markers}
          fallbackCenter={center}
          fallbackZoom={resolvedFallbackZoom}
          onRegisterReset={registerResetView}
        />
        {adjustedMarkers.map((marker) => (
          <CustomMarker key={marker.id} marker={marker} />
        ))}
        <MapResizer collapsed={collapsed} />
        <ZoomOutButton />
      </MapContainer>

      {offline ? (
        <div
          role="status"
          className="pointer-events-none absolute left-1/2 top-4 z-[1000] flex max-w-[90%] -translate-x-1/2 items-start gap-2 rounded-ds-md border border-ds-border bg-ds-surface-raised px-3 py-2 text-sm text-ds-text shadow-[var(--ds-shadow-overlay)]"
        >
          <WifiOff
            size={16}
            strokeWidth={1.5}
            className="mt-0.5 shrink-0 text-ds-warning"
            aria-hidden="true"
          />
          <span>
            Map tiles can&apos;t load from OpenStreetMap. This browser may be
            offline or on an air-gapped network. Node positions still show.
          </span>
        </div>
      ) : null}

      {selectedMarker && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 border border-ds-border bg-ds-surface-raised text-ds-text shadow-[var(--ds-shadow-overlay)] rounded-ds-lg p-4 w-[90%] max-w-md z-50 transition-all">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-semibold mb-1">
                {selectedMarker.label || "Selected Marker"}
              </h3>
              <p className="text-sm opacity-80 mb-2">ID: {selectedMarker.id}</p>
              <p className="text-sm opacity-80">
                Location: {selectedMarker.position.join(", ")}
              </p>
            </div>
            <button
              onClick={() => setSelectedMarker(null)}
              className="text-ds-text-muted hover:text-ds-error text-xl font-bold ml-4"
              aria-label="Close"
            >
              ×
            </button>
          </div>
          <button
            onClick={() => onMarkerAction?.(selectedMarker)}
            className="mt-4 w-full bg-ds-brand hover:bg-ds-brand/90 text-ds-text-on-brand font-semibold py-2 px-4 rounded transition"
          >
            Detail
          </button>
        </div>
      )}
    </div>
  );
};

export default CustomLeaflet;
