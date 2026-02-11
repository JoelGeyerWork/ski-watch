"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { SkiResort } from "@/lib/types";
import { MapLegend } from "@/components/resort-map";

// Dynamically import the map component with no SSR (Mapbox needs window)
const ResortMap = dynamic(
  () => import("@/components/resort-map").then((mod) => mod.ResortMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[600px] w-full bg-muted flex items-center justify-center rounded-lg border">
        <p className="text-muted-foreground">Loading map...</p>
      </div>
    ),
  }
);

export default function MapPage() {
  const [resorts, setResorts] = useState<SkiResort[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchResorts() {
      try {
        const res = await fetch("/api/resorts?all=dynamic");
        if (res.ok) {
          const data = await res.json();
          setResorts(data);
        }
      } catch (error) {
        console.error("Failed to fetch resorts:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchResorts();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header>
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold tracking-tight">Resort Map</h1>
          <p className="mt-2 text-muted-foreground">
            {loading ? "Loading..." : `${resorts.length} ski resorts colored by current conditions`}
          </p>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="h-[600px] w-full bg-muted flex items-center justify-center rounded-lg border">
            <p className="text-muted-foreground">Loading resorts...</p>
          </div>
        ) : resorts.length === 0 ? (
          <p className="text-center text-muted-foreground">
            No resorts found. Add some in the{" "}
            <a href="/admin" className="underline">
              admin page
            </a>
            .
          </p>
        ) : (
          <>
            <ResortMap resorts={resorts} />
            <MapLegend />
          </>
        )}
      </main>
    </div>
  );
}
