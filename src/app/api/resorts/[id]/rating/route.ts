import { NextResponse } from "next/server";
import { getResortsCollection, getRatingsCollection } from "@/lib/mongodb";
import { fetchWeatherData } from "@/lib/weather";
import { fetchLiftieData, type LiftieData } from "@/lib/liftie";
import { calculateRating } from "@/lib/rating";
import type { SkiResort } from "@/lib/types";

type RouteParams = { params: Promise<{ id: string }> };

type CachedRating = {
  resortId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  weatherData: {
    snowfall24h: number;
    snowfall3d: number;
    cloudCover: number;
  };
  liftieData: LiftieData | null;
  calculatedAt: Date;
};

const CACHE_DURATION_MS = 60 * 60 * 1000; // 1 hour

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const resortsCollection = await getResortsCollection();
    const ratingsCollection = await getRatingsCollection();

    // Find the resort
    const resort = (await resortsCollection.findOne({ id })) as SkiResort | null;

    if (!resort) {
      return NextResponse.json({ error: "Resort not found" }, { status: 404 });
    }

    // Check if resort has coordinates
    if (resort.latitude === undefined || resort.longitude === undefined) {
      return NextResponse.json(
        { error: "Resort missing coordinates" },
        { status: 400 }
      );
    }

    // Check for cached rating
    const cachedRating = (await ratingsCollection.findOne({
      resortId: id,
    })) as CachedRating | null;

    if (cachedRating) {
      const cacheAge = Date.now() - new Date(cachedRating.calculatedAt).getTime();
      if (cacheAge < CACHE_DURATION_MS) {
        return NextResponse.json({
          rating: cachedRating.rating,
          weatherData: cachedRating.weatherData,
          liftieData: cachedRating.liftieData,
          calculatedAt: cachedRating.calculatedAt,
          cached: true,
        });
      }
    }

    // Fetch fresh data from APIs in parallel
    const [weatherData, liftieData] = await Promise.all([
      fetchWeatherData(resort.latitude, resort.longitude),
      fetchLiftieData(id),
    ]);

    // Calculate rating
    const rating = calculateRating(resort, weatherData, liftieData);

    // Cache the result
    await ratingsCollection.updateOne(
      { resortId: id },
      {
        $set: {
          resortId: id,
          rating,
          weatherData,
          liftieData,
          calculatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    return NextResponse.json({
      rating,
      weatherData,
      liftieData,
      calculatedAt: new Date(),
      cached: false,
    });
  } catch (error) {
    console.error("Failed to calculate rating:", error);
    return NextResponse.json(
      { error: "Failed to calculate rating" },
      { status: 500 }
    );
  }
}
