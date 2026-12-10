require("dotenv").config();
const Event = require("./models/Event");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) =>
  res.json({ status: "ok", app: "EventHub API" }),
);
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/events", require("./routes/eventRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));

const PORT = process.env.PORT || 5000;
connectDB()
  .then(async () => {
    console.log("EVENT COLLECTION:", Event.collection.name);
    console.log("EVENT COUNT:", await Event.countDocuments());

    app.listen(PORT, () => console.log(`EventHub API running on port ${PORT}`));
  })
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
