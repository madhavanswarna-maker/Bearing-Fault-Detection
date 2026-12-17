const nodemailer = require("nodemailer");


// =====================================================
// GMAIL TRANSPORTER
// =====================================================

const transporter = nodemailer.createTransport({

    service: "gmail",

    auth: {

        user:
            process.env.ALERT_EMAIL,

        pass:
            process.env.ALERT_EMAIL_PASSWORD

    }

});


// =====================================================
// FORMAT CURRENCY
// =====================================================

const formatCurrency = (value) => {

    if (
        value === undefined ||
        value === null
    ) {
        return "₹0";
    }

    return `₹${Number(value).toLocaleString("en-IN")}`;

};


// =====================================================
// HIGH RISK EMAIL
// =====================================================

const sendHighRiskAlert = async ({

    monitoringId,

    prediction,

    confidence,

    riskLevel,

    recommendation,

    maintenanceDeadline,

    predictionTime,

    features,

    topFeature,

    systemAction,

    maintenanceCost

}) => {


    const mailOptions = {

        from:
            process.env.ALERT_EMAIL,

        to:
            process.env.ALERT_RECEIVER,

        subject:
            `⚠️ HIGH RISK - Bearing Fault Detected`,

        html: `

        <div style="
            font-family: Arial, sans-serif;
            max-width: 700px;
            margin: auto;
            padding: 25px;
            border: 1px solid #ddd;
            border-radius: 12px;
            background-color: #ffffff;
        ">

            <h2 style="text-align:center;">
                ⚠️ Bearing Fault Detection Alert
            </h2>


            <p>
                A <strong>HIGH RISK</strong> bearing condition
                has been detected by the
                Bearing Fault Detection and Maintenance
                Recommendation System.
            </p>


            <hr>


            <h3>🔧 Monitoring Details</h3>


            <table
                cellpadding="8"
                cellspacing="0"
                width="100%"
            >

                <tr>
                    <td>
                        <strong>Monitoring ID</strong>
                    </td>

                    <td>
                        ${monitoringId}
                    </td>
                </tr>


                <tr>
                    <td>
                        <strong>Fault Type</strong>
                    </td>

                    <td>
                        ${prediction}
                    </td>
                </tr>


                <tr>
                    <td>
                        <strong>Confidence</strong>
                    </td>

                    <td>
                        ${confidence}%
                    </td>
                </tr>


                <tr>
                    <td>
                        <strong>Risk Level</strong>
                    </td>

                    <td>
                        <strong>${riskLevel}</strong>
                    </td>
                </tr>

            </table>


            <hr>


            <h3>📊 Feature Values</h3>


            <table
                cellpadding="8"
                cellspacing="0"
                width="100%"
            >

                <tr>
                    <td><strong>Mean</strong></td>
                    <td>${features?.Mean ?? "N/A"}</td>
                </tr>

                <tr>
                    <td><strong>Std</strong></td>
                    <td>${features?.Std ?? "N/A"}</td>
                </tr>

                <tr>
                    <td><strong>RMS</strong></td>
                    <td>${features?.RMS ?? "N/A"}</td>
                </tr>

                <tr>
                    <td><strong>Abs Max</strong></td>
                    <td>${features?.Abs_Max ?? "N/A"}</td>
                </tr>

                <tr>
                    <td>
                        <strong>Peak-to-Peak</strong>
                    </td>

                    <td>
                        ${features?.Peak_to_Peak ?? "N/A"}
                    </td>
                </tr>

                <tr>
                    <td><strong>Kurtosis</strong></td>
                    <td>${features?.Kurtosis ?? "N/A"}</td>
                </tr>

            </table>


            <hr>


            <h3>🔍 Model Analysis</h3>


            <p>
                <strong>
                    Top Contributing Feature:
                </strong>

                ${topFeature || "Not Available"}
            </p>


            <hr>


            <h3>💰 Estimated Maintenance Cost</h3>


            <table
                cellpadding="8"
                cellspacing="0"
                width="100%"
                style="border-collapse: collapse;"
            >

                <tr>
                    <td>
                        <strong>Inspection</strong>
                    </td>

                    <td>
                        ${formatCurrency(
                            maintenanceCost?.inspection
                        )}
                    </td>
                </tr>


                <tr>
                    <td>
                        <strong>Replacement</strong>
                    </td>

                    <td>
                        ${formatCurrency(
                            maintenanceCost?.replacement
                        )}
                    </td>
                </tr>


                <tr>
                    <td>
                        <strong>Labour</strong>
                    </td>

                    <td>
                        ${formatCurrency(
                            maintenanceCost?.labour
                        )}
                    </td>
                </tr>


                <tr>
                    <td>
                        <strong>Total Estimated Cost</strong>
                    </td>

                    <td>
                        <strong>
                            ${formatCurrency(
                                maintenanceCost?.total
                            )}
                        </strong>
                    </td>
                </tr>

            </table>


            <p style="
                font-size: 12px;
                color: #777;
            ">
                Note: This is an approximate
                project-based maintenance cost estimate.
                Actual cost may vary.
            </p>


            <hr>


            <h3>🛠️ Maintenance</h3>


            <p>
                <strong>
                    Recommendation:
                </strong>

                <br>

                ${recommendation}
            </p>


            <p>
                <strong>
                    Maintenance Deadline:
                </strong>

                ${maintenanceDeadline}
            </p>


            <p>
                <strong>
                    System Action:
                </strong>

                ${systemAction}
            </p>


            <p>
                <strong>
                    Maintenance Status:
                </strong>

                ⏳ Pending
            </p>


            <hr>


            <h3>🕒 Prediction Information</h3>


            <p>
                <strong>
                    Prediction Time:
                </strong>

                ${predictionTime}
            </p>


            <hr>


            <div style="
                padding: 15px;
                background-color: #f5f5f5;
                border-radius: 8px;
                text-align: center;
            ">

                <strong>
                    ⚠️ Immediate bearing inspection
                    is recommended.
                </strong>

            </div>


        </div>

        `

    };


    await transporter.sendMail(
        mailOptions
    );

};


