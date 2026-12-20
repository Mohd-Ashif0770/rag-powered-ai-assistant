const getWeather = async (city) => {
  // Step 1: Find city coordinates
  const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");

  geoUrl.searchParams.set("name", city);
  geoUrl.searchParams.set("count", "1");
  geoUrl.searchParams.set("language", "en");
  geoUrl.searchParams.set("format", "json");

  const geoResponse = await fetch(geoUrl);

  if (!geoResponse.ok) {
    throw new Error("Location lookup failed");
  }

  const geoData = await geoResponse.json();

  if (!geoData.results?.length) {
    throw new Error(`City not found: ${city}`);
  }

  const location = geoData.results[0];

  // Step 2: Fetch current weather
  const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");

  weatherUrl.searchParams.set("latitude", location.latitude);
  weatherUrl.searchParams.set("longitude", location.longitude);

  weatherUrl.searchParams.set(
    "current",
    "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
  );

  weatherUrl.searchParams.set("timezone", "auto");

  const weatherResponse = await fetch(weatherUrl);

  if (!weatherResponse.ok) {
    throw new Error("Weather API request failed");
  }

  const weatherData = await weatherResponse.json();

  return {
    location: location.name,
    country: location.country,
    timezone: weatherData.timezone,
    current: weatherData.current,
    units: weatherData.current_units,
  };
};

export default getWeather;
