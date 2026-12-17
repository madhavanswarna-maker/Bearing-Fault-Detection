const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
    {
        // ==========================================
        // MONITORING ID
        // ==========================================

        monitoring_id: {
            type: String,
            required: true,
            unique: true
        },


        // ==========================================
        // PREDICTION
        // ==========================================

        prediction: {
            type: String,
            required: true
        },


        // ==========================================
        // RISK LEVEL
        // ==========================================

        risk_level: {
            type: String,
            required: true
        },


        // ==========================================
        // CONFIDENCE SCORE
        // ==========================================

        confidence_score: {
            type: Number,
            required: true
        },


        // ==========================================
        // RECOMMENDATION
        // ==========================================

        recommendation: {
            type: String,
            required: true
        },


        // ==========================================
        // FEATURES
        // ==========================================

        features: {
            Mean: Number,
            Std: Number,
            RMS: Number,
            Abs_Max: Number,
            Peak_to_Peak: Number,
            Kurtosis: Number
        },


        // ==========================================
        // FEATURE IMPORTANCE
        // ==========================================

        feature_importance: {
            Mean: Number,
            Std: Number,
            RMS: Number,
            Abs_Max: Number,
            Peak_to_Peak: Number,
            Kurtosis: Number
        },


        // ==========================================
        // FAULT EXPLANATION
        // ==========================================

        fault_explanation: {

            summary: {
                type: String
            },

            top_features: [
                {
                    feature: {
                        type: String
                    },

                    importance: {
                        type: Number
                    }
                }
            ]

        },


        // ==========================================
        // MAINTENANCE COST
        // ==========================================

        maintenance_cost: {

            inspection: {
                type: Number,
                default: 0
            },

            replacement: {
                type: Number,
                default: 0
            },

            labour: {
                type: Number,
                default: 0
            },

            total: {
                type: Number,
                default: 0
            }

        },


        // ==========================================
        // MAINTENANCE STATUS
        // ==========================================

        maintenance_status: {

            type: String,

            enum: [
                "Pending",
                "Inspection Completed",
                "Maintenance Completed"
            ],

            default: "Pending"

        }

    },


    {
        timestamps: true
    }

);


const Prediction = mongoose.model(
    "Prediction",
    predictionSchema
);


module.exports = Prediction;