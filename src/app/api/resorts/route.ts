import { NextResponse } from "next/server";
import { getResortsCollection, getRatingsCollection } from "@/lib/mongodb";
import { fetchWeatherData } from "@/lib/weather";
import { fetchLiftieData, type LiftieData } from "@/lib/liftie";
import { calculateRating } from "@/lib/rating";
import type { SkiResort } from "@/lib/types";

const CACHE_DURATION_MS = 60 * 60 * 1000; // 1 hour

type CachedData = {
  resortId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  weatherData: {
    snowfall24h: number;
    snowfall3d: number;
    cloudCover: number;
    temperature: number;
    conditions: "Sunny" | "Partly Cloudy" | "Cloudy" | "Overcast";
  };
  liftieData: LiftieData | null;
  calculatedAt: Date;
};

type DynamicData = {
  rating: 1 | 2 | 3 | 4 | 5;
  snowfall24h: number;
  temperature: number;
  conditions: "Sunny" | "Partly Cloudy" | "Cloudy" | "Overcast";
  liftsOpen: number;
  liftsTotal: number;
  status: "Open" | "Closed";
};

async function getDynamicDataForResort(
  resort: SkiResort,
  ratingsCollection: Awaited<ReturnType<typeof getRatingsCollection>>
): Promise<DynamicData> {
  const defaults: DynamicData = {
    rating: resort.conditionRating ?? 3,
    snowfall24h: 0,
    temperature: 32,
    conditions: "Cloudy",
    liftsOpen: resort.liftsOpen ?? 0,
    liftsTotal: resort.liftsTotal ?? 0,
    status: resort.status ?? "Closed",
  };

  // If no coordinates, return defaults
  if (resort.latitude === undefined || resort.longitude === undefined) {
    return defaults;
  }

  // Check for cached data
  const cachedData = (await ratingsCollection.findOne({
    resortId: resort.id,
  })) as CachedData | null;

  if (cachedData) {
    const cacheAge = Date.now() - new Date(cachedData.calculatedAt).getTime();
    if (cacheAge < CACHE_DURATION_MS) {
      return {
        rating: cachedData.rating,
        snowfall24h: cachedData.weatherData.snowfall24h ?? 0,
        temperature: cachedData.weatherData.temperature ?? defaults.temperature,
        conditions: cachedData.weatherData.conditions ?? defaults.conditions,
        liftsOpen: cachedData.liftieData?.liftsOpen ?? defaults.liftsOpen,
        liftsTotal: cachedData.liftieData?.liftsTotal ?? defaults.liftsTotal,
        status: cachedData.liftieData?.isOpen ? "Open" : "Closed",
      };
    }
  }

  // Fetch fresh data from APIs in parallel
  try {
    const [weatherData, liftieData] = await Promise.all([
      fetchWeatherData(resort.latitude, resort.longitude),
      fetchLiftieData(resort.id),
    ]);

    const rating = calculateRating(resort, weatherData, liftieData);

    // Cache the result
    await ratingsCollection.updateOne(
      { resortId: resort.id },
      {
        $set: {
          resortId: resort.id,
          rating,
          weatherData,
          liftieData,
          calculatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    return {
      rating,
      snowfall24h: weatherData.snowfall24h,
      temperature: weatherData.temperature,
      conditions: weatherData.conditions,
      liftsOpen: liftieData?.liftsOpen ?? defaults.liftsOpen,
      liftsTotal: liftieData?.liftsTotal ?? defaults.liftsTotal,
      status: liftieData?.isOpen ? "Open" : "Closed",
    };
  } catch (error) {
    console.error(`Failed to get dynamic data for ${resort.id}:`, error);
    return defaults;
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const allParam = searchParams.get("all");

    const resortsCollection = await getResortsCollection();
    const ratingsCollection = await getRatingsCollection();
    const resorts = (await resortsCollection.find({}).toArray()) as unknown as SkiResort[];

    // For admin page, return raw resorts without fetching dynamic data
    if (allParam === "true") {
      return NextResponse.json(resorts);
    }

    // Calculate dynamic data for all resorts in parallel
    const resortsWithDynamicData = await Promise.all(
      resorts.map(async (resort) => {
        const dynamicData = await getDynamicDataForResort(resort, ratingsCollection);
        return {
          ...resort,
          conditionRating: dynamicData.rating,
          snowfall24h: dynamicData.snowfall24h,
          temperature: dynamicData.temperature,
          conditions: dynamicData.conditions,
          liftsOpen: dynamicData.liftsOpen,
          liftsTotal: dynamicData.liftsTotal,
          status: dynamicData.status,
        };
      })
    );

    // For map page, return all resorts with dynamic data
    if (allParam === "dynamic") {
      return NextResponse.json(resortsWithDynamicData);
    }

    // Top rated (by condition rating)
    const topRated = [...resortsWithDynamicData]
      .sort((a, b) => (b.conditionRating ?? 0) - (a.conditionRating ?? 0))
      .slice(0, 5);

    // Most snowy (by recent snowfall + snow depth)
    const mostSnowy = [...resortsWithDynamicData]
      .sort((a, b) => {
        const snowScoreA = (a.snowfall24h ?? 0) * 2 + (a.snowDepth ?? 0);
        const snowScoreB = (b.snowfall24h ?? 0) * 2 + (b.snowDepth ?? 0);
        return snowScoreB - snowScoreA;
      })
      .slice(0, 5);

    // Worst conditions (lowest rated)
    const worst = [...resortsWithDynamicData]
      .sort((a, b) => (a.conditionRating ?? 0) - (b.conditionRating ?? 0))
      .slice(0, 5);

    return NextResponse.json({ topRated, mostSnowy, worst });
  } catch (error) {
    console.error("Failed to fetch resorts:", error);
    return NextResponse.json(
      { error: "Failed to fetch resorts" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body: SkiResort = await request.json();
    const collection = await getResortsCollection();

    const existing = await collection.findOne({ id: body.id });
    if (existing) {
      return NextResponse.json(
        { error: "Resort with this ID already exists" },
        { status: 400 }
      );
    }

    await collection.insertOne(body);
    return NextResponse.json(body, { status: 201 });
  } catch (error) {
    console.error("Failed to create resort:", error);
    return NextResponse.json(
      { error: "Failed to create resort" },
      { status: 500 }
    );
  }
}
