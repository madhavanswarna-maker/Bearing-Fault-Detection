import { useState } from "react";
import { Link } from "react-router";

import "./Prediction.css";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


function Prediction() {

  // ==================================================
  // FORM DATA
  // ==================================================

  const [formData, setFormData] = useState({
    Mean: "",
    Std: "",
    RMS: "",
    Abs_Max: "",
    Peak_to_Peak: "",
    Kurtosis: ""
  });


  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(false);


  // ==================================================
  // WHAT-IF SIMULATOR
  // ==================================================

  const [whatIfFeature, setWhatIfFeature] = useState("RMS");

  const [whatIfValue, setWhatIfValue] = useState("");

  const [whatIfResult, setWhatIfResult] = useState(null);

  const [whatIfLoading, setWhatIfLoading] = useState(false);


  // ==================================================
  // HANDLE INPUT CHANGE
  // ==================================================

  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

  };


  // ==================================================
  // PREDICTION
  // ==================================================

  const handlePredict = async (e) => {

    e.preventDefault();

    setLoading(true);
    setResult(null);
    setWhatIfResult(null);


    try {

      const response = await fetch(
        "http://localhost:5000/api/predict",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({

            Mean: Number(formData.Mean),

            Std: Number(formData.Std),

            RMS: Number(formData.RMS),

            Abs_Max: Number(formData.Abs_Max),

            Peak_to_Peak: Number(
              formData.Peak_to_Peak
            ),

            Kurtosis: Number(
              formData.Kurtosis
            )

          })
        }
      );


      const data = await response.json();


      console.log(
        "PREDICTION API RESPONSE:",
        data
      );


      if (!response.ok) {

        throw new Error(
          data.error || "Prediction failed"
        );

      }


      setResult(data);

    }

    catch (error) {

      setResult({
        error: error.message
      });

    }


    setLoading(false);

  };


  // ==================================================
  // WHAT-IF SIMULATION
  // ==================================================

  const handleWhatIfSimulation = async () => {

    if (!result || result.error) {
      return;
    }


    if (
      whatIfValue === "" ||
      whatIfValue === null
    ) {

      alert(
        "Please enter a new value for the selected feature."
      );

      return;

    }


    setWhatIfLoading(true);
    setWhatIfResult(null);


    try {

      const simulatedData = {

        Mean:
          Number(formData.Mean),

        Std:
          Number(formData.Std),

        RMS:
          Number(formData.RMS),

        Abs_Max:
          Number(formData.Abs_Max),

        Peak_to_Peak:
          Number(formData.Peak_to_Peak),

        Kurtosis:
          Number(formData.Kurtosis)

      };


      // Change only the selected feature

      simulatedData[whatIfFeature] =
        Number(whatIfValue);


      console.log(
        "WHAT-IF INPUT:",
        simulatedData
      );


      const response = await fetch(
        "http://localhost:5000/api/predict",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify(
            simulatedData
          )
        }
      );


      const data = await response.json();


      console.log(
        "WHAT-IF RESPONSE:",
        data
      );


      if (!response.ok) {

        throw new Error(
          data.error ||
          "What-If simulation failed"
        );

      }


      setWhatIfResult(data);

    }

    catch (error) {

      setWhatIfResult({
        error: error.message
      });

    }


    setWhatIfLoading(false);

  };


  // ==================================================
  // DOWNLOAD PREDICTION REPORT
  // ==================================================

  const downloadPredictionReport = () => {

    if (!result || result.error) {
      return;
    }


    const doc = new jsPDF();


    const pageWidth =
      doc.internal.pageSize.getWidth();

    const pageHeight =
      doc.internal.pageSize.getHeight();


    // ==================================================
    // HELPER - SECTION TITLE
    // ==================================================

    const addSectionTitle = (title, y) => {

      doc.setFontSize(14);

      doc.setFont(
        "helvetica",
        "bold"
      );

      doc.setTextColor(
        93,
        64,
        55
      );

      doc.text(
        title,
        15,
        y
      );

    };


    // ==================================================
    // HEADER
    // ==================================================

    doc.setFillColor(
      93,
      64,
      55
    );

    doc.rect(
      0,
      0,
      pageWidth,
      36,
      "F"
    );


    doc.setTextColor(
      255,
      255,
      255
    );

    doc.setFontSize(18);

    doc.setFont(
      "helvetica",
      "bold"
    );

    doc.text(
      "Bearing Fault Detection",
      15,
      15
    );


    doc.setFontSize(11);

    doc.setFont(
      "helvetica",
      "normal"
    );

    doc.text(
      "Individual Prediction Report",
      15,
      25
    );


    // ==================================================
    // REPORT TITLE
    // ==================================================

    doc.setTextColor(
      93,
      64,
      55
    );

    doc.setFontSize(16);

    doc.setFont(
      "helvetica",
      "bold"
    );

    doc.text(
      "Prediction Analysis",
      15,
      50
    );


    doc.setFontSize(9);

    doc.setFont(
      "helvetica",
      "normal"
    );

    doc.setTextColor(
      110,
      100,
      94
    );

    doc.text(
      `Generated: ${new Date().toLocaleString()}`,
      15,
      58
    );


    // ==================================================
    // PREDICTION RESULT
    // ==================================================

    autoTable(doc, {

      startY: 68,

      head: [
        [
          "Predicted Condition",
          "Confidence",
          "Risk Level"
        ]
      ],

      body: [
        [
          result.prediction || "-",

          `${result.confidence_score ?? 0}%`,

          result.risk_level || "-"
        ]
      ],

      theme: "grid",

      headStyles: {

        fillColor: [
          109,
          76,
          65
        ],

        textColor: [
          255,
          255,
          255
        ],

        fontStyle: "bold",

        halign: "center"
      },

      bodyStyles: {

        textColor: [
          80,
          70,
          65
        ],

        halign: "center"
      },

      styles: {

        fontSize: 10,

        cellPadding: 6
      }

    });


    // ==================================================
    // INPUT VIBRATION FEATURES
    // ==================================================

    let currentY =
      doc.lastAutoTable.finalY + 15;


    addSectionTitle(
      "Input Vibration Features",
      currentY
    );


    const featureRows = [

      [
        "Mean",
        formData.Mean || "-"
      ],

      [
        "Standard Deviation",
        formData.Std || "-"
      ],

      [
        "RMS",
        formData.RMS || "-"
      ],

      [
        "Absolute Maximum",
        formData.Abs_Max || "-"
      ],

      [
        "Peak-to-Peak",
        formData.Peak_to_Peak || "-"
      ],

      [
        "Kurtosis",
        formData.Kurtosis || "-"
      ]

    ];


    autoTable(doc, {

      startY: currentY + 6,

      head: [
        [
          "Feature",
          "Value"
        ]
      ],

      body: featureRows,

      theme: "striped",

      headStyles: {

        fillColor: [
          141,
          110,
          99
        ],

        textColor: [
          255,
          255,
          255
        ],

        fontStyle: "bold"
      },

      styles: {

        fontSize: 9,

        cellPadding: 5
      },

      columnStyles: {

        0: {
          fontStyle: "bold"
        }

      }

    });


    // ==================================================
    // FEATURE IMPORTANCE
    // ==================================================

    currentY =
      doc.lastAutoTable.finalY + 15;


    addSectionTitle(
      "Feature Importance",
      currentY
    );


    const importanceRows =
      Object.entries(
        result.feature_importance || {}
      ).map(
        ([feature, value]) => [

          feature,

          typeof value === "number"
            ? `${value}%`
            : value

        ]
      );


    if (
      importanceRows.length > 0
    ) {

      autoTable(doc, {

        startY: currentY + 6,

        head: [
          [
            "Feature",
            "Importance"
          ]
        ],

        body: importanceRows,

        theme: "striped",

        headStyles: {

          fillColor: [
            109,
            76,
            65
          ],

          textColor: [
            255,
            255,
            255
          ],

          fontStyle: "bold"
        },

        styles: {

          fontSize: 9,

          cellPadding: 5
        }

      });

    }

    else {

      doc.setFontSize(9);

      doc.setFont(
        "helvetica",
        "normal"
      );

      doc.setTextColor(
        110,
        100,
        94
      );

      doc.text(
        "Feature importance data is not available.",
        15,
        currentY + 8
      );

    }


    // ==================================================
    // CONDITION EXPLANATION
    // ==================================================

    currentY =
      doc.lastAutoTable.finalY + 15;


    addSectionTitle(
      result.prediction === "Healthy"
        ? "Health Condition Explanation"
        : "Fault Explanation",
      currentY
    );


    if (
      result.fault_explanation
    ) {

      const explanation =
        result.fault_explanation;


      const explanationRows = [];


      // SUMMARY

      if (explanation.summary) {

        explanationRows.push([
          "Summary",
          explanation.summary
        ]);

      }


      // CAUSE

      if (explanation.cause) {

        explanationRows.push([
          result.prediction === "Healthy"
            ? "Why can it be considered healthy?"
            : "What can cause this condition?",
          explanation.cause
        ]);

      }


      // MECHANISM

      if (explanation.mechanism) {

        explanationRows.push([
          result.prediction === "Healthy"
            ? "How does normal operation look?"
            : "How does this condition occur?",
          explanation.mechanism
        ]);

      }


      // ACTION

      if (explanation.action) {

        explanationRows.push([
          result.prediction === "Healthy"
            ? "Recommended Action"
            : "Recommended Inspection",
          explanation.action
        ]);

      }


      if (explanationRows.length > 0) {

        autoTable(doc, {

          startY: currentY + 6,

          head: [
            [
              "Explanation",
              "Details"
            ]
          ],

          body: explanationRows,

          theme: "grid",

          headStyles: {

            fillColor: [
              109,
              76,
              65
            ],

            textColor: [
              255,
              255,
              255
            ],

            fontStyle: "bold"
          },

          styles: {

            fontSize: 9,

            cellPadding: 6,

            overflow: "linebreak",

            valign: "top"
          },

          columnStyles: {

            0: {
              cellWidth: 55,
              fontStyle: "bold"
            },

            1: {
              cellWidth: 120
            }

          }

        });

      }

    }

    else {

      doc.setFontSize(9);

      doc.setFont(
        "helvetica",
        "normal"
      );

      doc.setTextColor(
        110,
        100,
        94
      );

      doc.text(
        "Condition explanation is not available.",
        15,
        currentY + 8
      );

    }


    // ==================================================
    // MODEL FEATURE IMPORTANCE INSIDE EXPLANATION
    // ==================================================

    if (
      result.fault_explanation &&
      result.fault_explanation.top_features &&
      result.fault_explanation.top_features.length > 0
    ) {

      currentY =
        doc.lastAutoTable.finalY + 15;


      addSectionTitle(
        "Model Feature Importance",
        currentY
      );


      doc.setFontSize(8.5);

      doc.setFont(
        "helvetica",
        "normal"
      );

      doc.setTextColor(
        110,
        100,
        94
      );


      const note =
        "These values represent the general importance of vibration features in the trained Random Forest model. They should not be interpreted as the physical cause of the fault.";


      const noteLines =
        doc.splitTextToSize(
          note,
          175
        );


      doc.text(
        noteLines,
        15,
        currentY + 7
      );


      const topFeatureRows =
        result.fault_explanation.top_features.map(
          (item) => [

            item.feature || "-",

            typeof item.importance === "number"
              ? `${item.importance}%`
              : item.importance

          ]
        );


      autoTable(doc, {

        startY:
          currentY +
          7 +
          (noteLines.length * 4) +
          5,

        head: [
          [
            "Feature",
            "Importance"
          ]
        ],

        body: topFeatureRows,

        theme: "striped",

        headStyles: {

          fillColor: [
            141,
            110,
            99
          ],

          textColor: [
            255,
            255,
            255
          ],

          fontStyle: "bold"
        },

        styles: {

          fontSize: 9,

          cellPadding: 5
        }

      });

    }


    // ==================================================
    // WHAT-IF SIMULATION
    // ==================================================

    if (
      whatIfResult &&
      !whatIfResult.error
    ) {

      currentY =
        doc.lastAutoTable.finalY + 15;


      addSectionTitle(
        "What-If Simulation",
        currentY
      );


      const whatIfRows = [

        [
          "Changed Feature",
          whatIfFeature
        ],

        [
          "Original Value",
          formData[whatIfFeature] || "-"
        ],

        [
          "New Value",
          whatIfValue || "-"
        ],

        [
          "Before Prediction",
          result.prediction || "-"
        ],

        [
          "Before Confidence",
          `${result.confidence_score ?? 0}%`
        ],

        [
          "After Prediction",
          whatIfResult.prediction || "-"
        ],

        [
          "After Confidence",
          `${whatIfResult.confidence_score ?? 0}%`
        ],

        [
          "Risk Level After Simulation",
          whatIfResult.risk_level || "-"
        ]

      ];


      autoTable(doc, {

        startY: currentY + 6,

        head: [
          [
            "Simulation Detail",
            "Result"
          ]
        ],

        body: whatIfRows,

        theme: "grid",

        headStyles: {

          fillColor: [
            109,
            76,
            65
          ],

          textColor: [
            255,
            255,
            255
          ],

          fontStyle: "bold"
        },

        styles: {

          fontSize: 9,

          cellPadding: 5,

          overflow: "linebreak"
        },

        columnStyles: {

          0: {
            cellWidth: 75,
            fontStyle: "bold"
          },

          1: {
            cellWidth: 100
          }

        }

      });

    }
// ==================================================
// MAINTENANCE COST ESTIMATION
// ==================================================

currentY =
  doc.lastAutoTable.finalY + 15;


addSectionTitle(
  "Estimated Maintenance Cost",
  currentY
);


const maintenanceCost =
  result.maintenance_cost || {};


const costRows = [

  [
    "Inspection",
    maintenanceCost.inspection != null
      ? `₹${Number(
          maintenanceCost.inspection
        ).toLocaleString("en-IN")}`
      : "₹0"
  ],

  [
    "Replacement",
    maintenanceCost.replacement != null
      ? `₹${Number(
          maintenanceCost.replacement
        ).toLocaleString("en-IN")}`
      : "₹0"
  ],

  [
    "Labour",
    maintenanceCost.labour != null
      ? `₹${Number(
          maintenanceCost.labour
        ).toLocaleString("en-IN")}`
      : "₹0"
  ],

  [
    "Total Estimated Cost",
    maintenanceCost.total != null
      ? `₹${Number(
          maintenanceCost.total
        ).toLocaleString("en-IN")}`
      : "₹0"
  ]

];


autoTable(doc, {

  startY:
    currentY + 6,

  head: [
    [
      "Cost Component",
      "Estimated Amount"
    ]
  ],

  body:
    costRows,

  theme:
    "grid",

  headStyles: {

    fillColor: [
      109,
      76,
      65
    ],

    textColor: [
      255,
      255,
      255
    ],

    fontStyle:
      "bold"
  },

  styles: {

    fontSize:
      9,

    cellPadding:
      6
  },

  columnStyles: {

    0: {
      fontStyle:
        "bold"
    }

  }

});


doc.setFontSize(8);

doc.setFont(
  "helvetica",
  "italic"
);

doc.setTextColor(
  110,
  100,
  94
);

doc.text(
  "Note: This is an approximate project-based maintenance cost estimate. Actual cost may vary.",
  15,
  doc.lastAutoTable.finalY + 7
);

    // ==================================================
    // MAINTENANCE RECOMMENDATION
    // ==================================================

    currentY =
      doc.lastAutoTable.finalY + 15;


    addSectionTitle(
      "Maintenance Recommendation",
      currentY
    );


    autoTable(doc, {

      startY: currentY + 6,

      body: [

        [
          result.recommendation ||
          "No recommendation available."
        ]

      ],

      theme: "grid",

      styles: {

        fontSize: 9,

        cellPadding: 7,

        textColor: [
          90,
          80,
          74
        ],

        overflow: "linebreak"
      },

      columnStyles: {

        0: {
          cellWidth: 175
        }

      }

    });


    // ==================================================
    // FOOTER
    // ==================================================

    const totalPages =
      doc.internal.getNumberOfPages();


    for (
      let i = 1;
      i <= totalPages;
      i++
    ) {

      doc.setPage(i);


      doc.setFontSize(8);

      doc.setFont(
        "helvetica",
        "normal"
      );

      doc.setTextColor(
        130,
        120,
        115
      );


      doc.text(
        "Bearing Fault Detection & Maintenance Recommendation System",
        15,
        pageHeight - 10
      );


      doc.text(
        `Page ${i} of ${totalPages}`,
        pageWidth - 35,
        pageHeight - 10
      );

    }


    // ==================================================
    // DOWNLOAD FILE
    // ==================================================

    const fileName =
      `Bearing_Prediction_Report_${new Date()
        .toISOString()
        .slice(0, 10)}.pdf`;


    doc.save(fileName);

  };


  // ==================================================
  // UI
  // ==================================================
