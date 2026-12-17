import { useState } from "react";
import { Link } from "react-router";

import "./About.css";
import outerRaceFault from "../assets/out.png";
import ballFault from "../assets/ball.png";
import cageFault from "../assets/cage.png";
function About() {
  const [selectedFault, setSelectedFault] = useState("Healthy");

 const faults = [
  {
    name: "Healthy",
    component: "Normal Bearing Condition",
    description:
      "No fault is detected. The bearing is working normally.",
    image:
      "https://m.media-amazon.com/images/I/61IqIz62s6L.jpg"
  },

  {
    name: "Inner Race Fault",
    component: "Inner Race",
    description:
      "The inner race is damaged or worn, which can increase vibration during operation.",
    image:
      "https://i.imgur.com/TPbG2.jpg"
  },

  {
    name: "Outer Race Fault",
    component: "Outer Race",
    description:
      "The outer race is damaged or worn, which can affect normal bearing operation.",
   image: outerRaceFault
  },

  {
    name: "Ball Fault",
    component: "Rolling Element",
    description:
      "The rolling element has a defect that can increase vibration and affect bearing performance.",
    image: ballFault
  },
  {
    name: "Cage Fault",
    component: "Bearing Cage",
    description:
      "The bearing cage is damaged or fractured, which can affect the movement and spacing of the rolling elements.",
    image: cageFault
  },
 ];

  const selectedFaultData = faults.find(
    (fault) => fault.name === selectedFault
  );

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
    Dataset Upload</Link>
        </nav>

      </header>


      <main className="about-container">

        <div className="page-heading">

          <p className="small-title">
            ABOUT THE SYSTEM
          </p>

          <h1>
            Bearing Fault Detection System
          </h1>

          <p>
            AI-based bearing condition monitoring
            and maintenance recommendation system.
          </p>

        </div>


        {/* SYSTEM OVERVIEW */}

        <section className="about-card">

          <h2>
            System Overview
          </h2>

          <p>
            This system uses machine learning to
            identify different bearing conditions
            from vibration-based statistical features.
            After classification, the system provides
            a risk level and maintenance recommendation.
          </p>

        </section>


        {/* MACHINE LEARNING MODEL */}

        <section className="about-card">

          <h2>
            Machine Learning Model
          </h2>

          <div className="info-grid">

            <div>
              <span>Algorithm</span>

              <strong>
                Random Forest Classifier
              </strong>
            </div>

            <div>
              <span>Learning Type</span>

              <strong>
                Supervised Learning
              </strong>
            </div>

            <div>
              <span>Number of Classes</span>

              <strong>
                5
              </strong>
            </div>

          </div>

        </section>


        {/* INPUT FEATURES */}

        <section className="about-card">

          <h2>
            Input Features
          </h2>

          <div className="tag-grid">

            <span>Mean</span>
            <span>Standard Deviation</span>
            <span>RMS</span>
            <span>Absolute Maximum</span>
            <span>Peak-to-Peak</span>
            <span>Kurtosis</span>

          </div>

        </section>


        {/* FAULT CLASSES */}

        <section className="about-card fault-info-card">

          <h2>
            Fault Classes
          </h2>

          <p className="about-fault-description">
            Select a fault to view its details.
          </p>


          <div className="about-fault-selector">

            {faults.map((fault) => (

              <button
                key={fault.name}
                type="button"
                className={`about-fault-option ${
                  selectedFault === fault.name
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                  setSelectedFault(fault.name)
                }
                aria-pressed={
                  selectedFault === fault.name
                }
              >

                <span>
                  {fault.name}
                </span>

                <span className="about-fault-line"></span>

              </button>

            ))}

          </div>


          {selectedFaultData && (
<div className="about-fault-detail">

  <div className="about-fault-detail-top"></div>

  <div className="about-fault-detail-content">

    {/* LEFT SIDE */}

    <div className="about-fault-info">

      <p className="about-fault-label">
        BEARING CONDITION
      </p>

      <h3>
        {selectedFaultData.name}
      </h3>

      <p className="about-fault-component">
        {selectedFaultData.component}
      </p>

      <div className="about-fault-divider"></div>

      <p className="about-fault-text">
        {selectedFaultData.description}
      </p>

    </div>


    {/* RIGHT SIDE - ANIMATED IMAGE */}

    <div className="about-fault-visual">

      <img
        src={selectedFaultData.image}
        alt={`${selectedFaultData.name} bearing condition`}
      />

      <div className="visual-label">
        {selectedFaultData.name}
      </div>

    </div>

  </div>

</div>
            

          )}

        </section>


        {/* TECHNOLOGY STACK */}

        <section className="about-card">

          <h2>
            Technology Stack
          </h2>

          <div className="stack-grid">

            <div>React</div>
            <div>Node.js</div>
            <div>Express.js</div>
            <div>Python</div>
            <div>Flask</div>
            <div>Scikit-learn</div>
            <div>MongoDB Atlas</div>

          </div>

        </section>

      </main>

    </div>
  );
}

export default About;