// =====================================================
// MAINTENANCE COMPLETED EMAIL
// =====================================================

const sendMaintenanceCompletedEmail = async ({

    monitoringId,

    prediction,

    confidence,

    riskLevel,

    recommendation,

    features,

    topFeature,

    predictionTime,

    completedTime,

    maintenanceCost

}) => {


    const mailOptions = {

        from:
            process.env.ALERT_EMAIL,

        to:
            process.env.ALERT_RECEIVER,

        subject:
            `✅ Maintenance Completed - ${monitoringId}`,

        html: `

        <div style="
            font-family: Arial, sans-serif;
            max-width: 700px;
            margin: auto;
            padding: 25px;
            border: 1px solid #ddd;
            border-radius: 12px;
            background-color: #ffffff;
        ">

            <h2 style="text-align:center;">
                ✅ Bearing Maintenance Completed
            </h2>


            <p>
                The maintenance process for the detected
                bearing fault has been completed.
            </p>


            <hr>


            <h3>🔧 Monitoring Details</h3>


            <table
                cellpadding="8"
                cellspacing="0"
                width="100%"
            >

                <tr>
                    <td>
                        <strong>Monitoring ID</strong>
                    </td>

                    <td>
                        ${monitoringId}
                    </td>
                </tr>


                <tr>
                    <td>
                        <strong>Fault Type</strong>
                    </td>

                    <td>
                        ${prediction}
                    </td>
                </tr>


                <tr>
                    <td>
                        <strong>Confidence</strong>
                    </td>

                    <td>
                        ${confidence}%
                    </td>
                </tr>


                <tr>
                    <td>
                        <strong>Risk Level</strong>
                    </td>

                    <td>
                        ${riskLevel}
                    </td>
                </tr>

            </table>


            <hr>


            <h3>📊 Feature Values</h3>


            <table
                cellpadding="8"
                cellspacing="0"
                width="100%"
            >

                <tr>
                    <td><strong>Mean</strong></td>
                    <td>${features?.Mean ?? "N/A"}</td>
                </tr>

                <tr>
                    <td><strong>Std</strong></td>
                    <td>${features?.Std ?? "N/A"}</td>
                </tr>

                <tr>
                    <td><strong>RMS</strong></td>
                    <td>${features?.RMS ?? "N/A"}</td>
                </tr>

                <tr>
                    <td><strong>Abs Max</strong></td>
                    <td>${features?.Abs_Max ?? "N/A"}</td>
                </tr>

                <tr>
                    <td>
                        <strong>Peak-to-Peak</strong>
                    </td>

                    <td>
                        ${features?.Peak_to_Peak ?? "N/A"}
                    </td>
                </tr>

                <tr>
                    <td><strong>Kurtosis</strong></td>
                    <td>${features?.Kurtosis ?? "N/A"}</td>
                </tr>

            </table>


            <hr>


            <h3>🔍 Model Analysis</h3>


            <p>
                <strong>
                    Top Contributing Feature:
                </strong>

                ${topFeature || "Not Available"}
            </p>


            <hr>


            <h3>💰 Estimated Maintenance Cost</h3>


            <table
                cellpadding="8"
                cellspacing="0"
                width="100%"
                style="border-collapse: collapse;"
            >

                <tr>
                    <td>
                        <strong>Inspection</strong>
                    </td>

                    <td>
                        ${formatCurrency(
                            maintenanceCost?.inspection
                        )}
                    </td>
                </tr>


                <tr>
                    <td>
                        <strong>Replacement</strong>
                    </td>

                    <td>
                        ${formatCurrency(
                            maintenanceCost?.replacement
                        )}
                    </td>
                </tr>


                <tr>
                    <td>
                        <strong>Labour</strong>
                    </td>

                    <td>
                        ${formatCurrency(
                            maintenanceCost?.labour
                        )}
                    </td>
                </tr>


                <tr>
                    <td>
                        <strong>Total Estimated Cost</strong>
                    </td>

                    <td>
                        <strong>
                            ${formatCurrency(
                                maintenanceCost?.total
                            )}
                        </strong>
                    </td>
                </tr>

            </table>


            <p style="
                font-size: 12px;
                color: #777;
            ">
                Note: This is an approximate
                project-based maintenance cost estimate.
                Actual cost may vary.
            </p>


            <hr>


            <h3>🛠️ Maintenance Details</h3>


            <p>

                <strong>
                    Recommendation:
                </strong>

                <br>

                ${recommendation}

            </p>


            <p>

                <strong>
                    Final Maintenance Status:
                </strong>

                ✅ Maintenance Completed

            </p>


            <hr>


            <h3>🕒 Time Details</h3>


            <p>

                <strong>
                    Prediction Time:
                </strong>

                ${predictionTime}

            </p>


            <p>

                <strong>
                    Maintenance Completed:
                </strong>

                ${completedTime}

            </p>


            <hr>


            <div style="
                padding: 15px;
                background-color: #f5f5f5;
                border-radius: 8px;
                text-align: center;
            ">

                <h3>
                    ✅ OVERALL STATUS:
                    MAINTENANCE COMPLETED
                </h3>


                <p>
                    The detected bearing fault has been
                    inspected and the required maintenance
                    has been completed.
                </p>

            </div>


        </div>

        `

    };


    await transporter.sendMail(
        mailOptions
    );

};


// =====================================================
// EXPORT
// =====================================================

module.exports = {

    sendHighRiskAlert,

    sendMaintenanceCompletedEmail

};