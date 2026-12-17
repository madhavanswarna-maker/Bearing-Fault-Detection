from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib


app = Flask(__name__)
CORS(app)


# =========================================================
# LOAD TRAINED MODEL
# =========================================================

model = joblib.load(
    "models/random_forest_model.pkl"
)


# =========================================================
# FEATURES USED BY THE MODEL
# =========================================================

FEATURES = [
    "Mean",
    "Std",
    "RMS",
    "Abs_Max",
    "Peak_to_Peak",
    "Kurtosis"
]


# =========================================================
# FEATURE IMPORTANCE
# =========================================================

feature_importance = dict(
    zip(
        FEATURES,
        model.feature_importances_
    )
)


# =========================================================
# RISK LEVEL + MAINTENANCE RECOMMENDATION
# =========================================================
#
# Risk logic:
#
# Healthy
#   -> LOW
#
# Fault + confidence >= 80
#   -> HIGH
#
# Fault + confidence 60 to 79.99
#   -> MEDIUM
#
# Fault + confidence < 60
#   -> MEDIUM
#
# This gives 3 risk levels without changing
# the ML prediction itself.
# =========================================================

def get_risk_and_recommendation(
    condition,
    confidence_score
):

    # -----------------------------------------------------
    # HEALTHY CONDITION
    # -----------------------------------------------------

    if condition == "Healthy":

        return (
            "LOW",
            "Bearing condition is healthy. "
            "Continue normal operation and perform regular monitoring."
        )


    # -----------------------------------------------------
    # FAULT CONDITIONS
    # -----------------------------------------------------

    elif condition in [
        "Ball Fault",
        "Inner Race Fault",
        "Outer Race Fault",
        "Cage Fault"
    ]:

        # High confidence fault
        if confidence_score >= 80:

            return (
                "HIGH",
                f"{condition} detected with high model confidence. "
                "Inspect the bearing and schedule maintenance as soon as possible."
            )

        # Medium confidence fault
        else:

            return (
                "MEDIUM",
                f"{condition} detected with moderate model confidence. "
                "Inspect the bearing and schedule maintenance within 7 days."
            )


    # -----------------------------------------------------
    # UNKNOWN CONDITION
    # -----------------------------------------------------

    else:

        return (
            "UNKNOWN",
            "Further inspection is required."
        )


# =========================================================
# CONDITION-SPECIFIC FAULT EXPLANATIONS
# =========================================================

