const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const predictionRoutes = require("./routes/predictionRoutes");
const datasetRoutes = require("./routes/datasetRoutes");
const bearingHealthRoutes =
    require("./routes/bearingHealthRoutes");
const app = express();

app.use(cors());
app.use(express.json());


// MongoDB Atlas Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Atlas Connected Successfully");
    })
    .catch((error) => {
        console.log("MongoDB Connection Failed");
        console.log(error.message);
    });


// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Bearing Fault Detection Backend is running"
    });
});
app.get("/api/status", (req, res) => {
    res.json({
        status: "active",
        message: "Backend API is running"
    });
});


// Prediction routes
app.use("/api", predictionRoutes);
app.use("/api/dataset", datasetRoutes);
app.use(
    "/api",
    bearingHealthRoutes
);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
});