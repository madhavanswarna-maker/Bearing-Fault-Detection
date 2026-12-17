import { useEffect, useState } from "react";
import { Link } from "react-router";

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import "./Dashboard.css";


function Dashboard() {

    const [history, setHistory] = useState([]);
    const [trend, setTrend] = useState([]);

    const [loading, setLoading] = useState(true);
    const [systemActive, setSystemActive] = useState(false);


    // =========================================
    // SYSTEM STATUS
    // =========================================

    useEffect(() => {

        const checkSystemStatus = async () => {

            try {

                const response = await fetch(
                    "http://localhost:5000/api/status"
                );

                if (!response.ok) {
                    throw new Error("Backend offline");
                }

                const data = await response.json();

                setSystemActive(
                    data.status === "active"
                );

            } catch (error) {

                console.error(
                    "System Status Error:",
                    error
                );

                setSystemActive(false);
            }
        };


        checkSystemStatus();

    }, []);


    // =========================================
    // FETCH PREDICTION HISTORY
    // =========================================

    useEffect(() => {

        const fetchHistory = async () => {

            try {

                const response = await fetch(
                    "http://localhost:5000/api/history"
                );

                if (!response.ok) {
                    throw new Error(
                        "Failed to fetch history"
                    );
                }

                const data = await response.json();

                setHistory(
                    Array.isArray(data)
                        ? data
                        : []
                );

            } catch (error) {

                console.error(
                    "Dashboard Error:",
                    error
                );

            } finally {

                setLoading(false);
            }
        };


        fetchHistory();

    }, []);


    // =========================================
    // FETCH FAULT TREND
    // =========================================

    useEffect(() => {

        const fetchFaultTrend = async () => {

            try {

                const response = await fetch(
                    "http://localhost:5000/api/fault-trend"
                );

                if (!response.ok) {
                    throw new Error(
                        "Failed to fetch fault trend"
                    );
                }

                const data = await response.json();

                setTrend(
                    Array.isArray(data)
                        ? data
                        : []
                );

            } catch (error) {

                console.error(
                    "Fault Trend Error:",
                    error
                );
            }
        };


        fetchFaultTrend();

    }, []);


    // =========================================
    // DASHBOARD COUNTS
    // =========================================

    const totalPredictions =
        history.length;


    const healthyCount =
        history.filter(
            (item) =>
                item.prediction === "Healthy"
        ).length;


    const faultCount =
        history.filter(
            (item) =>
                item.prediction !== "Healthy"
        ).length;


    const highRiskCount =
        history.filter(
            (item) =>
                item.risk_level === "HIGH"
        ).length;


    // =========================================
    // FAULT DISTRIBUTION
    // =========================================

    const faultDistribution = {

        Healthy: healthyCount,

        "Inner Race Fault":
            history.filter(
                (item) =>
                    item.prediction ===
                    "Inner Race Fault"
            ).length,

        "Outer Race Fault":
            history.filter(
                (item) =>
                    item.prediction ===
                    "Outer Race Fault"
            ).length,

        "Ball Fault":
            history.filter(
                (item) =>
                    item.prediction ===
                    "Ball Fault"
            ).length,

        "Cage Fault":
            history.filter(
                (item) =>
                    item.prediction ===
                    "Cage Fault"
            ).length
    };


    const maxFaultCount =
        Math.max(
            ...Object.values(
                faultDistribution
            ),
            1
        );


    // =========================================
    // UI
    // =========================================

    return (

        <div className="page">

            {/* =================================
                HEADER
            ================================= */}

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


            {/* =================================
                MAIN DASHBOARD
            ================================= */}

            <main className="dashboard-container">


                {/* SYSTEM STATUS */}

                <div
                    className={`system-status ${
                        systemActive
                            ? "active"
                            : "offline"
                    }`}
                >

                    <span className="status-dot"></span>

                    {systemActive
                        ? "System Active"
                        : "System Offline"}

                </div>


                {/* PAGE HEADING */}

                <div className="page-heading">

                    <p className="small-title">
                        SYSTEM OVERVIEW
                    </p>

                    <h1>
                        Dashboard
                    </h1>

                    <p>
                        Real-time overview of bearing
                        predictions and detected fault
                        conditions.
                    </p>

                </div>


                {/* =================================
                    DASHBOARD STATS
                ================================= */}

                <section className="dashboard-stats">

                    <div className="dashboard-card">

                        <span>
                            Total Predictions
                        </span>

                        <strong>
                            {loading
                                ? "..."
                                : totalPredictions}
                        </strong>

                    </div>


                    <div className="dashboard-card">

                        <span>
                            Healthy
                        </span>

                        <strong>
                            {loading
                                ? "..."
                                : healthyCount}
                        </strong>

                    </div>


                    <div className="dashboard-card">

                        <span>
                            Fault Detected
                        </span>

                        <strong>
                            {loading
                                ? "..."
                                : faultCount}
                        </strong>

                    </div>


                    <div className="dashboard-card">

                        <span>
                            High Risk
                        </span>

                        <strong>
                            {loading
                                ? "..."
                                : highRiskCount}
                        </strong>

                    </div>

                </section>


                {/* =================================
                    FAULT TREND
                ================================= */}

                <section className="dashboard-section">

                    <h2>
                        Fault Trend
                    </h2>

                    <p>
                        Number of predictions recorded
                        over time
                    </p>


                    {trend.length === 0 ? (

                        <div className="no-prediction">

                            <h3>
                                No trend data available
                            </h3>

                            <p>
                                Make predictions to see
                                the fault trend chart.
                            </p>

                        </div>

                    ) : (

                        <div
                            style={{
                                width: "100%",
                                height: "280px",
                                marginTop: "15px"
                            }}
                        >

                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                            >

                                <LineChart
                                    data={trend}
                                    margin={{
                                        top: 10,
                                        right: 20,
                                        left: 10,
                                        bottom: 10
                                    }}
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                    />

                                    <XAxis
                                        dataKey="date"
                                    />

                                    <YAxis
                                        allowDecimals={false}
                                    />

                                    <Tooltip />


                                    <Line
                                        type="monotone"
                                        dataKey="count"
                                        stroke="#8d6e63"
                                        strokeWidth={3}
                                        dot={{ r: 5 }}
                                        activeDot={{ r: 7 }}
                                    />

                                </LineChart>

                            </ResponsiveContainer>

                        </div>

                    )}

                </section>


                {/* =================================
                    FAULT DISTRIBUTION
                ================================= */}

                <section className="dashboard-section">

                    <h2>
                        Fault Distribution
                    </h2>


                    <p>
                        Distribution of detected bearing
                        conditions
                    </p>


                    <div className="fault-distribution">

                        {Object.entries(
                            faultDistribution
                        ).map(
                            ([fault, count]) => {

                                const percentage =
                                    totalPredictions > 0
                                        ? (
                                            count /
                                            totalPredictions
                                        ) * 100
                                        : 0;


                                const barWidth =
                                    (
                                        count /
                                        maxFaultCount
                                    ) * 100;


                                return (

                                    <div
                                        className="fault-stat"
                                        key={fault}
                                    >

                                        <div className="fault-label">

                                            <span>
                                                {fault}
                                            </span>

                                            <strong>
                                                {percentage.toFixed(1)}%
                                            </strong>

                                        </div>


                                        <div className="bar">

                                            <div
                                                className="bar-fill"
                                                style={{
                                                    width:
                                                        `${barWidth}%`
                                                }}
                                            ></div>

                                        </div>

                                    </div>

                                );
                            }
                        )}

                    </div>

                </section>


                {/* =================================
                    LATEST PREDICTION
                ================================= */}

                <section className="dashboard-section latest-section">

                    <div className="latest-header">

                        <div>

                            <h2>
                                Latest Prediction
                            </h2>

                            <p>
                                Most recent bearing analysis
                            </p>

                        </div>


                        <Link
                            to="/prediction"
                            className="dashboard-action"
                        >
                            New Prediction →
                        </Link>

                    </div>


                    {history.length === 0 ? (

                        <div className="no-prediction">

                            <h3>
                                No predictions yet
                            </h3>

                            <p>
                                Make your first bearing
                                prediction to see the
                                result here.
                            </p>


                            <Link
                                to="/prediction"
                                className="primary-button"
                            >
                                Start Prediction
                            </Link>

                        </div>

                    ) : (

                        <div className="latest-prediction">

                            <div>

                                <span>
                                    Predicted Condition
                                </span>

                                <strong>
                                    {history[0].prediction}
                                </strong>

                            </div>


                            <div>

                                <span>
                                    Risk Level
                                </span>

                                <strong>
                                    {history[0].risk_level}
                                </strong>

                            </div>


                            <div className="latest-recommendation">

                                <span>
                                    Maintenance
                                    Recommendation
                                </span>

                                <p>
                                    {
                                        history[0]
                                            .recommendation
                                    }
                                </p>

                            </div>

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}


export default Dashboard;