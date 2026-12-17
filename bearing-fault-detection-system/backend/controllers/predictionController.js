const axios = require("axios");

const Prediction = require("../models/Prediction");


// =====================================================
// EMAIL ALERT
// =====================================================

const {
    sendHighRiskAlert,
    sendMaintenanceCompletedEmail
} = require("../utils/emailAlert");


// =====================================================
// MAINTENANCE COST ESTIMATION
// =====================================================

const COST_ESTIMATES = {

    "Healthy": {
        inspection: 0,
        replacement: 0,
        labour: 0,
        total: 0
    },

    "Inner Race Fault": {
        inspection: 1000,
        replacement: 4500,
        labour: 1500,
        total: 7000
    },

    "Outer Race Fault": {
        inspection: 1000,
        replacement: 6000,
        labour: 1500,
        total: 8500
    },

    "Ball Fault": {
        inspection: 1000,
        replacement: 4000,
        labour: 1500,
        total: 6500
    },

    "Cage Fault": {
        inspection: 1000,
        replacement: 5000,
        labour: 1500,
        total: 7500
    }

};


// =====================================================
// GET MAINTENANCE COST
// =====================================================

const getMaintenanceCost = (prediction) => {

    return (
        COST_ESTIMATES[prediction] ||
        {
            inspection: 0,
            replacement: 0,
            labour: 0,
            total: 0
        }
    );

};


// =====================================================
// GENERATE MONITORING ID
// =====================================================

const generateMonitoringId = async () => {

    const count =
        await Prediction.countDocuments();

    const nextNumber =
        count + 1;

    return `MON-${String(nextNumber).padStart(3, "0")}`;

};


// =====================================================
// PREDICT BEARING
// =====================================================

const predictBearing = async (req, res) => {

    try {

        const data = req.body;


        // ==========================================
        // SEND DATA TO FLASK ML SERVER
        // ==========================================

        const flaskResponse = await axios.post(
            "http://127.0.0.1:5001/predict",
            data
        );


        // ==========================================
        // GET PREDICTION RESULT
        // ==========================================

        const prediction =
            flaskResponse.data.prediction;

        const confidence_score =
            flaskResponse.data.confidence_score;

        const risk_level =
            flaskResponse.data.risk_level;

        const recommendation =
            flaskResponse.data.recommendation;


        // ==========================================
        // GET FEATURE IMPORTANCE
        // ==========================================

        const feature_importance =
            flaskResponse.data.feature_importance;


        // ==========================================
        // GET FAULT EXPLANATION
        // ==========================================

        const fault_explanation =
            flaskResponse.data.fault_explanation;


        // ==========================================
        // GENERATE MONITORING ID
        // ==========================================

        const monitoring_id =
            await generateMonitoringId();


        // ==========================================
        // CALCULATE MAINTENANCE COST
        // ==========================================

        const maintenance_cost =
            getMaintenanceCost(prediction);


        console.log(
            "Maintenance Cost:",
            maintenance_cost
        );


        // ==========================================
        // SAVE PREDICTION TO MONGODB
        // ==========================================

        const newPrediction =
            await Prediction.create({

                monitoring_id:

                    monitoring_id,


                prediction:

                    prediction,


                confidence_score:

                    confidence_score,


                risk_level:

                    risk_level,


                recommendation:

                    recommendation,


                // ==================================
                // INPUT FEATURES
                // ==================================

                features: {

                    Mean:
                        data.Mean,

                    Std:
                        data.Std,

                    RMS:
                        data.RMS,

                    Abs_Max:
                        data.Abs_Max,

                    Peak_to_Peak:
                        data.Peak_to_Peak,

                    Kurtosis:
                        data.Kurtosis

                },


                // ==================================
                // FEATURE IMPORTANCE
                // ==================================

                feature_importance:

                    feature_importance,


                // ==================================
                // FAULT EXPLANATION
                // ==================================

                fault_explanation:

                    fault_explanation,


                // ==================================
                // MAINTENANCE COST
                // ==================================

                maintenance_cost:

                    maintenance_cost,


                // ==================================
                // MAINTENANCE STATUS
                // ==================================

                maintenance_status:

                    "Pending"

            });


        // ==========================================
        // FIND TOP CONTRIBUTING FEATURE
        // ==========================================

        let topFeature =
            "Not Available";


        if (
            fault_explanation &&
            fault_explanation.top_features &&
            fault_explanation.top_features.length > 0
        ) {

            topFeature =
                fault_explanation
                    .top_features[0]
                    .feature;

        }

        else if (
            feature_importance &&
            typeof feature_importance === "object"
        ) {

            const entries =
                Object.entries(
                    feature_importance
                );


            if (entries.length > 0) {

                entries.sort(
                    (a, b) => b[1] - a[1]
                );


                topFeature =
                    entries[0][0];

            }

        }


        // ==========================================
        // MAINTENANCE DEADLINE
        // ==========================================

        let maintenanceDeadline =
            "Continue monitoring";


        let systemAction =
            "Continue monitoring the bearing.";


        if (risk_level === "HIGH") {

            maintenanceDeadline =
                "Within 1 day";


            systemAction =
                "Immediate inspection required";

        }

        else if (risk_level === "MEDIUM") {

            maintenanceDeadline =
                "Within 7 days";


            systemAction =
                "Schedule bearing inspection";

        }


        // ==========================================
        // SEND HIGH RISK EMAIL ALERT
        // ==========================================

        if (risk_level === "HIGH") {

            try {

                await sendHighRiskAlert({

                    monitoringId:
                        monitoring_id,

                    prediction:
                        prediction,

                    confidence:
                        confidence_score,

                    riskLevel:
                        risk_level,

                    recommendation:
                        recommendation,

                    maintenanceDeadline:
                        maintenanceDeadline,

                    predictionTime:
                        newPrediction.createdAt,

                    features:
                        newPrediction.features,

                    topFeature:
                        topFeature,

                    systemAction:
                        systemAction,

                    maintenanceCost:
                        maintenance_cost

                });


                console.log(
                    "================================"
                );

                console.log(
                    "HIGH RISK EMAIL SENT SUCCESSFULLY"
                );

                console.log(
                    "Monitoring ID:",
                    monitoring_id
                );

                console.log(
                    "Maintenance Cost:",
                    maintenance_cost.total
                );

                console.log(
                    "================================"
                );

            }

            catch (emailError) {

                console.error(
                    "HIGH RISK EMAIL FAILED:",
                    emailError.message
                );

            }

        }


        // ==========================================
        // SEND RESULT TO REACT
        // ==========================================

        res.json({

            prediction:

                prediction,


            confidence_score:

                confidence_score,


            risk_level:

                risk_level,


            recommendation:

                recommendation,


            feature_importance:

                feature_importance,


            fault_explanation:

                fault_explanation,


            maintenance_cost:

                maintenance_cost,


            history_id:

                newPrediction._id,


            monitoring_id:

                monitoring_id

        });

    }


    catch (error) {

        console.error(
            "Prediction Error:",
            error
        );


        res.status(500).json({

            error:
                error.message

        });

    }

};


