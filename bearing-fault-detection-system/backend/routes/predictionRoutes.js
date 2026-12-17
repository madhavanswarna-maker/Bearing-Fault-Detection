const express = require("express");

const router = express.Router();


const {

    predictBearing,

    getPredictionHistory,

    getFaultTrend,

    updateMaintenanceStatus

} = require("../controllers/predictionController");



// =====================================================
// Prediction
// =====================================================

router.post(
    "/predict",
    predictBearing
);



// =====================================================
// Prediction History
// =====================================================

router.get(
    "/history",
    getPredictionHistory
);



// =====================================================
// Fault Trend
// =====================================================

router.get(
    "/fault-trend",
    getFaultTrend
);



// =====================================================
// Update Maintenance Status
// =====================================================

router.put(
    "/maintenance/:id",
    updateMaintenanceStatus
);



module.exports = router;