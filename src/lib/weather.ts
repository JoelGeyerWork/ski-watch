export type WeatherData = {
  snowfall24h: number; // in inches (yesterday's snowfall)
  snowfall3d: number; // in inches
  cloudCover: number; // percentage 0-100
  temperature: number; // in Fahrenheit
  conditions: "Sunny" | "Partly Cloudy" | "Cloudy" | "Overcast";
};

type OpenMeteoResponse = {
  current: {
    cloud_cover: number;
    temperature_2m: number;
  };
  daily: {
    snowfall_sum: number[]; // cm values for past 3 days + today
  };
};

function getConditions(cloudCover: number): WeatherData["conditions"] {
  if (cloudCover < 20) return "Sunny";
  if (cloudCover < 50) return "Partly Cloudy";
  if (cloudCover < 80) return "Cloudy";
  return "Overcast";
}

export async function fetchWeatherData(
  latitude: number,
  longitude: number
): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=cloud_cover,temperature_2m&daily=snowfall_sum&past_days=3&forecast_days=1&timezone=auto&temperature_unit=fahrenheit`;

  const response = await fetch(url, { next: { revalidate: 3600 } });

  if (!response.ok) {
    throw new Error(`Weather API error: ${response.status}`);
  }

  const data: OpenMeteoResponse = await response.json();

  // API returns cm, convert to inches (1 cm = 0.393701 inches)
  // Array is [3 days ago, 2 days ago, yesterday, today]
  const pastDays = data.daily.snowfall_sum.slice(0, 3);

  // 24h snowfall is yesterday's value (last of the past 3 days)
  const snowfall24hCm = pastDays[2] || 0;
  const snowfall24h = Math.round(snowfall24hCm * 0.393701 * 10) / 10;

  // Sum up past 3 days of snowfall
  const snowfall3dCm = pastDays.reduce((sum, val) => sum + (val || 0), 0);
  const snowfall3d = snowfall3dCm * 0.393701;

  return {
    snowfall24h,
    snowfall3d,
    cloudCover: data.current.cloud_cover,
    temperature: Math.round(data.current.temperature_2m),
    conditions: getConditions(data.current.cloud_cover),
  };
}
