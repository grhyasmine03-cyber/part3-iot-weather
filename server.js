const express = require("express");
const mongoose = require("mongoose");
const fetchWeather = require("./utils/fetchWeather");
const Reading = require("./models/Reading");
const readingRoutes = require("./routes/readingRoutes");

const app = express();

app.use(express.json());
app.use(express.static("public"));
app.use("/api", readingRoutes);

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/WeatherDB";
const PORT = process.env.PORT || 3000;

async function fetchAndStore() {
  try {
    const data = await fetchWeather();
    await Reading.create(data);
    console.log(`Reading stored: ${data.temperature}°C, ${data.humidity}%`);
  } catch (err) {
    console.error("Auto fetch error:", err.message);
  }
}

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    fetchAndStore(); // une mesure dès le démarrage
    setInterval(fetchAndStore, 60 * 60 * 1000); // puis toutes les heures
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.error("MongoDB connection error:", err));