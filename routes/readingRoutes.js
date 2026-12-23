const express = require("express");
const Reading = require("../models/Reading");
const fetchWeather = require("../utils/fetchWeather");

const router = express.Router();

// POST /readings/fetch-now : récupérer et stocker une nouvelle mesure
router.post("/readings/fetch-now", async (req, res) => {
  try {
    const data = await fetchWeather();
    const reading = await Reading.create(data);
    res.status(201).json(reading);
  } catch (err) {
    const busy = err.response && err.response.status === 429;
    res.status(busy ? 503 : 500).json({
      error: busy
        ? "The weather service is busy right now. Please try again in a few seconds."
        : err.message,
    });
  }
});

// GET /readings/current : la dernière mesure
router.get("/readings/current", async (req, res) => {
  try {
    const reading = await Reading.findOne().sort({ timestamp: -1 });
    if (!reading) return res.status(404).json({ error: "No reading yet" });
    res.json(reading);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /readings/last24 : mesures des dernières 24 heures
router.get("/readings/last24", async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const readings = await Reading.find({ timestamp: { $gte: since } }).sort({ timestamp: -1 });
    res.json(readings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /readings : toutes les mesures
router.get("/readings", async (req, res) => {
  try {
    const readings = await Reading.find().sort({ timestamp: -1 });
    res.json(readings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /readings/:id : supprimer une mesure
router.delete("/readings/:id", async (req, res) => {
  try {
    const reading = await Reading.findByIdAndDelete(req.params.id);
    if (!reading) return res.status(404).json({ error: "Reading not found" });
    res.json({ message: "Reading deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;