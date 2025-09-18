require("dotenv").config()
const express = require("express")
const axios = require("axios")
const cors = require("cors")

const app = express()
const PORT = process.env.PORT || 3001

// Configure CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
)

app.use(express.json())

// Weather API endpoint
app.get("/api/weather", async (req, res) => {
  try {
    const { city } = req.query

    if (!city) {
      return res.status(400).json({
        error: "City parameter is required",
      })
    }

    const apiKey = process.env.OPENWEATHER_API_KEY
    if (!apiKey) {
      return res.status(500).json({
        error: "OpenWeather API key not configured",
      })
    }

    const weatherUrl = `http://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`

    const response = await axios.get(weatherUrl)

    res.json(response.data)
  } catch (error) {
    console.error("Weather API Error:", error.message)

    if (error.response) {
      // OpenWeatherMap API error
      res.status(error.response.status).json({
        error: error.response.data.message || "Weather data not found",
      })
    } else {
      // Network or other error
      res.status(500).json({
        error: "Failed to fetch weather data",
      })
    }
  }
})

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(`Weather backend server running on port ${PORT}`)
})