const getMaintenanceSchedule = (riskLevel) => {
    const today = new Date();
    let days = 0;
    let message = "";

    if (riskLevel === "HIGH") {
        days = 1;
        message = "Maintenance required within 1 day";
    } 
    else if (riskLevel === "MEDIUM") {
        days = 7;
        message = "Maintenance required within 7 days";
    } 
    else {
        message = "Continue regular monitoring";
    }

    const maintenanceDate = new Date(today);
    maintenanceDate.setDate(today.getDate() + days);

    return {
        message,
        date: days > 0
            ? maintenanceDate.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            })
            : "No immediate maintenance required"
    };
};
  return (

    <div className="page">


      {/* =========================================
          HEADER
      ========================================= */}

      <header className="top-header">

        <div className="logo">
          Bearing Fault Detection
        </div>


        <nav>

          <Link to="/">
            Home
          </Link>

          <Link to="/dashboard">
            Dashboard
          </Link>

          <Link to="/prediction">
            Prediction
          </Link>

          <Link to="/history">
            History
          </Link>

          <Link to="/about">
            About
          </Link>

          <Link to="/dataset-upload">
            Dataset Upload
          </Link>

        </nav>

      </header>


      {/* =========================================
          MAIN
      ========================================= */}

      <main className="prediction-container">


        {/* =========================================
            PAGE HEADING
        ========================================= */}

        <div className="page-heading">

          <p className="small-title">
            MACHINE LEARNING PREDICTION
          </p>


          <h1>
            Bearing Fault Prediction
          </h1>


          <p>
            Enter the extracted vibration features
            to identify the bearing condition.
          </p>

        </div>


        {/* =========================================
            INPUT CARD
        ========================================= */}

        <section className="prediction-card">

          <h2>
            Enter Bearing Features
          </h2>


          <form onSubmit={handlePredict}>

            <div className="prediction-grid">


              {/* Mean */}

              <div className="input-group">

                <label>
                  Mean
                </label>

                <input
                  type="number"
                  step="any"
                  name="Mean"
                  value={formData.Mean}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* Standard Deviation */}

              <div className="input-group">

                <label>
                  Standard Deviation
                </label>

                <input
                  type="number"
                  step="any"
                  name="Std"
                  value={formData.Std}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* RMS */}

              <div className="input-group">

                <label>
                  RMS
                </label>

                <input
                  type="number"
                  step="any"
                  name="RMS"
                  value={formData.RMS}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* Absolute Maximum */}

              <div className="input-group">

                <label>
                  Absolute Maximum
                </label>

                <input
                  type="number"
                  step="any"
                  name="Abs_Max"
                  value={formData.Abs_Max}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* Peak-to-Peak */}

              <div className="input-group">

                <label>
                  Peak-to-Peak
                </label>

                <input
                  type="number"
                  step="any"
                  name="Peak_to_Peak"
                  value={formData.Peak_to_Peak}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* Kurtosis */}

              <div className="input-group">

                <label>
                  Kurtosis
                </label>

                <input
                  type="number"
                  step="any"
                  name="Kurtosis"
                  value={formData.Kurtosis}
                  onChange={handleChange}
                  required
                />

              </div>

            </div>


            {/* PREDICT BUTTON */}

            <button
              type="submit"
              className="predict-button"
              disabled={loading}
            >

              {loading
                ? "Analyzing..."
                : "Predict Bearing Fault"}

            </button>

          </form>

        </section>


        {/* =========================================
            RESULT CARD
        ========================================= */}

        {result && !result.error && (

          <section className="result-card">

            <h2>
              Prediction Result
            </h2>


            {/* RESULT SUMMARY */}

            <div className="result-grid">


              <div className="result-box">

                <span>
                  Predicted Condition
                </span>

                <strong>
                  {result.prediction}
                </strong>

              </div>


              <div className="result-box">

                <span>
                  Confidence Score
                </span>

                <strong>
                  {result.confidence_score}%
                </strong>

              </div>


              <div className="result-box">

                <span>
                  Risk Level
                </span>

                <strong>
                  {result.risk_level}
                </strong>

              </div>


            </div>


            {/* =====================================
                CONFIDENCE BAR
            ===================================== */}

            <div className="confidence-box">

              <div className="confidence-header">

                <span>
                  Model Confidence
                </span>

                <strong>
                  {result.confidence_score}%
                </strong>

              </div>


              <div className="confidence-bar">

                <div
                  className="confidence-fill"
                  style={{
                    width:
                      `${result.confidence_score}%`
                  }}
                ></div>

              </div>

            </div>


            {/* =====================================
                FEATURE VISUALIZATION
            ===================================== */}

            <div className="feature-visualization">

              <div className="feature-visualization-header">

                <div>

                  <span>
                    FEATURE VISUALIZATION
                  </span>

                  <p>
                    Relative importance of features
                    used by the model
                  </p>

                </div>

              </div>


              <div className="feature-bars">

                {result.feature_importance &&

                  Object.entries(
                    result.feature_importance
                  ).map(
                    ([feature, value]) => (

                      <div
                        className="feature-bar-item"
                        key={feature}
                      >

                        <div className="feature-bar-header">

                          <span>
                            {feature}
                          </span>


                          <strong>
                            {value}%
                          </strong>

                        </div>


                        <div className="feature-bar">

                          <div
                            className="feature-bar-fill"
                            style={{
                              width:
                                `${value}%`
                            }}
                          ></div>

                        </div>

                      </div>

                    )
                  )}

              </div>

            </div>
{result && (
    <>
        <div className="result-card">

            {/* YOUR EXISTING RESULT CONTENT */}
            {/* Prediction */}
            {/* Confidence */}
            {/* Risk */}
            {/* Feature Visualization */}
            {/* Fault Explanation */}
            {/* Recommendation */}

        </div>

        {/* 👇 ADD MAINTENANCE SCHEDULER HERE */}

        <div className="maintenance-scheduler">

            <div className="maintenance-header">
                <h3>🛠️ Maintenance Scheduler</h3>
                <p>Maintenance schedule based on predicted risk level</p>
            </div>

            {(() => {
                const schedule =
                    getMaintenanceSchedule(result.risk_level);

                return (
                    <div className="maintenance-schedule-card">

                        <div className="schedule-item">
                            <span className="schedule-label">
                                Risk Level
                            </span>

                            <span
                                className={`schedule-risk ${result.risk_level?.toLowerCase()}`}
                            >
                                {result.risk_level}
                            </span>
                        </div>

                        <div className="schedule-item">
                            <span className="schedule-label">
                                Maintenance Date
                            </span>

                            <span className="schedule-date">
                                {schedule.date}
                            </span>
                        </div>

                        <div className="schedule-message">
                            <span>📅</span>
                            <p>{schedule.message}</p>
                        </div>

                    </div>
                );
            })()}

        </div>

    </>
)}

            {/* =====================================
                PROFESSIONAL CONDITION EXPLANATION
            ===================================== */}

            {result.fault_explanation && (

              <div className="fault-explanation-card">


                {/* HEADER */}

                <div className="fault-explanation-header">

                  <span>

                    {result.prediction === "Healthy"
                      ? "HEALTH CONDITION EXPLANATION"
                      : "FAULT EXPLANATION"}

                  </span>


                  <h3>

                    {result.prediction === "Healthy"

                      ? "Why was this bearing classified as Healthy?"

                      : `Why was this ${result.prediction} detected?`

                    }

                  </h3>


                  <p>

                    {result.fault_explanation.title ||
                      result.prediction}

                  </p>

                </div>


                {/* SUMMARY */}

                <div className="fault-explanation-message">

                  <strong>

                    {result.fault_explanation.summary ||
                      "Explanation is not available for this prediction."}

                  </strong>

                </div>


                {/* CAUSE */}

                {result.fault_explanation.cause && (

                  <div className="explanation-section">

                    <h4>

                      {result.prediction === "Healthy"
                        ? "Why can it be considered healthy?"
                        : "What can cause this condition?"}

                    </h4>


                    <p>
                      {result.fault_explanation.cause}
                    </p>

                  </div>

                )}


                {/* MECHANISM */}

                {result.fault_explanation.mechanism && (

                  <div className="explanation-section">

                    <h4>

                      {result.prediction === "Healthy"
                        ? "How does normal operation look?"
                        : "How does this condition occur?"}

                    </h4>


                    <p>
                      {result.fault_explanation.mechanism}
                    </p>

                  </div>

                )}


                {/* ACTION */}

                {result.fault_explanation.action && (

                  <div className="explanation-section">

                    <h4>

                      {result.prediction === "Healthy"
                        ? "Recommended action"
                        : "Recommended inspection"}

                    </h4>


                    <p>
                      {result.fault_explanation.action}
                    </p>

                  </div>

                )}


                {/* MODEL FEATURE IMPORTANCE */}

                {result.fault_explanation.top_features &&

                  result.fault_explanation.top_features.length > 0 && (

                    <div className="contributing-features">

                      <h4>
                        Model Feature Importance
                      </h4>


                      <p className="feature-importance-note">

                        These values represent the general importance
                        of each vibration feature in the trained
                        Random Forest model. They should not be
                        interpreted as the physical cause of the fault.

                      </p>


                      <div className="contributing-feature-list">


                        {result.fault_explanation.top_features.map(

                          (item, index) => (

                            <div
                              className="contributing-feature"
                              key={index}
                            >

                              <div className="contributing-feature-top">

                                <span>
                                  {item.feature}
                                </span>


                                <strong>
                                  {item.importance}%
                                </strong>

                              </div>


                              <div className="contributing-feature-bar">

                                <div
                                  className="contributing-feature-fill"
                                  style={{
                                    width:
                                      `${item.importance}%`
                                  }}
                                ></div>

                              </div>

                            </div>

                          )

                        )}

                      </div>

                    </div>

                  )}

              </div>

            )}


            {/* =====================================
                WHAT-IF SIMULATOR
            ===================================== */}

            <div className="what-if-card">

              <div className="what-if-header">

                <div>

                  <span>
                    WHAT-IF INPUT SIMULATOR
                  </span>

                  <h3>
                    Explore Feature Changes
                  </h3>

                  <p>
                    Change one vibration feature
                    and observe how the ML prediction
                    changes.
                  </p>

                </div>

              </div>


              <div className="what-if-controls">


                <div className="what-if-group">

                  <label>
                    Select Feature
                  </label>


                  <select
                    value={whatIfFeature}
                    onChange={(e) => {

                      setWhatIfFeature(
                        e.target.value
                      );

                      setWhatIfValue("");

                      setWhatIfResult(null);

                    }}
                  >

                    <option value="Mean">
                      Mean
                    </option>

                    <option value="Std">
                      Standard Deviation
                    </option>

                    <option value="RMS">
                      RMS
                    </option>

                    <option value="Abs_Max">
                      Absolute Maximum
                    </option>

                    <option value="Peak_to_Peak">
                      Peak-to-Peak
                    </option>

                    <option value="Kurtosis">
                      Kurtosis
                    </option>

                  </select>

                </div>


                <div className="what-if-group">

                  <label>
                    Current Value
                  </label>


                  <input
                    type="text"
                    value={
                      formData[whatIfFeature] || "-"
                    }
                    readOnly
                  />

                </div>


                <div className="what-if-group">

                  <label>
                    New Value
                  </label>


                  <input
                    type="number"
                    step="any"
                    value={whatIfValue}
                    onChange={(e) =>
                      setWhatIfValue(
                        e.target.value
                      )
                    }
                    placeholder="Enter new value"
                  />

                </div>

              </div>


              <button
                type="button"
                className="what-if-button"
                onClick={handleWhatIfSimulation}
                disabled={whatIfLoading}
              >

                {whatIfLoading
                  ? "Simulating..."
                  : "Run What-If Simulation"}

              </button>


              {/* WHAT-IF RESULT */}

              {whatIfResult &&
                !whatIfResult.error && (

                  <div className="what-if-result">

                    <div className="what-if-result-title">
                      Simulation Result
                    </div>


                    <div className="what-if-comparison">


                      <div className="what-if-before">

                        <span>
                          BEFORE
                        </span>

                        <strong>
                          {result.prediction}
                        </strong>

                        <small>
                          Confidence:{" "}
                          {result.confidence_score}%
                        </small>

                      </div>


                      <div className="what-if-arrow">
                        →
                      </div>


                      <div className="what-if-after">

                        <span>
                          AFTER
                        </span>

                        <strong>
                          {whatIfResult.prediction}
                        </strong>

                        <small>
                          Confidence:{" "}
                          {whatIfResult.confidence_score}%
                        </small>

                      </div>


                    </div>


                    <div className="what-if-change">

                      <span>
                        Changed Feature
                      </span>

                      <strong>
                        {whatIfFeature}
                      </strong>

                      <span>

                        {formData[whatIfFeature]}

                        {" → "}

                        {whatIfValue}

                      </span>

                    </div>


                    <div className="what-if-risk">

                      Risk Level After Simulation:

                      <strong>
                        {whatIfResult.risk_level}
                      </strong>

                    </div>


                  </div>

                )}


              {whatIfResult?.error && (

                <div className="what-if-error">

                  {whatIfResult.error}

                </div>

              )}

            </div>

{/* =====================================
    ESTIMATED MAINTENANCE COST
===================================== */}

<div className="maintenance-cost-card">

  <div className="maintenance-cost-header">

    <div>

      <span className="maintenance-cost-label">
        MAINTENANCE COST ESTIMATION
      </span>

      <h3>
        Estimated Maintenance Cost
      </h3>

      <p>
        Approximate project-based cost based on
        the detected bearing condition.
      </p>

    </div>

  </div>


  <div className="maintenance-cost-grid">


    <div className="cost-item">

      <span>
        Inspection
      </span>

      <strong>
        ₹{Number(
          result.maintenance_cost?.inspection || 0
        ).toLocaleString("en-IN")}
      </strong>

    </div>


    <div className="cost-item">

      <span>
        Replacement
      </span>

      <strong>
        ₹{Number(
          result.maintenance_cost?.replacement || 0
        ).toLocaleString("en-IN")}
      </strong>

    </div>


    <div className="cost-item">

      <span>
        Labour
      </span>

      <strong>
        ₹{Number(
          result.maintenance_cost?.labour || 0
        ).toLocaleString("en-IN")}
      </strong>

    </div>


  </div>


  <div className="total-cost-box">

    <span>
      Total Estimated Cost
    </span>

    <strong>
      ₹{Number(
        result.maintenance_cost?.total || 0
      ).toLocaleString("en-IN")}
    </strong>

  </div>


  <p className="cost-note">
    Approximate project-based estimate.
    Actual maintenance cost may vary.
  </p>

</div>
            {/* =====================================
                RECOMMENDATION
            ===================================== */}

            <div className="recommendation-box">

              <span>
                Maintenance Recommendation
              </span>


              <p>
                {result.recommendation}
              </p>

            </div>


            {/* =====================================
                DOWNLOAD REPORT
            ===================================== */}

            <button
              type="button"
              className="download-report-button"
              onClick={downloadPredictionReport}
            >

              Download Prediction Report

            </button>


            {/* =====================================
                HISTORY LINK
            ===================================== */}

            <Link
              to="/history"
              className="history-link"
            >

              View Prediction History →

            </Link>

          </section>

        )}


        {/* =========================================
            ERROR CARD
        ========================================= */}

        {result?.error && (

          <section className="error-card">

            <h2>
              Prediction Error
            </h2>


            <p>
              {result.error}
            </p>

          </section>

        )}


      </main>

    </div>

  );

}


export default Prediction;