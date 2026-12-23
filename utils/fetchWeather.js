const axios = require("axios");

async function fetchWeather() {
  const apiKey = process.env.WEATHERAPI_KEY;

  if (!apiKey) {
    throw new Error("WEATHERAPI_KEY is missing");
  }

  const { data } = await axios.get(
    "https://api.weatherapi.com/v1/current.json",
    {
      params: {
        key: apiKey,
        q: "Algiers",
      },
      timeout: 15000,
    }
  );

  return {
    temperature: data.current.temp_c,
    humidity: data.current.humidity,
    timestamp: new Date(),
  };
}

module.exports = fetchWeather;