import { useEffect, useState } from "react";
import { Link } from "react-router";

import "./History.css";


function History() {

  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(false);

  const [updatingId, setUpdatingId] = useState(null);


  // ==========================================
  // COMPARISON
  // ==========================================

  const [comparisonOne, setComparisonOne] = useState("");

  const [comparisonTwo, setComparisonTwo] = useState("");


  // ==========================================
  // FETCH HISTORY
  // ==========================================

  const fetchHistory = async () => {

    setLoading(true);

    try {

      const response = await fetch(
        "http://localhost:5000/api/history"
      );


      if (!response.ok) {

        throw new Error(
          "Failed to fetch prediction history"
        );

      }


      const data = await response.json();


      setHistory(data);

    }

    catch (error) {

      console.error(
        "History Error:",
        error
      );

    }

    finally {

      setLoading(false);

    }

  };


  // ==========================================
  // UPDATE MAINTENANCE STATUS
  // ==========================================

  const updateMaintenanceStatus = async (
    id,
    status
  ) => {

    setUpdatingId(id);

    try {

      const response = await fetch(

        `http://localhost:5000/api/maintenance/${id}`,

        {

          method: "PUT",

          headers: {

            "Content-Type":
              "application/json"

          },

          body: JSON.stringify({

            maintenance_status:
              status

          })

        }

      );


      const data =
        await response.json();


      if (!response.ok) {

        throw new Error(
          data.error ||
          "Failed to update maintenance status"
        );

      }


      // ==================================
      // UPDATE UI IMMEDIATELY
      // ==================================

      setHistory(
        (previousHistory) => {

          return previousHistory.map(
            (item) => {

              if (
                item._id === id
              ) {

                return {

                  ...item,

                  maintenance_status:
                    status

                };

              }


              return item;

            }
          );

        }
      );

    }

    catch (error) {

      console.error(
        "Maintenance Update Error:",
        error
      );


      alert(
        error.message ||
        "Failed to update maintenance status"
      );

    }

    finally {

      setUpdatingId(null);

    }

  };


  // ==========================================
  // LOAD HISTORY
  // ==========================================

  useEffect(() => {

    fetchHistory();

  }, []);


  // ==========================================
  // PRIORITY QUEUE
  // ==========================================

  const highPriority =
    history.filter(
      (item) =>
        item.risk_level?.toUpperCase() ===
        "HIGH"
    );


  const mediumPriority =
    history.filter(
      (item) =>
        item.risk_level?.toUpperCase() ===
        "MEDIUM"
    );


  const lowPriority =
    history.filter(
      (item) =>
        item.risk_level?.toUpperCase() ===
        "LOW"
    );


  // ==========================================
  // SELECTED COMPARISON RECORDS
  // ==========================================

  const selectedOne =
    history.find(
      (item) =>
        item._id === comparisonOne
    );


  const selectedTwo =
    history.find(
      (item) =>
        item._id === comparisonTwo
    );


  // ==========================================
  // COMPARISON ROW
  // ==========================================

  const comparisonValue = (
    record,
    field
  ) => {

    if (!record) {

      return "-";

    }


    if (
      [
        "Mean",
        "Std",
        "RMS",
        "Abs_Max",
        "Peak_to_Peak",
        "Kurtosis"
      ].includes(field)
    ) {

      return (
        record.features?.[field] ??
        "-"
      );

    }


    return record[field] ?? "-";

  };


  // ==========================================
  // UI
  // ==========================================

  return (

    <div className="page">


      {/* ======================================
          HEADER
      ====================================== */}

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



      {/* ======================================
          MAIN
      ====================================== */}

      <main className="history-container">


        {/* ====================================
            PAGE HEADING
        ==================================== */}

        <div className="page-heading">

          <p className="small-title">
            DATABASE RECORDS
          </p>


          <h1>
            Prediction History
          </h1>


          <p>
            Previously generated bearing predictions
            stored in the system.
          </p>

        </div>



        {/* ====================================
            REFRESH
        ==================================== */}

        <div className="history-actions">

          <button
            onClick={fetchHistory}
            disabled={loading}
            className="refresh-button"
          >

            {loading
              ? "Refreshing..."
              : "Refresh History"}

          </button>

        </div>



        {history.length === 0 ? (

          /* ====================================
             EMPTY
          ==================================== */

          <div className="empty-history">

            <h2>
              No Prediction History
            </h2>


            <p>
              Make a prediction to create the
              first history record.
            </p>


            <Link
              to="/prediction"
              className="primary-button"
            >
              Make Prediction
            </Link>

          </div>

        ) : (

          <>


            {/* =====================================================
                MAINTENANCE PRIORITY QUEUE
            ===================================================== */}

            <section className="priority-section">

              <div className="feature-section-heading">

                <p>
                  MAINTENANCE MANAGEMENT
                </p>

                <h2>
                  Maintenance Priority Queue
                </h2>

                <span>
                  Predictions are grouped according to
                  their existing risk level.
                </span>

              </div>



              {/* ==========================================
                  PRIORITY SUMMARY
              ========================================== */}

              <div className="priority-summary">


                <div className="priority-count high">

                  <span>
                    HIGH PRIORITY
                  </span>

                  <strong>
                    {highPriority.length}
                  </strong>

                  <small>
                    Immediate inspection
                  </small>

                </div>



                <div className="priority-count medium">

                  <span>
                    MEDIUM PRIORITY
                  </span>

                  <strong>
                    {mediumPriority.length}
                  </strong>

                  <small>
                    Schedule inspection
                  </small>

                </div>



                <div className="priority-count low">

                  <span>
                    LOW PRIORITY
                  </span>

                  <strong>
                    {lowPriority.length}
                  </strong>

                  <small>
                    Continue monitoring
                  </small>

                </div>

              </div>



              {/* ==========================================
                  QUEUE
              ========================================== */}

              <div className="priority-queue">


                {highPriority.length > 0 && (

                  <div className="priority-group">

                    <div className="priority-group-title high-title">

                      <span>
                        HIGH PRIORITY
                      </span>

                      <strong>
                        {highPriority.length} case(s)
                      </strong>

                    </div>


                    {highPriority.map(
                      (item) => (

                        <div
                          className="priority-item"
                          key={item._id}
                        >

                          <div>

                            <strong>
                              {item.prediction}
                            </strong>

                            <span>
                              Confidence:
                              {" "}
                              {item.confidence_score}%
                            </span>

                          </div>


                          <div>

                            <span>
                              Status
                            </span>

                            <strong>
                              {item.maintenance_status ||
                                "Pending"}
                            </strong>

                          </div>


                          <div className="priority-action">

                            Inspect Immediately

                          </div>

                        </div>

                      )
                    )}

                  </div>

                )}



                {mediumPriority.length > 0 && (

                  <div className="priority-group">

                    <div className="priority-group-title medium-title">

                      <span>
                        MEDIUM PRIORITY
                      </span>

                      <strong>
                        {mediumPriority.length} case(s)
                      </strong>

                    </div>


                    {mediumPriority.map(
                      (item) => (

                        <div
                          className="priority-item"
                          key={item._id}
                        >

                          <div>

                            <strong>
                              {item.prediction}
                            </strong>

                            <span>
                              Confidence:
                              {" "}
                              {item.confidence_score}%
                            </span>

                          </div>


                          <div>

                            <span>
                              Status
                            </span>

                            <strong>
                              {item.maintenance_status ||
                                "Pending"}
                            </strong>

                          </div>


                          <div className="priority-action">

                            Schedule Inspection

                          </div>

                        </div>

                      )
                    )}

                  </div>

                )}



                {lowPriority.length > 0 && (

                  <div className="priority-group">

                    <div className="priority-group-title low-title">

                      <span>
                        LOW PRIORITY
                      </span>

                      <strong>
                        {lowPriority.length} case(s)
                      </strong>

                    </div>


                    {lowPriority.map(
                      (item) => (

                        <div
                          className="priority-item"
                          key={item._id}
                        >

                          <div>

                            <strong>
                              {item.prediction}
                            </strong>

                            <span>
                              Confidence:
                              {" "}
                              {item.confidence_score}%
                            </span>

                          </div>


                          <div>

                            <span>
                              Status
                            </span>

                            <strong>
                              {item.maintenance_status ||
                                "Pending"}
                            </strong>

                          </div>


                          <div className="priority-action">

                            Continue Monitoring

                          </div>

                        </div>

                      )
                    )}

                  </div>

                )}

              </div>

            </section>



            {/* =====================================================
                PREDICTION COMPARISON
            ===================================================== */}

            {history.length >= 2 && (

              <section className="comparison-section">

                <div className="feature-section-heading">

                  <p>
                    ANALYSIS TOOL
                  </p>

                  <h2>
                    Prediction Comparison
                  </h2>

                  <span>
                    Select two previous predictions to
                    compare their results and vibration features.
                  </span>

                </div>



                {/* ==========================================
                    SELECTORS
                ========================================== */}

                <div className="comparison-selectors">


                  <div className="comparison-select-box">

                    <label>
                      Prediction 1
                    </label>

                    <select
                      value={comparisonOne}
                      onChange={(e) =>
                        setComparisonOne(
                          e.target.value
                        )
                      }
                    >

                      <option value="">
                        Select Prediction
                      </option>


                      {history.map(
                        (item) => (

                          <option
                            key={item._id}
                            value={item._id}
                          >

                            {item.prediction}
                            {" - "}
                            {new Date(
                              item.createdAt
                            ).toLocaleDateString()}

                          </option>

                        )
                      )}

                    </select>

                  </div>



                  <div className="comparison-vs">
                    VS
                  </div>



                  <div className="comparison-select-box">

                    <label>
                      Prediction 2
                    </label>

                    <select
                      value={comparisonTwo}
                      onChange={(e) =>
                        setComparisonTwo(
                          e.target.value
                        )
                      }
                    >

                      <option value="">
                        Select Prediction
                      </option>


                      {history.map(
                        (item) => (

                          <option
                            key={item._id}
                            value={item._id}
                          >

                            {item.prediction}
                            {" - "}
                            {new Date(
                              item.createdAt
                            ).toLocaleDateString()}

                          </option>

                        )
                      )}

                    </select>

                  </div>

                </div>



                {/* ==========================================
                    COMPARISON TABLE
                ========================================== */}

                {selectedOne &&
                  selectedTwo && (

                  <div className="comparison-result">

                    <div className="comparison-header">

                      <div>
                        Prediction 1
                      </div>

                      <div>
                        Feature
                      </div>

                      <div>
                        Prediction 2
                      </div>

                    </div>



                    {[
                      ["prediction", "Condition"],
                      ["risk_level", "Risk Level"],
                      ["confidence_score", "Confidence"],
                      ["maintenance_status", "Maintenance Status"],
                      ["Mean", "Mean"],
                      ["Std", "Standard Deviation"],
                      ["RMS", "RMS"],
                      ["Abs_Max", "Absolute Maximum"],
                      ["Peak_to_Peak", "Peak-to-Peak"],
                      ["Kurtosis", "Kurtosis"]
                    ].map(
                      ([field, label]) => (

                        <div
                          className="comparison-row"
                          key={field}
                        >

                          <strong>
                            {comparisonValue(
                              selectedOne,
                              field
                            )}
                            {field ===
                              "confidence_score" &&
                              "%"}
                          </strong>


                          <span>
                            {label}
                          </span>


                          <strong>
                            {comparisonValue(
                              selectedTwo,
                              field
                            )}
                            {field ===
                              "confidence_score" &&
                              "%"}
                          </strong>

                        </div>

                      )
                    )}



                    {/* ==================================
                        RECOMMENDATIONS
                    ================================== */}

                    <div className="comparison-recommendations">

                      <div>

                        <span>
                          Prediction 1 Recommendation
                        </span>

                        <p>
                          {selectedOne.recommendation}
                        </p>

                      </div>


                      <div>

                        <span>
                          Prediction 2 Recommendation
                        </span>

                        <p>
                          {selectedTwo.recommendation}
                        </p>

                      </div>

                    </div>

                  </div>

                )}

              </section>

            )}



            {/* =====================================================
                HISTORY LIST
            ===================================================== */}

            <div className="history-list">

              {history.map((item) => (

                <div
                  className="history-item"
                  key={item._id}
                >


                  {/* =================================
                      HISTORY TITLE
                  ================================= */}

                  <div className="history-title">

                    <h2>
                      {item.prediction}
                    </h2>


                    <span>
                      {new Date(
                        item.createdAt
                      ).toLocaleString()}
                    </span>

                  </div>



                  {/* =================================
                      DATA GIVEN
                  ================================= */}

                  <div className="history-section">

                    <h3>
                      Data Given
                    </h3>


                    <div className="data-grid">


                      <div>

                        <span>
                          Mean
                        </span>

                        <strong>
                          {item.features?.Mean}
                        </strong>

                      </div>


                      <div>

                        <span>
                          Std
                        </span>

                        <strong>
                          {item.features?.Std}
                        </strong>

                      </div>


                      <div>

                        <span>
                          RMS
                        </span>

                        <strong>
                          {item.features?.RMS}
                        </strong>

                      </div>


                      <div>

                        <span>
                          Abs Max
                        </span>

                        <strong>
                          {item.features?.Abs_Max}
                        </strong>

                      </div>


                      <div>

                        <span>
                          Peak-to-Peak
                        </span>

                        <strong>
                          {item.features?.Peak_to_Peak}
                        </strong>

                      </div>


                      <div>

                        <span>
                          Kurtosis
                        </span>

                        <strong>
                          {item.features?.Kurtosis}
                        </strong>

                      </div>

                    </div>

                  </div>



                  {/* =================================
                      PREDICTION RESULT
                  ================================= */}

                  <div className="history-result-grid">


                    <div>

                      <span>
                        Condition
                      </span>

                      <strong>
                        {item.prediction}
                      </strong>

                    </div>


                    <div>

                      <span>
                        Confidence
                      </span>

                      <strong>
                        {item.confidence_score}%
                      </strong>

                    </div>


                    <div>

                      <span>
                        Risk
                      </span>

                      <strong>
                        {item.risk_level}
                      </strong>

                    </div>

                  </div>



                  {/* =================================
                      CONFIDENCE BAR
                  ================================= */}

                  <div className="history-confidence">

                    <div className="history-confidence-header">

                      <span>
                        Model Confidence
                      </span>


                      <strong>
                        {item.confidence_score}%
                      </strong>

                    </div>


                    <div className="history-confidence-bar">

                      <div
                        className="history-confidence-fill"
                        style={{
                          width:
                            `${item.confidence_score}%`
                        }}
                      ></div>

                    </div>

                  </div>



                  {/* =================================
                      RECOMMENDATION
                  ================================= */}

                  <div className="history-recommendation">

                    <span>
                      Maintenance Recommendation
                    </span>


                    <p>
                      {item.recommendation}
                    </p>

                  </div>



                  {/* =================================
                      MAINTENANCE STATUS TRACKER
                  ================================= */}

                  <div className="maintenance-history">


                    <div className="maintenance-history-title">

                      Maintenance Status Tracker

                    </div>



                    {/* =================================
                        THREE STEPS
                    ================================= */}

                    <div className="maintenance-steps">


                      {/* STEP 1 */}

                      <div
                        className={`maintenance-step ${
                          item.maintenance_status ===
                            "Pending" ||
                          item.maintenance_status ===
                            "Inspection Completed" ||
                          item.maintenance_status ===
                            "Maintenance Completed"
                            ? "active pending-step"
                            : ""
                        }`}
                      >

                        <div className="maintenance-step-circle">
                          1
                        </div>


                        <div className="maintenance-step-content">

                          <strong>
                            Pending
                          </strong>

                          <span>
                            Maintenance pending
                          </span>

                        </div>

                      </div>



                      <div className="maintenance-step-line"></div>



                      {/* STEP 2 */}

                      <div
                        className={`maintenance-step ${
                          item.maintenance_status ===
                            "Inspection Completed" ||
                          item.maintenance_status ===
                            "Maintenance Completed"
                            ? "active inspection-step"
                            : ""
                        }`}
                      >

                        <div className="maintenance-step-circle">
                          2
                        </div>


                        <div className="maintenance-step-content">

                          <strong>
                            Inspection Completed
                          </strong>

                          <span>
                            Bearing inspection completed
                          </span>

                        </div>

                      </div>



                      <div className="maintenance-step-line"></div>



                      {/* STEP 3 */}

                      <div
                        className={`maintenance-step ${
                          item.maintenance_status ===
                            "Maintenance Completed"
                            ? "active completed-step"
                            : ""
                        }`}
                      >

                        <div className="maintenance-step-circle">
                          3
                        </div>


                        <div className="maintenance-step-content">

                          <strong>
                            Maintenance Completed
                          </strong>

                          <span>
                            Maintenance successfully completed
                          </span>

                        </div>

                      </div>

                    </div>



                    {/* =================================
                        CURRENT STATUS
                    ================================= */}

                    <div className="current-maintenance-status">

                      Current Status:

                      <strong>
                        {item.maintenance_status ||
                          "Pending"}
                      </strong>

                    </div>



                    {/* =================================
                        STATUS SELECT
                    ================================= */}

                    <div className="maintenance-update-row">

                      <select
                        value={
                          item.maintenance_status ||
                          "Pending"
                        }

                        onChange={(e) =>
                          updateMaintenanceStatus(
                            item._id,
                            e.target.value
                          )
                        }

                        disabled={
                          updatingId ===
                          item._id
                        }
                      >

                        <option value="Pending">
                          Pending
                        </option>

                        <option value="Inspection Completed">
                          Inspection Completed
                        </option>

                        <option value="Maintenance Completed">
                          Maintenance Completed
                        </option>

                      </select>


                      <span>

                        {updatingId ===
                        item._id
                          ? "Updating..."
                          : "Update Status"}

                      </span>

                    </div>



                    {/* =================================
                        COMPLETED MESSAGE
                    ================================= */}

                    {item.maintenance_status ===
                      "Maintenance Completed" && (

                      <div className="completed-message">

                        Maintenance completed successfully.

                      </div>

                    )}

                  </div>

                </div>

              ))}

            </div>

          </>

        )}

      </main>

    </div>

  );

}


export default History;