// =====================================================
// GET PREDICTION HISTORY
// =====================================================

const getPredictionHistory = async (req, res) => {

    try {

        const history =
            await Prediction
                .find()
                .sort({
                    createdAt: -1
                });


        res.json(history);

    }


    catch (error) {

        console.error(
            "History Error:",
            error.message
        );


        res.status(500).json({

            error:
                "Unable to fetch prediction history"

        });

    }

};


// =====================================================
// GET FAULT TREND
// =====================================================

const getFaultTrend = async (req, res) => {

    try {

        const trend =
            await Prediction.aggregate([

                {

                    $group: {

                        _id: {

                            $dateToString: {

                                format:
                                    "%Y-%m-%d",

                                date:
                                    "$createdAt"

                            }

                        },

                        count: {

                            $sum: 1

                        }

                    }

                },


                {

                    $sort: {

                        _id: 1

                    }

                },


                {

                    $project: {

                        _id: 0,

                        date:
                            "$_id",

                        count: 1

                    }

                }

            ]);


        res.json(trend);

    }


    catch (error) {

        console.error(
            "Fault Trend Error:",
            error.message
        );


        res.status(500).json({

            error:
                "Unable to fetch fault trend"

        });

    }

};


// =====================================================
// UPDATE MAINTENANCE STATUS
// =====================================================

