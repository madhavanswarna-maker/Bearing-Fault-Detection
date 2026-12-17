const mongoose = require("mongoose");

const bearingHealthSchema = new mongoose.Schema(
    {
        file_name: {
            type: String,
            required: true
        },

        bearing_id: {
            type: String,
            required: true
        },

        source_file: {
            type: String,
            default: ""
        },

        actual_fault: {
            type: String,
            default: ""
        },

        health_stage: {
            type: String,
            default: "Not Available"
        },

        prediction: {
            type: String,
            required: true
        },

        confidence_score: {
            type: Number,
            default: 0
        },

        risk_level: {
            type: String,
            default: "UNKNOWN"
        },

        recommendation: {
            type: String,
            default: ""
        },

        features: {
            Mean: Number,
            Std: Number,
            RMS: Number,
            Abs_Max: Number,
            Peak_to_Peak: Number,
            Kurtosis: Number
        }
    },

    {
        timestamps: true
    }
);

const BearingHealth = mongoose.model(
    "BearingHealth",
    bearingHealthSchema
);

module.exports = BearingHealth;