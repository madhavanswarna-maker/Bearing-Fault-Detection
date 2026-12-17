const fs = require("fs");
const path = require("path");
const axios = require("axios");

const BearingHealth = require("../models/BearingHealth");


// ======================================================
// Required ML features
// ======================================================

const FEATURE_COLUMNS = [
    "Mean",
    "Std",
    "RMS",
    "Abs_Max",
    "Peak_to_Peak",
    "Kurtosis"
];


// ======================================================
// CSV parser
// Handles quoted and unquoted CSV values
// ======================================================

function parseCSVLine(line) {

    const values = [];
    let current = "";
    let insideQuotes = false;

    for (let i = 0; i < line.length; i++) {

        const char = line[i];

        if (char === '"') {

            if (
                insideQuotes &&
                line[i + 1] === '"'
            ) {
                current += '"';
                i++;
            } else {
                insideQuotes = !insideQuotes;
            }

        } else if (
            char === "," &&
            !insideQuotes
        ) {

            values.push(
                current
                    .trim()
                    .replace(/^"(.*)"$/, "$1")
                    .trim()
            );

            current = "";

        } else {

            current += char;
        }
    }

    values.push(
        current
            .trim()
            .replace(/^"(.*)"$/, "$1")
            .trim()
    );

    return values;
}


// ======================================================
// Get column index
// ======================================================

function getColumnIndex(
    headers,
    columnName
) {

    return headers.findIndex(
        header =>
            String(header)
                .trim()
                .toLowerCase() ===
            String(columnName)
                .trim()
                .toLowerCase()
    );
}


// ======================================================
// Get value from row
// ======================================================

function getColumnValue(
    headers,
    values,
    columnName
) {

    const index =
        getColumnIndex(
            headers,
            columnName
        );

    if (
        index === -1 ||
        values[index] === undefined
    ) {
        return "";
    }

    return String(
        values[index]
    )
        .trim()
        .replace(/^"(.*)"$/, "$1")
        .trim();
}


// ======================================================
// Upload Dataset
// ======================================================

