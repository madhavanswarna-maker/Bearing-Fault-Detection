
import { useState } from "react";
import axios from "axios";
import "./DatasetUpload.css";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function DatasetUpload() {

    const [files, setFiles] =
        useState([]);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [result, setResult] =
        useState(null);


    // ==================================================
    // File selection
    // ==================================================

    const handleFileChange = (event) => {

        const selectedFiles =
            Array.from(
                event.target.files
            );


        setError("");
        setResult(null);


        const validFiles =
            selectedFiles.filter(
                file =>
                    file.name
                        .toLowerCase()
                        .endsWith(".csv")
            );


        if (
            validFiles.length !==
            selectedFiles.length
        ) {

            setError(
                "Only CSV files are supported for the reduced dataset."
            );
        }


        if (
            validFiles.length > 20
        ) {

            setError(
                "You can upload a maximum of 20 files at once."
            );

            setFiles(
                validFiles.slice(
                    0,
                    20
                )
            );

            return;
        }


        setFiles(validFiles);
    };


    // ==================================================
    // Remove file
    // ==================================================

    const removeFile = (index) => {

        setFiles(
            previous =>
                previous.filter(
                    (_, i) =>
                        i !== index
                )
        );
    };


    // ==================================================
    // Upload
    // ==================================================

// ==================================================
// Download PDF Report
// ==================================================

const downloadReport = () => {

    if (!result) {
        return;
    }

    const doc = new jsPDF();

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // ------------------------------------------
    // Header
    // ------------------------------------------

    doc.setFillColor(93, 64, 55);
    doc.rect(0, 0, pageWidth, 35, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");

    doc.text(
        "Bearing Fault Detection",
        15,
        15
    );

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");

    doc.text(
        "Maintenance Recommendation Report",
        15,
        24
    );

    // ------------------------------------------
    // Report Information
    // ------------------------------------------

    doc.setTextColor(93, 64, 55);
    doc.setFontSize(15);
    doc.setFont("helvetica", "bold");

    doc.text(
        "Dataset Analysis Report",
        15,
        48
    );

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(110, 100, 94);

    doc.text(
        `Generated: ${new Date().toLocaleString()}`,
        15,
        56
    );

    // ------------------------------------------
    // Summary
    // ------------------------------------------

    autoTable(doc, {
        startY: 65,

        head: [
            [
                "Files Uploaded",
                "Total Records",
                "Analyzed",
                "Invalid"
            ]
        ],

        body: [
            [
                result.total_files || 0,
                result.total_records || 0,
                result.successfully_analyzed || 0,
                result.invalid_records || 0
            ]
        ],

        theme: "grid",

        headStyles: {
            fillColor: [109, 76, 65],
            textColor: [255, 255, 255],
            fontStyle: "bold",
            halign: "center"
        },

        bodyStyles: {
            textColor: [80, 70, 65],
            halign: "center"
        },

        styles: {
            fontSize: 9,
            cellPadding: 5
        }
    });


    // ------------------------------------------
    // Fault Distribution
    // ------------------------------------------

    let currentY =
        doc.lastAutoTable.finalY + 15;

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(93, 64, 55);

    doc.text(
        "Fault Distribution",
        15,
        currentY
    );

    const faultRows = Object.entries(
        result.fault_distribution || {}
    ).map(([fault, count]) => [
        fault,
        count
    ]);

    autoTable(doc, {

        startY: currentY + 5,

        head: [
            ["Fault Type", "Count"]
        ],

        body: faultRows,

        theme: "striped",

        headStyles: {
            fillColor: [141, 110, 99],
            textColor: [255, 255, 255]
        },

        styles: {
            fontSize: 9,
            cellPadding: 4
        }
    });


    // ------------------------------------------
    // Risk Distribution
    // ------------------------------------------

    currentY =
        doc.lastAutoTable.finalY + 15;

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(93, 64, 55);

    doc.text(
        "Risk Distribution",
        15,
        currentY
    );

    const riskRows = Object.entries(
        result.risk_distribution || {}
    ).map(([risk, count]) => [
        risk,
        count
    ]);

    autoTable(doc, {

        startY: currentY + 5,

        head: [
            ["Risk Level", "Count"]
        ],

        body: riskRows,

        theme: "striped",

        headStyles: {
            fillColor: [109, 76, 65],
            textColor: [255, 255, 255]
        },

        styles: {
            fontSize: 9,
            cellPadding: 4
        }
    });


    // ------------------------------------------
    // Maintenance Recommendations
    // ------------------------------------------

    currentY =
        doc.lastAutoTable.finalY + 15;

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(93, 64, 55);

    doc.text(
        "Maintenance Recommendations",
        15,
        currentY
    );

    const recommendationRows =
        Object.entries(
            result.recommendations || {}
        ).map(([risk, recommendation]) => [
            risk,
            recommendation
        ]);

    autoTable(doc, {

        startY: currentY + 5,

        head: [
            ["Risk Level", "Recommendation"]
        ],

        body: recommendationRows,

        theme: "grid",

        headStyles: {
            fillColor: [109, 76, 65],
            textColor: [255, 255, 255]
        },

        columnStyles: {
            0: {
                cellWidth: 35
            },
            1: {
                cellWidth: 140
            }
        },

        styles: {
            fontSize: 8,
            cellPadding: 4,
            overflow: "linebreak"
        }
    });


    // ------------------------------------------
    // Prediction Results
    // ------------------------------------------

    doc.addPage();

    doc.setFontSize(15);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(93, 64, 55);

    doc.text(
        "Prediction Results",
        15,
        20
    );

    const predictionRows =
        (result.results || []).map(item => [

            item.file_name || "-",

            item.bearing_id || "-",

            item.prediction || "-",

            `${item.confidence_score || 0}%`,

            item.risk_level || "-"
        ]);


    autoTable(doc, {

        startY: 27,

        head: [
            [
                "File",
                "Bearing",
                "Prediction",
                "Confidence",
                "Risk"
            ]
        ],

        body: predictionRows,

        theme: "striped",

        headStyles: {
            fillColor: [109, 76, 65],
            textColor: [255, 255, 255],
            fontStyle: "bold"
        },

        styles: {
            fontSize: 7,
            cellPadding: 3,
            overflow: "linebreak"
        }
    });


    // ------------------------------------------
    // Footer on every page
    // ------------------------------------------

    const totalPages =
        doc.internal.getNumberOfPages();

    for (
        let i = 1;
        i <= totalPages;
        i++
    ) {

        doc.setPage(i);

        doc.setFontSize(8);
        doc.setTextColor(130, 120, 115);

        doc.text(
            `Bearing Fault Detection & Maintenance Recommendation System`,
            15,
            pageHeight - 10
        );

        doc.text(
            `Page ${i} of ${totalPages}`,
            pageWidth - 35,
            pageHeight - 10
        );
    }


    // ------------------------------------------
    // Download
    // ------------------------------------------

    const fileName =
        `Bearing_Fault_Analysis_Report_${new Date()
            .toISOString()
            .slice(0, 10)}.pdf`;

    doc.save(fileName);
};


    const handleUpload = async () => {

        if (
            files.length === 0
        ) {

            setError(
                "Please select at least one CSV file."
            );

            return;
        }


        setLoading(true);
        setError("");
        setResult(null);


        const formData =
            new FormData();


        files.forEach(
            file => {

                formData.append(
                    "files",
                    file
                );
            }
        );


        try {

            const response =
                await axios.post(

                    "http://localhost:5000/api/dataset/upload",

                    formData,

                    {
                        headers: {
                            "Content-Type":
                                "multipart/form-data"
                        }
                    }
                );


            setResult(
                response.data
            );


        } catch (err) {

            console.error(err);


            setError(

                err.response?.data?.message ||

                "Dataset processing failed. Check that the backend and Flask ML service are running."
            );

        } finally {

            setLoading(false);
        }
    };


    return (

        <div className="dataset-page">

            <div className="dataset-container">


                {/* ======================================
                    Header
                ====================================== */}

                <div className="dataset-header">

                    <div className="page-badge">
                        AI DATA ANALYSIS
                    </div>


                    <h1>
                        Dataset Upload
                    </h1>


                    <p>
                        Upload multiple bearing datasets
                        and analyze fault conditions,
                        risk levels and maintenance
                        requirements.
                    </p>

                </div>


                {/* ======================================
                    Upload Card
                ====================================== */}

                <div className="upload-card floating-card">

                    <div className="upload-icon">
                        ↑
                    </div>


                    <h2>
                        Upload Bearing Datasets
                    </h2>


                    <p className="upload-description">
                        Select one or more reduced CSV
                        datasets for automatic analysis.
                    </p>


                    <label
                        className="file-select-button"
                    >

                        Choose CSV Files

                        <input
                            type="file"
                            accept=".csv"
                            multiple
                            onChange={
                                handleFileChange
                            }
                        />

                    </label>


                    <p className="file-limit">
                        Maximum 20 files at a time
                    </p>


                    {/* Selected files */}

                    {files.length > 0 && (

                        <div className="selected-files">

                            <div className="selected-title">

                                Selected Files

                                <span>
                                    {files.length}
                                </span>

                            </div>


                            <div className="file-list">

                                {files.map(
                                    (file, index) => (

                                        <div
                                            className="file-chip"
                                            key={
                                                file.name +
                                                index
                                            }
                                        >

                                            <span>
                                                📄
                                            </span>


                                            <span className="file-name">
                                                {file.name}
                                            </span>


                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeFile(
                                                        index
                                                    )
                                                }
                                            >
                                                ×
                                            </button>

                                        </div>
                                    )
                                )}

                            </div>

                        </div>
                    )}


                    {/* Error */}

                    {error && (

                        <div className="error-message">
                            {error}
                        </div>
                    )}


                    {/* Upload button */}

                    <button
                        className="analyze-button"
                        onClick={
                            handleUpload
                        }
                        disabled={
                            loading ||
                            files.length === 0
                        }
                    >

                        {loading
                            ? "Analyzing..."
                            : "Upload & Analyze"
                        }

                    </button>

                </div>


                {/* ======================================
                    Loading
                ====================================== */}

                {loading && (

                    <div className="loading-card floating-card">

                        <div className="loader"></div>

                        <h3>
                            Analyzing Dataset
                        </h3>

                        <p>
                            The ML model is analyzing
                            your bearing data. Please wait...
                        </p>

                    </div>
                )}


                {/* ======================================
                    Results
                ====================================== */}

                {result && result.success && (

                    <div className="results-section">


                        <div className="results-title">

                            <div>

                                <div className="page-badge">
                                    ANALYSIS COMPLETE
                                </div>

                                <h2>
                                    Dataset Analysis
                                </h2>
<button className="download-report-button" onClick={downloadReport} > ↓ Download Report </button>
                            </div>

                        </div>


                        {/* Summary */}

                        <div className="summary-grid">


                            <div className="summary-card floating-card">

                                <span>
                                    Files Uploaded
                                </span>

                                <strong>
                                    {result.total_files}
                                </strong>

                            </div>


                            <div className="summary-card floating-card">

                                <span>
                                    Total Records
                                </span>

                                <strong>
                                    {result.total_records}
                                </strong>

                            </div>


                            <div className="summary-card floating-card">

                                <span>
                                    Successfully Analyzed
                                </span>

                                <strong>
                                    {result.successfully_analyzed}
                                </strong>

                            </div>


                            <div className="summary-card floating-card">

                                <span>
                                    Invalid Records
                                </span>

                                <strong>
                                    {result.invalid_records}
                                </strong>

                            </div>

                        </div>


                        {/* ==================================
                            Distribution cards
                        ================================== */}

                        <div className="two-column">


                            {/* Fault */}

                            <div className="result-card floating-card">

                                <h3>
                                    Fault Distribution
                                </h3>


                                <div className="distribution-list">

                                    {Object.entries(
                                        result.fault_distribution ||
                                        {}
                                    ).map(
                                        ([fault, count]) => (

                                            <div
                                                className="distribution-row"
                                                key={fault}
                                            >

                                                <span>
                                                    {fault}
                                                </span>

                                                <strong>
                                                    {count}
                                                </strong>

                                            </div>
                                        )
                                    )}

                                </div>

                            </div>


                            {/* Risk */}

                            <div className="result-card floating-card">

                                <h3>
                                    Risk Distribution
                                </h3>


                                <div className="risk-grid">

                                    {Object.entries(
                                        result.risk_distribution ||
                                        {}
                                    ).map(
                                        ([risk, count]) => (

                                            <div
                                                className={`risk-card ${risk.toLowerCase()}`}
                                                key={risk}
                                            >

                                                <span>
                                                    {risk}
                                                </span>

                                                <strong>
                                                    {count}
                                                </strong>

                                            </div>
                                        )
                                    )}

                                </div>

                            </div>

                        </div>


                        {/* ==================================
                            Recommendations
                        ================================== */}

                        <div className="result-card floating-card">

                            <h3>
                                Maintenance Recommendations
                            </h3>


                            <div className="recommendation-grid">

                                {Object.entries(
                                    result.recommendations ||
                                    {}
                                ).map(
                                    ([risk, text]) => (

                                        <div
                                            className={`recommendation-card ${risk.toLowerCase()}`}
                                            key={risk}
                                        >

                                            <div className="recommendation-risk">
                                                {risk}
                                            </div>

                                            <p>
                                                {text}
                                            </p>

                                        </div>
                                    )
                                )}

                            </div>

                        </div>


                        {/* ==================================
                            File distribution
                        ================================== */}

                        <div className="result-card floating-card">

                            <h3>
                                File-wise Analysis
                            </h3>


                            <div className="file-analysis">

                                {Object.entries(
                                    result.file_distribution ||
                                    {}
                                ).map(
                                    ([fileName, count]) => (

                                        <div
                                            className="file-analysis-row"
                                            key={fileName}
                                        >

                                            <span>
                                                📄 {fileName}
                                            </span>

                                            <strong>
                                                {count} predictions
                                            </strong>

                                        </div>
                                    )
                                )}

                            </div>

                        </div>


                        {/* ==================================
                            Prediction table
                        ================================== */}

                        <div className="result-card floating-card">

                            <div className="table-heading">

                                <h3>
                                    Prediction Results
                                </h3>

                                <span>
                                    Showing first 100 results
                                </span>

                            </div>


                            <div className="table-wrapper">

                                <table>

                                    <thead>

                                        <tr>

                                            <th>
                                                File
                                            </th>

                                            <th>
                                                Bearing
                                            </th>

                                            <th>
                                                Prediction
                                            </th>

                                            <th>
                                                Confidence
                                            </th>

                                            <th>
                                                Risk
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody>

                                        {(
                                            result.results ||
                                            []
                                        ).map(
                                            (item, index) => (

                                                <tr
                                                    key={
                                                        index
                                                    }
                                                >

                                                    <td>
                                                        {item.file_name}
                                                    </td>

                                                    <td>
                                                        {item.bearing_id ||
                                                            "-"}
                                                    </td>

                                                    <td>
                                                        {item.prediction}
                                                    </td>

                                                    <td>
                                                        {item.confidence_score}%
                                                    </td>

                                                    <td>

                                                        <span
                                                            className={`risk-badge ${String(
                                                                item.risk_level
                                                            ).toLowerCase()}`}
                                                        >
                                                            {
                                                                item.risk_level
                                                            }
                                                        </span>

                                                    </td>

                                                </tr>
                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </div>
                )}

            </div>

        </div>
    );
}


export default DatasetUpload;

