import { useState } from "react";
import { Link } from "react-router";

import "./Home.css";

export default function Home() {

  return (
    <div className="page">

      <header className="top-header">

        <div className="logo">
          Bearing Fault Detection
        </div>

        <nav>
          <Link to="/">Home</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/prediction">Prediction</Link>
          <Link to="/history">History</Link>
          <Link to="/about">About</Link>
          <Link to="/dataset-upload">
    Dataset Upload
</Link>
        </nav>

      </header>

      <main className="home-container">

        {/* HERO */}

        <section className="hero">

          <div className="hero-content">

            <p className="small-title">
              AI-BASED CONDITION MONITORING
            </p>

            <h1>
              Bearing Fault Detection
              <br />
              & Maintenance Recommendation
            </h1>

            <p className="hero-description">
              An AI-based system that analyzes vibration
              features to identify bearing conditions and
              provide maintenance recommendations.
            </p>

            <div className="hero-buttons">

              <Link
                to="/prediction"
                className="primary-button"
              >
                Start Prediction
              </Link>

              <Link
                to="/history"
                className="secondary-button"
              >
                View History
              </Link>

            </div>

          </div>

          <div className="hero-card">

            <div className="machine-icon">
              ⚙
            </div>

            <h2>
              Intelligent Bearing Monitoring
            </h2>

            <p>
              Detect bearing faults using machine
              learning and receive maintenance guidance.
            </p>

          </div>

        </section>


        {/* HOW SYSTEM WORKS */}

        <section className="home-section">

          <h2>
            How the System Works
          </h2>

          <div className="feature-grid">

            <div className="feature-card">

              <div className="feature-number">
                01
              </div>

              <h3>
                Enter Features
              </h3>

              <p>
                Provide six vibration-based statistical
                features of the bearing signal.
              </p>

            </div>

            <div className="feature-card">

              <div className="feature-number">
                02
              </div>

              <h3>
                ML Prediction
              </h3>

              <p>
                The Random Forest model analyzes the
                input and predicts the bearing condition.
              </p>

            </div>

            <div className="feature-card">

              <div className="feature-number">
                03
              </div>

              <h3>
                Recommendation
              </h3>

              <p>
                The system provides a risk level and
                maintenance recommendation.
              </p>

            </div>

          </div>

        </section>


        {/* FAULT CLASSES */}

        

      </main>

    </div>
  );
}