const uploadDataset = async (req, res) => {

    console.log("================================");
    console.log("DATASET UPLOAD STARTED");
    console.log(
        "FILES:",
        req.files?.length
    );
    console.log("================================");

    const uploadedFiles =
        req.files || [];

    const allPredictions = [];

    let totalRecords = 0;
    let invalidRecords = 0;


    try {

        // ==============================================
        // No files
        // ==============================================

        if (
            uploadedFiles.length === 0
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Please select at least one CSV file."
            });
        }


        // ==============================================
        // Process each file
        // ==============================================

        for (
            const file of uploadedFiles
        ) {

            const filePath =
                file.path;

            const extension =
                path.extname(
                    file.originalname
                ).toLowerCase();


            // ==========================================
            // Only CSV
            // ==========================================

            if (
                extension !== ".csv"
            ) {

                invalidRecords++;

                continue;
            }


            // ==========================================
            // Read CSV
            // ==========================================

            const csvText =
                fs.readFileSync(
                    filePath,
                    "utf8"
                );


            const lines =
                csvText
                    .split(/\r?\n/)
                    .filter(
                        line =>
                            line.trim() !== ""
                    );


            if (
                lines.length < 2
            ) {
                continue;
            }


            // ==========================================
            // Headers
            // ==========================================

            const headers =
                parseCSVLine(
                    lines[0]
                );


            console.log(
                "HEADERS:",
                headers
            );


            // ==========================================
            // Check required ML features
            // ==========================================

            const missingFeatures =
                FEATURE_COLUMNS.filter(
                    feature =>
                        getColumnIndex(
                            headers,
                            feature
                        ) === -1
                );


            if (
                missingFeatures.length > 0
            ) {

                console.log(
                    `Skipping ${file.originalname}: missing ${missingFeatures.join(", ")}`
                );

                invalidRecords++;

                continue;
            }


            // ==========================================
            // Maximum 1000 rows per file
            // ==========================================

            const rows =
                lines.slice(
                    1,
                    1001
                );


            totalRecords +=
                rows.length;


            // ==========================================
            // Process every row
            // ==========================================

            for (
                let rowIndex = 0;
                rowIndex < rows.length;
                rowIndex++
            ) {

                const values =
                    parseCSVLine(
                        rows[rowIndex]
                    );


                // ======================================
                // Extract dataset information FIRST
                // ======================================

                let bearingId =
    getColumnValue(
        headers,
        values,
        "Bearing_ID"
    );

// If Bearing_ID is empty, derive it from Source_File
if (!bearingId) {

    const sourceName =
        getColumnValue(
            headers,
            values,
            "Source_File"
        );

    if (sourceName) {

        bearingId =
            sourceName
                .replace(/\.csv$/i, "")
                .replace(/_features$/i, "")
                .trim();
    }
}

// Final fallback: derive from uploaded filename
if (!bearingId) {

    bearingId =
        file.originalname
            .replace(/\.csv$/i, "")
            .replace(/_features$/i, "")
            .trim();
}

                const sourceFile =
                    getColumnValue(
                        headers,
                        values,
                        "Source_File"
                    );

                const actualFault =
                    getColumnValue(
                        headers,
                        values,
                        "Fault_Type"
                    );
const healthStage =
    getColumnValue(
        headers,
        values,
        "Health_Stage"
    ) || "Not Available";
                

                const windowId =
                    getColumnValue(
                        headers,
                        values,
                        "Window_ID"
                    ) ||
                    rowIndex + 1;


                // ======================================
                // Debug
                // ======================================

                if (rowIndex === 0) {

                    console.log(
                        "FIRST ROW VALUES:",
                        values
                    );

                    console.log(
                        "BEARING ID:",
                        bearingId
                    );

                    console.log(
                        "HEALTH STAGE:",
                        healthStage
                    );
                }


                // ======================================
                // Extract ML features
                // ======================================

                const features = {

                    Mean:
                        Number(
                            getColumnValue(
                                headers,
                                values,
                                "Mean"
                            )
                        ),

                    Std:
                        Number(
                            getColumnValue(
                                headers,
                                values,
                                "Std"
                            )
                        ),

                    RMS:
                        Number(
                            getColumnValue(
                                headers,
                                values,
                                "RMS"
                            )
                        ),

                    Abs_Max:
                        Number(
                            getColumnValue(
                                headers,
                                values,
                                "Abs_Max"
                            )
                        ),

                    Peak_to_Peak:
                        Number(
                            getColumnValue(
                                headers,
                                values,
                                "Peak_to_Peak"
                            )
                        ),

                    Kurtosis:
                        Number(
                            getColumnValue(
                                headers,
                                values,
                                "Kurtosis"
                            )
                        )
                };


                // ======================================
                // Validate features
                // ======================================

                const valid =
                    Object.values(features)
                        .every(
                            value =>
                                Number.isFinite(
                                    value
                                )
                        );


                if (!valid) {

                    invalidRecords++;

                    continue;
                }


                try {

                    // ==================================
                    // Send data to Flask ML API
                    // ==================================

                    const flaskResponse =
                        await axios.post(
                            "http://127.0.0.1:5001/predict",
                            features
                        );


                    const prediction =
                        flaskResponse.data;


                    // ==================================
                    // Create result object
                    // ==================================

                    const resultItem = {

                        file_name:
                            file.originalname,

                        window_id:
                            windowId,

                        bearing_id:
                            bearingId,

                        source_file:
                            sourceFile,

                        actual_fault:
                            actualFault,

                        health_stage:
                            healthStage,

                        prediction:
                            prediction.prediction ||
                            "Unknown",

                        confidence_score:
                            prediction.confidence_score ||
                            0,

                        risk_level:
                            prediction.risk_level ||
                            "UNKNOWN",

                        recommendation:
                            prediction.recommendation ||
                            "No recommendation available.",

                        feature_importance:
                            prediction.feature_importance ||
                            {},

                        features
                    };


                    // ==================================
                    // Add to response results
                    // ==================================

                    allPredictions.push(
                        resultItem
                    );


                    // ==================================
                    // Save Bearing Health
                    // ==================================

                    if (
                        bearingId
                    ) {

                        try {

                            const healthRecord =
                                await BearingHealth.create({

                                    file_name:
                                        resultItem.file_name,

                                    bearing_id:
                                        resultItem.bearing_id,

                                    source_file:
                                        resultItem.source_file,

                                    actual_fault:
                                        resultItem.actual_fault,

                                    health_stage:
                                        resultItem.health_stage,

                                    prediction:
                                        resultItem.prediction,

                                    confidence_score:
                                        resultItem.confidence_score,

                                    risk_level:
                                        resultItem.risk_level,

                                    recommendation:
                                        resultItem.recommendation,

                                    features:
                                        resultItem.features
                                });


                            console.log(
                                "BearingHealth SAVED:",
                                healthRecord._id,
                                healthRecord.bearing_id,
                                healthRecord.health_stage
                            );

                        } catch (
                            saveError
                        ) {

                            console.error(
                                "BearingHealth SAVE ERROR:",
                                saveError.message
                            );
                        }

                    } else {

                        console.log(
                            "BearingHealth NOT SAVED - Missing:",
                            {
                                bearingId,
                                healthStage
                            }
                        );
                    }


                } catch (
                    mlError
                ) {

                    console.error(
                        `ML error in ${file.originalname}, row ${rowIndex + 1}:`,
                        mlError.message
                    );

                    invalidRecords++;
                }
            }
        }


        // ==================================================
        // Fault Distribution
        // ==================================================

        const faultDistribution = {};


        allPredictions.forEach(
            item => {

                const fault =
                    item.prediction;

                faultDistribution[fault] =
                    (
                        faultDistribution[fault] ||
                        0
                    ) + 1;
            }
        );


        // ==================================================
        // Risk Distribution
        // ==================================================

        const riskDistribution = {};


        allPredictions.forEach(
            item => {

                const risk =
                    String(
                        item.risk_level
                    ).toUpperCase();

                riskDistribution[risk] =
                    (
                        riskDistribution[risk] ||
                        0
                    ) + 1;
            }
        );


        // ==================================================
        // File Distribution
        // ==================================================

        const fileDistribution = {};


        allPredictions.forEach(
            item => {

                if (
                    !fileDistribution[
                        item.file_name
                    ]
                ) {

                    fileDistribution[
                        item.file_name
                    ] = 0;
                }

                fileDistribution[
                    item.file_name
                ]++;
            }
        );


        // ==================================================
        // Recommendations
        // ==================================================

        const recommendations = {

            HIGH:
                "Immediate maintenance inspection is recommended.",

            MEDIUM:
                "Schedule maintenance and monitor the bearing condition.",

            LOW:
                "Bearing condition is normal. Continue regular monitoring.",

            UNKNOWN:
                "Check the ML prediction service."
        };


        // ==================================================
        // Final Response
        // ==================================================

        return res.json({

            success: true,

            total_files:
                uploadedFiles.length,

            total_records:
                totalRecords,

            successfully_analyzed:
                allPredictions.length,

            invalid_records:
                invalidRecords,

            total_predictions:
                allPredictions.length,

            file_distribution:
                fileDistribution,

            fault_distribution:
                faultDistribution,

            risk_distribution:
                riskDistribution,

            recommendations,

            results:
                allPredictions.slice(
                    0,
                    100
                )
        });


    } catch (
        error
    ) {

        console.error(
            "Dataset processing error:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                error.message ||
                "Dataset processing failed."
        });


    } finally {

        // ==============================================
        // Delete uploaded temporary files
        // ==============================================

        uploadedFiles.forEach(
            file => {

                if (
                    file.path &&
                    fs.existsSync(
                        file.path
                    )
                ) {

                    fs.unlinkSync(
                        file.path
                    );
                }
            }
        );
    }
};


// ======================================================
// Export
// ======================================================

module.exports = {
    uploadDataset
};