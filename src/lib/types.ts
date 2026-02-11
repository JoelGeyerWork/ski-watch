export type SkiResort = {
  // Core fields (admin-provided)
  id: string;
  name: string;
  location: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  // Dynamic fields (fetched from APIs)
  snowDepth?: number; // Manual for now, could be automated later
  liftsOpen?: number; // From Liftie
  liftsTotal?: number; // From Liftie
  status?: "Open" | "Closed"; // From Liftie
  snowfall24h?: number; // From Open-Meteo
  temperature?: number; // From Open-Meteo (Fahrenheit)
  conditions?: "Sunny" | "Partly Cloudy" | "Cloudy" | "Overcast"; // From Open-Meteo
  conditionRating?: 1 | 2 | 3 | 4 | 5; // Calculated
};
