const axios = require("axios");

async function fetchWeather() {
  const { data } = await axios.get("https://api.open-meteo.com/v1/forecast", {
    params: {
      latitude: 36.75,
      longitude: 3.06,
      current: "temperature_2m,relative_humidity_2m",
    },
    timeout: 10000,
  });

  return {
    temperature: data.current.temperature_2m,
    humidity: data.current.relative_humidity_2m,
    timestamp: new Date(),
  };
}

module.exports = fetchWeather;