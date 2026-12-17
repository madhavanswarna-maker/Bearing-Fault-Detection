const BearingHealth = require("../models/BearingHealth");


// ======================================================
// Get Bearing Health Timeline
// ======================================================

const getBearingHealth = async (req, res) => {

    try {

        const records =
            await BearingHealth.find()
                .sort({
                    createdAt: 1
                });

        res.json(records);

    } catch (error) {

        console.error(
            "Bearing Health Error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                error.message ||
                "Failed to fetch bearing health data."
        });
    }
};


module.exports = {
    getBearingHealth
};