FAULT_EXPLANATIONS = {

    "Healthy": {

        "title":
            "Healthy Condition",

        "summary":
            "The bearing vibration characteristics are consistent "
            "with the healthy operating pattern learned by the model. "
            "No significant vibration pattern associated with inner "
            "race, outer race, ball, or cage damage was identified "
            "from the supplied features.",

        "cause":
            "The bearing is operating without a detected fault pattern.",

        "mechanism":
            "Under normal operation, the rolling elements, inner race, "
            "outer race, and cage move smoothly with relatively stable "
            "vibration characteristics.",

        "action":
            "Continue routine monitoring and preventive maintenance."
    },


    "Inner Race Fault": {

        "title":
            "Inner Race Fault",

        "summary":
            "The bearing has been classified as having an inner race "
            "fault based on its vibration characteristics.",

        "cause":
            "Inner race faults can develop due to surface wear, "
            "pitting, cracking, excessive loading, lubrication "
            "problems, or long-term operation.",

        "mechanism":
            "When a damaged section of the inner race passes through "
            "the rolling contact zone, it produces repeated impact "
            "forces. These impacts create abnormal vibration patterns "
            "that can indicate inner race deterioration.",

        "action":
            "Inspect the bearing for inner race damage, surface wear, "
            "lubrication condition, and abnormal vibration."
    },


    "Outer Race Fault": {

        "title":
            "Outer Race Fault",

        "summary":
            "The bearing has been classified as having an outer race "
            "fault based on its vibration characteristics.",

        "cause":
            "Outer race faults can develop due to surface fatigue, "
            "excessive loading, misalignment, contamination, "
            "lubrication problems, or prolonged operation.",

        "mechanism":
            "As rolling elements pass over a damaged area on the outer "
            "race, repeated impact forces are generated. These impacts "
            "change the vibration pattern and can indicate outer race "
            "deterioration.",

        "action":
            "Inspect the outer race for pitting, cracks, wear, "
            "contamination, and lubrication issues."
    },


    "Ball Fault": {

        "title":
            "Ball Fault",

        "summary":
            "The bearing has been classified as having a rolling-element "
            "or ball fault based on its vibration characteristics.",

        "cause":
            "Ball faults can develop due to surface fatigue, wear, "
            "contamination, inadequate lubrication, excessive load, "
            "or repeated operating stress.",

        "mechanism":
            "A damaged rolling element creates abnormal contact and "
            "impact as it rotates through the bearing. These repeated "
            "impacts modify the vibration characteristics and can "
            "indicate ball deterioration.",

        "action":
            "Inspect the rolling elements for surface damage, wear, "
            "cracks, and lubrication problems."
    },


    "Cage Fault": {

        "title":
            "Cage Fault",

        "summary":
            "The bearing has been classified as having a cage fault "
            "based on its vibration characteristics.",

        "cause":
            "Cage faults can develop due to excessive vibration, "
            "misalignment, lubrication problems, wear, contamination, "
            "or mechanical damage.",

        "mechanism":
            "Damage or instability in the cage can disturb the spacing "
            "and movement of the rolling elements. This produces "
            "irregular motion and abnormal vibration patterns.",

        "action":
            "Inspect the cage, rolling elements, lubrication condition, "
            "and bearing alignment."
    }
}


# =========================================================
# GET CONDITION-SPECIFIC EXPLANATION
# =========================================================

def generate_fault_explanation(
    condition,
    feature_importance_values
):

    try:

        # -------------------------------------------------
        # GET CONDITION EXPLANATION
        # -------------------------------------------------

        explanation = FAULT_EXPLANATIONS.get(
            condition,
            {
                "title": "Unknown Condition",

                "summary":
                    "The model identified a condition that "
                    "does not have a predefined explanation.",

                "cause":
                    "Further analysis is required.",

                "mechanism":
                    "The available information is insufficient "
                    "to describe the condition.",

                "action":
                    "Perform further inspection and analysis."
            }
        )


        # -------------------------------------------------
        # SORT MODEL FEATURES BY IMPORTANCE
        # -------------------------------------------------

        sorted_features = sorted(
            feature_importance_values.items(),
            key=lambda item: item[1],
            reverse=True
        )


        # -------------------------------------------------
        # GET TOP 3 MODEL FEATURES
        # -------------------------------------------------

        top_features = sorted_features[:3]


        # -------------------------------------------------
        # FEATURE DISPLAY NAMES
        # -------------------------------------------------

        feature_names = {

            "Mean":
                "Mean",

            "Std":
                "Standard Deviation",

            "RMS":
                "RMS",

            "Abs_Max":
                "Absolute Maximum",

            "Peak_to_Peak":
                "Peak-to-Peak",

            "Kurtosis":
                "Kurtosis"
        }


        # -------------------------------------------------
        # CREATE READABLE FEATURE LIST
        # -------------------------------------------------

        readable_features = []


        for name, importance in top_features:

            display_name = feature_names.get(
                name,
                name
            )

            readable_features.append({

                "feature":
                    display_name,

                "importance":
                    round(
                        float(importance),
                        2
                    )
            })


        # -------------------------------------------------
        # RETURN PROFESSIONAL EXPLANATION
        # -------------------------------------------------

        return {

            "title":
                explanation["title"],

            "summary":
                explanation["summary"],

            "cause":
                explanation["cause"],

            "mechanism":
                explanation["mechanism"],

            "action":
                explanation["action"],

            "top_features":
                readable_features
        }


    except Exception as error:

        print(
            "Fault Explanation Error:",
            error
        )


        return {

            "title":
                condition,

            "summary":
                f"The model detected {condition}.",

            "cause":
                "Additional inspection is recommended.",

            "mechanism":
                "The detected condition is based on "
                "the vibration characteristics supplied "
                "to the trained model.",

            "action":
                "Perform further inspection.",

            "top_features":
                []
        }


