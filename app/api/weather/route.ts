import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const lat = searchParams.get("lat");
    const lng = searchParams.get("lng");

    if (!lat || !lng) {
      return NextResponse.json({ error: "Missing coordinates" }, { status: 400 });
    }

    const apiKey = 
      process.env.OPENWEATHERMAP_API_KEY || 
      process.env.NEXT_PUBLIC_OPENWEATHERMAP_API_KEY;

    // Fallback Mock Weather data if OpenWeatherMap is not configured
    if (!apiKey || apiKey === "your_key" || apiKey.includes("placeholder")) {
      console.warn("OpenWeatherMap API Key is missing. Returning realistic simulated weather.");
      return NextResponse.json(generateMockWeather(parseFloat(lat), parseFloat(lng)));
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${apiKey}&units=metric`;
    const res = await fetch(url);

    if (!res.ok) {
      console.error(`Weather API returned ${res.status}. Falling back to mock data.`);
      return NextResponse.json(generateMockWeather(parseFloat(lat), parseFloat(lng)));
    }

    const data = await res.json();
    const temp = Math.round(data.main?.temp ?? 22);
    const mainCondition = data.weather?.[0]?.main ?? "Clear";
    const description = data.weather?.[0]?.description ?? "clear sky";
    const icon = data.weather?.[0]?.icon ?? "01d";
    const city = data.name ?? "Nearby";

    // Generate weather-aware advice and warnings
    const insights = generateWeatherInsights(temp, mainCondition);

    return NextResponse.json({
      temp,
      description,
      icon,
      city,
      warning: insights.warning,
      bestTime: insights.bestTime,
      adverse: insights.adverse,
    });

  } catch (error: any) {
    console.error("Weather API Route Error:", error);
    return NextResponse.json(generateMockWeather(12.9716, 77.5946)); // Bangalore fallback
  }
}

// Generate weather warnings and timings based on conditions
function generateWeatherInsights(temp: number, mainCondition: string) {
  let warning: string | null = null;
  let bestTime = "Highly recommended to visit now! Weather is pleasant.";
  let adverse = false;

  const condition = mainCondition.toLowerCase();

  if (condition.includes("rain") || condition.includes("drizzle")) {
    warning = "Rain detected nearby. We recommend carrying an umbrella or taking a cab.";
    bestTime = "Best to visit in 2-3 hours after the rain passes, or choose a venue with indoor parking.";
    adverse = true;
  } else if (condition.includes("storm") || condition.includes("thunderstorm")) {
    warning = "Severe thunderstorm alert in this quadrant. Please stay indoors.";
    bestTime = "Postpone travel until evening when storm cells disperse.";
    adverse = true;
  } else if (condition.includes("snow") || temp < 5) {
    warning = "Extreme cold or snow conditions. Layer up before heading out!";
    bestTime = "Mid-afternoon (1:00 PM - 3:00 PM) when daylight provides maximum warmth.";
    adverse = true;
  } else if (temp > 38) {
    warning = "Heatwave warning in effect. High temperatures outside.";
    bestTime = "Early morning or late evening after 6:00 PM to avoid extreme thermal load.";
    adverse = true;
  } else if (condition.includes("clouds")) {
    bestTime = "Great time to visit! Cool temperatures and low glare for screens.";
  }

  return { warning, bestTime, adverse };
}

// Local mock weather generator based on latitude/longitude coordinates (time-dependent)
function generateMockWeather(lat: number, lng: number) {
  const currentHour = new Date().getHours();
  let temp = 24;
  let description = "clear sky";
  let icon = "01d";
  let mainCondition = "Clear";

  // Semi-randomized values based on geographic coordinates to simulate consistency
  const hash = Math.sin(lat) * Math.cos(lng);
  
  if (hash > 0.4) {
    temp = 28 + Math.round(hash * 4);
    description = "few clouds";
    icon = "02d";
    mainCondition = "Clouds";
  } else if (hash < -0.4) {
    temp = 18 + Math.round(hash * 3);
    description = "light rain";
    icon = "10d";
    mainCondition = "Rain";
  } else {
    temp = 22 + Math.round(hash * 5);
  }

  // Adjust temp for night
  if (currentHour < 6 || currentHour > 19) {
    temp -= 5;
    if (icon.endsWith("d")) icon = icon.replace("d", "n");
  }

  const insights = generateWeatherInsights(temp, mainCondition);

  return {
    temp,
    description,
    icon,
    city: "Local District",
    warning: insights.warning,
    bestTime: insights.bestTime,
    adverse: insights.adverse,
  };
}
