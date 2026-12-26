
"use client";

import { useState } from "react";

export default function Home() {
  const [form, setForm] = useState({
    Gender: "Male",
    Married: "Yes",
    Dependents: "0",
    Education: "Graduate",
    Self_Employed: "No",
    ApplicantIncome: "5000",
    CoapplicantIncome: "0",
    LoanAmount: "150",
    Loan_Amount_Term: "360",
    Credit_History: "1",
    Property_Area: "Urban",
  });

  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setResult("");
    setError("");

    try {
      const response = await fetch("https://loan-approval-predictor-api.vercel.app/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          ApplicantIncome: Number(form.ApplicantIncome),
          CoapplicantIncome: Number(form.CoapplicantIncome),
          LoanAmount: Number(form.LoanAmount),
          Loan_Amount_Term: Number(form.Loan_Amount_Term),
          Credit_History: Number(form.Credit_History),
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to get prediction. Check your inputs.");
      }

      const data = await response.json();
      setResult(data.result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10 text-slate-900 md:px-8">
      <div className="mx-auto max-w-5xl">

        <header className="mb-10 text-center">
          <div className="mb-4 inline-block rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">
            MACHINE LEARNING PROJECT
          </div>

          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            Loan Approval Predictor
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            Enter applicant information to receive a loan
            approval prediction powered by a K-Nearest
            Neighbors classification model.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl md:p-10"
        >

          <div className="mb-8">
            <h2 className="text-xl font-bold">
              Applicant Information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Personal and employment details
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">

            <div>
              <label className={labelClass}>Gender</label>
              <select name="Gender" value={form.Gender} onChange={handleChange} className={inputClass}>
                <option>Male</option>
                <option>Female</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Marital Status</label>
              <select name="Married" value={form.Married} onChange={handleChange} className={inputClass}>
                <option>Yes</option>
                <option>No</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Number of Dependents</label>
              <select name="Dependents" value={form.Dependents} onChange={handleChange} className={inputClass}>
                <option>0</option>
                <option>1</option>
                <option>2</option>
                <option>3+</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Education</label>
              <select name="Education" value={form.Education} onChange={handleChange} className={inputClass}>
                <option>Graduate</option>
                <option>Not Graduate</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Self Employed</label>
              <select name="Self_Employed" value={form.Self_Employed} onChange={handleChange} className={inputClass}>
                <option>No</option>
                <option>Yes</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Property Area</label>
              <select name="Property_Area" value={form.Property_Area} onChange={handleChange} className={inputClass}>
                <option>Urban</option>
                <option>Semiurban</option>
                <option>Rural</option>
              </select>
            </div>

          </div>

          <div className="mb-8 mt-10">
            <h2 className="text-xl font-bold">
              Financial Information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Income and requested loan details (use the dataset's units)
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">

            <div>
              <label className={labelClass}>Applicant Income</label>
              <input type="number" min="0" required name="ApplicantIncome" value={form.ApplicantIncome} onChange={handleChange} className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Co-applicant Income</label>
              <input type="number" min="0" required name="CoapplicantIncome" value={form.CoapplicantIncome} onChange={handleChange} className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Loan Amount</label>
              <input type="number" min="0" required name="LoanAmount" value={form.LoanAmount} onChange={handleChange} className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Loan Term (Months)</label>
              <input type="number" min="1" required name="Loan_Amount_Term" value={form.Loan_Amount_Term} onChange={handleChange} className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Credit History</label>
              <select name="Credit_History" value={form.Credit_History} onChange={handleChange} className={inputClass}>
                <option value="1">Good credit history (1)</option>
                <option value="0">No good credit history (0)</option>
              </select>
            </div>

          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-10 w-full rounded-xl bg-indigo-600 py-4 font-bold text-white shadow-lg transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Analyzing Application..." : "Predict Loan Approval"}
          </button>

          {error && (
            <div className="mt-6 rounded-xl bg-red-50 p-4 text-center text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {result && (
            <div className={`mt-6 rounded-2xl border p-6 text-center ${
              result === "Approved"
                ? "border-green-200 bg-green-50"
                : "border-red-200 bg-red-50"
            }`}>
              <p className="text-sm font-semibold text-slate-500">
                PREDICTION RESULT
              </p>

              <h2 className={`mt-2 text-3xl font-bold ${
                result === "Approved"
                  ? "text-green-700"
                  : "text-red-700"
              }`}>
                {result}
              </h2>

              <p className="mt-3 text-sm text-slate-600">
                {result === "Approved"
                  ? "The model predicts that this application falls into the approved category."
                  : "The model predicts that this application falls into the rejected category."}
              </p>
            </div>
          )}

        </form>

        <footer className="mt-8 text-center text-xs leading-6 text-slate-500">
          Powered by K-Nearest Neighbors (KNN) and Scikit-learn.
          <br />
          Educational prediction only. This is not an actual lending
          decision or a guarantee of loan approval.
        </footer>

      </div>
    </main>
  );
}

