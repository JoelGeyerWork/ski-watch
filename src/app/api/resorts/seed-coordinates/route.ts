import { NextResponse } from "next/server";
import { getResortsCollection } from "@/lib/mongodb";

const RESORT_COORDINATES: Record<string, { latitude: number; longitude: number }> = {
  vail: { latitude: 39.6403, longitude: -106.3742 },
  "jackson-hole": { latitude: 43.5875, longitude: -110.8279 },
  "park-city": { latitude: 40.6514, longitude: -111.508 },
  mammoth: { latitude: 37.6308, longitude: -119.0326 },
  whistler: { latitude: 50.1163, longitude: -122.9574 },
};

export async function POST() {
  try {
    const collection = await getResortsCollection();
    const results: { id: string; updated: boolean }[] = [];

    for (const [id, coords] of Object.entries(RESORT_COORDINATES)) {
      const result = await collection.updateOne(
        { id },
        { $set: { latitude: coords.latitude, longitude: coords.longitude } }
      );
      results.push({ id, updated: result.matchedCount > 0 });
    }

    return NextResponse.json({
      message: "Coordinates seeded",
      results,
    });
  } catch (error) {
    console.error("Failed to seed coordinates:", error);
    return NextResponse.json(
      { error: "Failed to seed coordinates" },
      { status: 500 }
    );
  }
}
