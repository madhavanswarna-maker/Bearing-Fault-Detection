const express = require("express");

const {
    getBearingHealth
} = require(
    "../controllers/bearingHealthController"
);

const router = express.Router();


// ======================================================
// Get Bearing Health Timeline
// ======================================================

router.get(
    "/bearing-health",
    getBearingHealth
);


module.exports = router;