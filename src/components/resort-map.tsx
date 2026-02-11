"use client";

import { useState, useCallback } from "react";
import Map, { Marker, Popup, NavigationControl } from "react-map-gl/mapbox";
import type { SkiResort } from "@/lib/types";
import "mapbox-gl/dist/mapbox-gl.css";

// You'll need to set this in your .env.local file
const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

function getRatingColor(rating: number): string {
  switch (rating) {
    case 5:
      return "#22c55e"; // green-500
    case 4:
      return "#84cc16"; // lime-500
    case 3:
      return "#eab308"; // yellow-500
    case 2:
      return "#f97316"; // orange-500
    case 1:
      return "#ef4444"; // red-500
    default:
      return "#6b7280"; // gray-500
  }
}

function getRatingLabel(rating: number): string {
  switch (rating) {
    case 5:
      return "Excellent";
    case 4:
      return "Good";
    case 3:
      return "Fair";
    case 2:
      return "Poor";
    case 1:
      return "Bad";
    default:
      return "Unknown";
  }
}

export function ResortMap({ resorts }: { resorts: SkiResort[] }) {
  const [selectedResort, setSelectedResort] = useState<SkiResort | null>(null);

  const handleMarkerClick = useCallback((resort: SkiResort) => {
    setSelectedResort(resort);
  }, []);

  if (!MAPBOX_TOKEN) {
    return (
      <div className="h-[600px] w-full bg-muted flex items-center justify-center rounded-lg border">
        <div className="text-center p-4">
          <p className="text-muted-foreground font-medium">Mapbox token not configured</p>
          <p className="text-sm text-muted-foreground mt-2">
            Add NEXT_PUBLIC_MAPBOX_TOKEN to your .env.local file
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[600px] w-full rounded-lg overflow-hidden border">
      <Map
        initialViewState={{
          longitude: -40,
          latitude: 45,
          zoom: 2.5,
        }}
        style={{ width: "100%", height: "100%" }}
        mapStyle="mapbox://styles/mapbox/outdoors-v12"
        mapboxAccessToken={MAPBOX_TOKEN}
      >
        <NavigationControl position="top-right" />

        {resorts.map((resort) => {
          const rating = resort.conditionRating ?? 3;
          const color = getRatingColor(rating);

          return (
            <Marker
              key={resort.id}
              longitude={resort.longitude}
              latitude={resort.latitude}
              anchor="center"
              onClick={(e) => {
                e.originalEvent.stopPropagation();
                handleMarkerClick(resort);
              }}
            >
              <div
                className="cursor-pointer transition-transform hover:scale-110"
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  backgroundColor: color,
                  border: "3px solid white",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
                }}
              />
            </Marker>
          );
        })}

        {selectedResort && (
          <Popup
            longitude={selectedResort.longitude}
            latitude={selectedResort.latitude}
            anchor="bottom"
            onClose={() => setSelectedResort(null)}
            closeOnClick={false}
            offset={15}
          >
            <div className="min-w-[200px] p-1">
              <h3 className="font-bold text-lg text-gray-900">{selectedResort.name}</h3>
              <p className="text-sm text-gray-600">{selectedResort.location}</p>
              <div className="mt-2 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Rating:</span>
                  <span
                    className="font-semibold"
                    style={{ color: getRatingColor(selectedResort.conditionRating ?? 3) }}
                  >
                    {selectedResort.conditionRating ?? 3}/5 ({getRatingLabel(selectedResort.conditionRating ?? 3)})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Temperature:</span>
                  <span className="text-gray-900">{selectedResort.temperature ?? "?"}°F</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Conditions:</span>
                  <span className="text-gray-900">{selectedResort.conditions ?? "Unknown"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Lifts:</span>
                  <span className="text-gray-900">
                    {selectedResort.liftsOpen ?? 0}/{selectedResort.liftsTotal ?? 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Snow Depth:</span>
                  <span className="text-gray-900">{selectedResort.snowDepth ?? 0}&quot;</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span
                    className={
                      selectedResort.status === "Open"
                        ? "text-green-600 font-semibold"
                        : "text-red-600 font-semibold"
                    }
                  >
                    {selectedResort.status ?? "Unknown"}
                  </span>
                </div>
              </div>
            </div>
          </Popup>
        )}
      </Map>
    </div>
  );
}

export function MapLegend() {
  const ratings = [
    { rating: 5, label: "Excellent" },
    { rating: 4, label: "Good" },
    { rating: 3, label: "Fair" },
    { rating: 2, label: "Poor" },
    { rating: 1, label: "Bad" },
  ];

  return (
    <div className="flex items-center gap-6 justify-center mt-4 flex-wrap">
      {ratings.map(({ rating, label }) => (
        <div key={rating} className="flex items-center gap-2">
          <div
            className="w-4 h-4 rounded-full border-2 border-white shadow"
            style={{ backgroundColor: getRatingColor(rating) }}
          />
          <span className="text-sm">
            {rating} - {label}
          </span>
        </div>
      ))}
    </div>
  );
}