# =========================================================
# PREDICTION API
# =========================================================

@app.route(
    "/predict",
    methods=["POST"]
)
def predict():

    try:

        # -------------------------------------------------
        # GET INPUT DATA
        # -------------------------------------------------

        data = request.get_json()


        # -------------------------------------------------
        # CREATE INPUT DATAFRAME
        # -------------------------------------------------

        input_data = pd.DataFrame(

            [[
                float(data["Mean"]),
                float(data["Std"]),
                float(data["RMS"]),
                float(data["Abs_Max"]),
                float(data["Peak_to_Peak"]),
                float(data["Kurtosis"])
            ]],

            columns=FEATURES

        )


        # -------------------------------------------------
        # ML PREDICTION
        # -------------------------------------------------

        prediction = model.predict(
            input_data
        )


        # -------------------------------------------------
        # PREDICTION PROBABILITIES
        # -------------------------------------------------

        probabilities = model.predict_proba(
            input_data
        )


        # -------------------------------------------------
        # PREDICTED CONDITION
        # -------------------------------------------------

        condition = prediction[0]


        # -------------------------------------------------
        # CONFIDENCE SCORE
        # -------------------------------------------------

        confidence_score = round(

            float(
                max(probabilities[0])
            ) * 100,

            2

        )


        # -------------------------------------------------
        # RISK + RECOMMENDATION
        # -------------------------------------------------

        risk_level, recommendation = (

            get_risk_and_recommendation(

                condition,

                confidence_score

            )

        )


        # -------------------------------------------------
        # FEATURE IMPORTANCE FOR VISUALIZATION
        # -------------------------------------------------

        feature_visualization = {}


        for feature in FEATURES:

            feature_visualization[feature] = round(

                float(
                    feature_importance[feature]
                ) * 100,

                2

            )


        # -------------------------------------------------
        # CONDITION-SPECIFIC EXPLANATION
        # -------------------------------------------------

        fault_explanation = (

            generate_fault_explanation(

                condition,

                feature_visualization

            )

        )


        # -------------------------------------------------
        # RETURN RESULT
        # -------------------------------------------------

        return jsonify({

            "prediction":
                condition,

            "confidence_score":
                confidence_score,

            "risk_level":
                risk_level,

            "recommendation":
                recommendation,


            # -------------------------------------------------
            # MODEL FEATURE IMPORTANCE
            # -------------------------------------------------

            "feature_importance": {

                "Mean":
                    round(
                        float(
                            model.feature_importances_[0]
                        ) * 100,
                        2
                    ),

                "Std":
                    round(
                        float(
                            model.feature_importances_[1]
                        ) * 100,
                        2
                    ),

                "RMS":
                    round(
                        float(
                            model.feature_importances_[2]
                        ) * 100,
                        2
                    ),

                "Abs_Max":
                    round(
                        float(
                            model.feature_importances_[3]
                        ) * 100,
                        2
                    ),

                "Peak_to_Peak":
                    round(
                        float(
                            model.feature_importances_[4]
                        ) * 100,
                        2
                    ),

                "Kurtosis":
                    round(
                        float(
                            model.feature_importances_[5]
                        ) * 100,
                        2
                    )
            },


            # -------------------------------------------------
            # CONDITION-SPECIFIC EXPLANATION
            # -------------------------------------------------

            "fault_explanation":
                fault_explanation

        })


    except Exception as e:

        print(
            "Prediction Error:",
            e
        )

        return jsonify({

            "error":
                str(e)

        }), 400


# =========================================================
# RUN FLASK SERVER
# =========================================================

if __name__ == "__main__":

    app.run(

        host="0.0.0.0",

        port=5001,

        debug=True

    )