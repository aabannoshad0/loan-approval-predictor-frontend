
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import joblib
from pathlib import Path

# Initialize FastAPI
app = FastAPI(title="Loan Approval Prediction API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://loan-approval-predictor-frontend.vercel.app"
    ],
    allow_origin_regex=r"https://loan-approval-predictor-.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Allow Next.js frontend to connect
allow_origins=[
    "http://localhost:3000",
    "https://loan-approval-predictor-frontend.vercel.app",
    "https://loan-approval-predictor-frontend-83oadu3v7-aabannoshad0-4771.vercel.app"
],


# Load saved model and preprocessor
BASE_DIR = Path(__file__).resolve().parent.parent

model = joblib.load(BASE_DIR / "artifacts" / "knn_model.pkl")
preprocessor = joblib.load(BASE_DIR / "artifacts" / "preprocessor.pkl")


# Applicant input format
class LoanApplicant(BaseModel):
    Gender: str
    Married: str
    Dependents: str
    Education: str
    Self_Employed: str
    ApplicantIncome: float
    CoapplicantIncome: float
    LoanAmount: float
    Loan_Amount_Term: float
    Credit_History: float
    Property_Area: str


# Home route
@app.get("/")
def home():
    return {
        "message": "Loan Approval Prediction API is running!"
    }


# Prediction route
@app.post("/predict")
def predict_loan(applicant: LoanApplicant):

    # Convert input into DataFrame
    input_data = pd.DataFrame([applicant.model_dump()])

    # Apply preprocessing
    processed_data = preprocessor.transform(input_data)

    # Make prediction
    prediction = model.predict(processed_data)[0]

    # Convert prediction into result
    result = "Approved" if prediction == 1 else "Rejected"

    return {
        "prediction": int(prediction),
        "result": result,
        "disclaimer": "This is an educational machine learning prediction, not an actual lending decision."
    }