const updateMaintenanceStatus = async (req, res) => {

    try {

        console.log(
            "================================"
        );

        console.log(
            "MAINTENANCE UPDATE REQUEST"
        );

        console.log(
            "ID:",
            req.params.id
        );

        console.log(
            "BODY:",
            req.body
        );

        console.log(
            "================================"
        );


        const { id } =
            req.params;


        const { maintenance_status } =
            req.body;


        // ==========================================
        // CHECK ID
        // ==========================================

        if (!id) {

            return res.status(400).json({

                error:
                    "Prediction ID is missing"

            });

        }


        // ==========================================
        // CHECK STATUS
        // ==========================================

        if (!maintenance_status) {

            return res.status(400).json({

                error:
                    "Maintenance status is missing"

            });

        }


        // ==========================================
        // ALLOWED STATUSES
        // ==========================================

        const allowedStatuses = [

            "Pending",

            "Inspection Completed",

            "Maintenance Completed"

        ];


        if (
            !allowedStatuses.includes(
                maintenance_status
            )
        ) {

            return res.status(400).json({

                error:
                    "Invalid maintenance status"

            });

        }


        // ==========================================
        // GET EXISTING PREDICTION
        // ==========================================

        const existingPrediction =
            await Prediction.findById(id);


        if (!existingPrediction) {

            return res.status(404).json({

                error:
                    "Prediction not found"

            });

        }


        // ==========================================
        // CHECK PREVIOUS STATUS
        // ==========================================

        const previousStatus =
            existingPrediction.maintenance_status;


        // ==========================================
        // UPDATE DATABASE
        // ==========================================

        const updatedPrediction =
            await Prediction.findByIdAndUpdate(

                id,

                {

                    maintenance_status:
                        maintenance_status

                },

                {

                    new: true,

                    runValidators: true

                }

            );


        console.log(
            "Maintenance updated:",
            updatedPrediction.maintenance_status
        );


        // ==========================================
        // SEND COMPLETION EMAIL
        // ONLY FIRST TIME
        // ==========================================

        if (

            maintenance_status ===
                "Maintenance Completed"

            &&

            previousStatus !==
                "Maintenance Completed"

        ) {


            console.log(
                "================================"
            );


            console.log(
                "MAINTENANCE COMPLETED DETECTED"
            );


            console.log(
                "Preparing completion email..."
            );


            console.log(
                "Monitoring ID:",
                updatedPrediction.monitoring_id
            );


            console.log(
                "================================"
            );


            try {


                // ----------------------------------
                // FIND TOP CONTRIBUTING FEATURE
                // ----------------------------------

                let topFeature =
                    "Not Available";


                if (
                    updatedPrediction
                        .fault_explanation &&

                    updatedPrediction
                        .fault_explanation
                        .top_features &&

                    updatedPrediction
                        .fault_explanation
                        .top_features
                        .length > 0
                ) {


                    topFeature =
                        updatedPrediction
                            .fault_explanation
                            .top_features[0]
                            .feature;

                }


                else if (
                    updatedPrediction
                        .feature_importance &&

                    typeof updatedPrediction
                        .feature_importance ===
                        "object"
                ) {


                    const entries =
                        Object.entries(
                            updatedPrediction
                                .feature_importance
                        );


                    if (entries.length > 0) {


                        entries.sort(
                            (a, b) => b[1] - a[1]
                        );


                        topFeature =
                            entries[0][0];

                    }

                }


                // ----------------------------------
                // SEND COMPLETION EMAIL
                // ----------------------------------

                await sendMaintenanceCompletedEmail({

                    monitoringId:

                        updatedPrediction
                            .monitoring_id,


                    prediction:

                        updatedPrediction
                            .prediction,


                    confidence:

                        updatedPrediction
                            .confidence_score,


                    riskLevel:

                        updatedPrediction
                            .risk_level,


                    recommendation:

                        updatedPrediction
                            .recommendation,


                    features:

                        updatedPrediction
                            .features,


                    topFeature:

                        topFeature,


                    predictionTime:

                        updatedPrediction
                            .createdAt,


                    completedTime:

                        new Date(),


                    maintenanceCost:

                        updatedPrediction
                            .maintenance_cost

                });


                console.log(
                    "================================"
                );


                console.log(
                    "MAINTENANCE COMPLETION EMAIL SENT"
                );


                console.log(
                    "Monitoring ID:",
                    updatedPrediction
                        .monitoring_id
                );


                console.log(
                    "Maintenance Cost:",
                    updatedPrediction
                        .maintenance_cost
                        ?.total
                );


                console.log(
                    "================================"
                );

            }


            catch (emailError) {

                console.error(
                    "================================"
                );


                console.error(
                    "MAINTENANCE COMPLETION EMAIL FAILED"
                );


                console.error(
                    emailError.message
                );


                console.error(
                    "================================"
                );

            }

        }


        else if (

            maintenance_status ===
                "Maintenance Completed"

            &&

            previousStatus ===
                "Maintenance Completed"

        ) {


            console.log(
                "Completion email already sent. Duplicate email prevented."
            );

        }


        // ==========================================
        // RESPONSE
        // ==========================================

        res.json({

            success:
                true,


            maintenance_status:

                updatedPrediction
                    .maintenance_status,


            monitoring_id:

                updatedPrediction
                    .monitoring_id,


            maintenance_cost:

                updatedPrediction
                    .maintenance_cost

        });

    }


    catch (error) {

        console.error(
            "================================"
        );


        console.error(
            "MAINTENANCE UPDATE ERROR:"
        );


        console.error(
            error
        );


        console.error(
            "================================"
        );


        res.status(500).json({

            error:
                error.message

        });

    }

};


// =====================================================
// EXPORT
// =====================================================

module.exports = {

    predictBearing,

    getPredictionHistory,

    getFaultTrend,

    updateMaintenanceStatus

};