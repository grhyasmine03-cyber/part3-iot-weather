const axios = require("axios");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWeather(retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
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
    } catch (err) {
      const status = err.response && err.response.status;
      const retryable = status === 429 || status >= 500 || !err.response;
      if (!retryable || attempt === retries) throw err;
      await sleep(1000 * attempt); // attend 1 s, puis 2 s
    }
  }
}

module.exports = fetchWeather;