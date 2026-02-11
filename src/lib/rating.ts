import type { SkiResort } from "./types";
import type { WeatherData } from "./weather";
import type { LiftieData } from "./liftie";

/**
 * Calculate resort rating based on conditions
 *
 * Factors and Weights:
 * - Recent snowfall (3 days): 35% - 0-24"+ mapped to 0-100
 * - Snow depth: 30% - 0-100"+ mapped to 0-100
 * - Lifts open %: 25% - From Liftie API
 * - Sunshine: 10% - Inverse of cloud cover %
 *
 * Final Score: Weighted sum / 20 → round up → rating 1-5
 */
export function calculateRating(
  resort: SkiResort,
  weather: WeatherData,
  liftie: LiftieData | null
): 1 | 2 | 3 | 4 | 5 {
  // Snowfall score: 0-24" mapped to 0-100
  const snowfallScore = Math.min(100, (weather.snowfall3d / 24) * 100);

  // Snow depth score: 0-100" mapped to 0-100
  const snowDepth = resort.snowDepth ?? 50; // Default to 50" if unknown
  const snowDepthScore = Math.min(100, (snowDepth / 100) * 100);

  // Lifts open percentage (from Liftie or resort data)
  const liftsOpen = liftie?.liftsOpen ?? resort.liftsOpen ?? 0;
  const liftsTotal = liftie?.liftsTotal ?? resort.liftsTotal ?? 1;
  const liftsScore = liftsTotal > 0 ? (liftsOpen / liftsTotal) * 100 : 50;

  // Sunshine score: inverse of cloud cover
  const sunshineScore = 100 - weather.cloudCover;

  // Weighted sum
  const weightedSum =
    snowfallScore * 0.35 +
    snowDepthScore * 0.3 +
    liftsScore * 0.25 +
    sunshineScore * 0.1;

  // Divide by 20 and round up to get 1-5 rating
  const rawRating = Math.ceil(weightedSum / 20);

  // Clamp to 1-5 range
  return Math.max(1, Math.min(5, rawRating)) as 1 | 2 | 3 | 4 | 5;
}
