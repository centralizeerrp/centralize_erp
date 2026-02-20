import React, { useMemo, useState } from "react";
import SelfAssesmentIcon from "../../Icons/self_reflecticon.png";
import star from "../../Icons/sparkles_light.png";
import DatePicker from "../Helper/DatePicker";
import { db } from "../../lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

const PURPLE = "#4B1B78";
const BG = "#F4F5F7";

function formatLongDate(d) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(d);
  } catch {
    return "";
  }
}

export default function SelfAssessmentPage() {
  const navigate = useNavigate();
  const today = useMemo(() => formatLongDate(new Date()), []);

  const [toasts, setToasts] = useState([]);
  const [lastEvalStart, setLastEvalStart] = useState("");
  const [nextEvalStart, setEndEvalStart] = useState("");
  const [isSubmitSelfAss, setIsSubmitSelfAss] = useState(false);
  const [accomplishments, setAccomplishments] = useState("");
  const [improvements, setImprovements] = useState("");
  const [goals, setGoals] = useState("");
  const [advice, setAdvice] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 3000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let validationErrors = {};

    if (!lastEvalStart) validationErrors.lastEvalStart = "Start date required.";
    if (!nextEvalStart) validationErrors.nextEvalStart = "End date required.";

    const validateText = (text) => {
      if (!text || !text.trim()) return "Please fill up required fields.";
      if (text.trim().toUpperCase() === "NONE")
        return "Please provide descriptive feedback. Do not enter 'NONE'.";
      return null;
    };

    const fields = { accomplishments, improvements, goals, advice };
    Object.keys(fields).forEach((key) => {
      const error = validateText(fields[key]);
      if (error) validationErrors[key] = error;
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      addToast(Object.values(validationErrors)[0], "error");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setErrors({});
    setIsSubmitSelfAss(true);
  };

  const confirmSubmit = async () => {
    try {
      setLoading(true);
      const docData = {
        employeeName: localStorage.getItem("userName"),
        designation: localStorage.getItem("userPos"),
        position: localStorage.getItem("userPos"),
        dateHired: localStorage.getItem("dateHired"),
        lastEvalStart,
        nextEvalStart,
        accomplishments,
        improvements,
        goals,
        advice,
        submittedAt: serverTimestamp(),
        type: "selfEvaluation",
        hrNotes: "",
        department: localStorage.getItem("userDept"),
      };

      await addDoc(collection(db, "self_assessments"), docData);
      addToast("Self-Assessment submitted successfully!", "success");
      setTimeout(() => navigate("/home"), 1400);
    } catch (err) {
      console.error(err);
      addToast("Submission failed. Please try again.", "error");
    } finally {
      setLoading(false);
      setIsSubmitSelfAss(false);
    }
  };

  return (
    <div className="min-h-screen pb-12" style={{ backgroundColor: BG }}>
      <div className="mx-auto max-w-5xl px-4 pt-6">
        <div className="mx-auto overflow-hidden rounded-3xl ring-1 ring-black/5 bg-white">
          <div className="bg-gradient-to-br from-[#3B0B5D] to-[#4B1B78]">
            <div className="relative flex min-h-[220px] items-center justify-between px-8 py-6 sm:px-16">
              <div className="relative z-10 w-1/2">
                <img
                  src={SelfAssesmentIcon}
                  alt="Self reflect"
                  className="h-36 w-auto select-none sm:h-48 object-contain"
                />
              </div>
              <div className="relative z-10 text-right">
                <div className="text-2xl font-bold tracking-tight text-white sm:text-5xl">
                  Self Assessment
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="px-6 pb-12 pt-10 sm:px-12">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <div className="text-base font-semibold text-gray-900">
                  {localStorage.getItem("userName") || "Employee Name"}
                </div>
                <div className="text-base font-semibold text-gray-900">
                  {localStorage.getItem("userDept")} |{" "}
                  {localStorage.getItem("userPos")}
                </div>
              </div>
              <div className="space-y-1 sm:text-right">
                <div className="text-sm font-medium">Date Today: {today}</div>
                <div className="text-sm font-medium">
                  Date Hired: {localStorage.getItem("dateHired") || "N/A"}
                </div>
              </div>
            </div>

            <hr className="my-8 border-gray-100" />

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              <DateInput
                label="Last Evaluation Start Date"
                error={errors.lastEvalStart}
                onChange={(val) => {
                  setLastEvalStart(val);
                  setErrors((prev) => ({ ...prev, lastEvalStart: null }));
                }}
              />
              <DateInput
                label="Last Evaluation End Date"
                error={errors.nextEvalStart}
                onChange={(val) => {
                  setEndEvalStart(val);
                  setErrors((prev) => ({ ...prev, nextEvalStart: null }));
                }}
              />
            </div>

            <div className="mt-12 space-y-12">
              <Field
                label="My noteworthy accomplishments for this period."
                required
                value={accomplishments}
                onChange={(val) => {
                  setAccomplishments(val);
                  setErrors((prev) => ({ ...prev, accomplishments: null }));
                }}
                error={errors.accomplishments}
              />
              <Field
                label="My areas to improve on?"
                required
                value={improvements}
                onChange={(val) => {
                  setImprovements(val);
                  setErrors((prev) => ({ ...prev, improvements: null }));
                }}
                error={errors.improvements}
              />
              <Field
                label="My professional development goals for this year?"
                required
                value={goals}
                onChange={(val) => {
                  setGoals(val);
                  setErrors((prev) => ({ ...prev, goals: null }));
                }}
                error={errors.goals}
              />
              <Field
                label="My additional advice or suggestion for the management."
                required
                value={advice}
                onChange={(val) => {
                  setAdvice(val);
                  setErrors((prev) => ({ ...prev, advice: null }));
                }}
                error={errors.advice}
              />
            </div>

            <div className="mt-14 flex justify-center">
              <button
                type="submit"
                className="rounded-full px-16 py-3.5 text-white font-bold tracking-wide transition-all hover:brightness-110 active:scale-95 shadow-md"
                style={{ backgroundColor: PURPLE }}
              >
                SUBMIT ASSESSMENT
              </button>
            </div>
          </form>
        </div>
      </div>

      {isSubmitSelfAss && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-md"
            onClick={() => setIsSubmitSelfAss(false)}
          />
          <div className="relative bg-white w-full max-w-sm rounded-[2.5rem] p-10 shadow-2xl">
            <div className="text-center">
              <h2 className="text-2xl font-black text-gray-900">
                Confirmation
              </h2>
              <p className="text-gray-500 mt-2 font-medium">
                Ready to submit your self-assessment?
              </p>
            </div>
            <div className="mt-8 flex flex-col gap-3">
              <button
                onClick={confirmSubmit}
                disabled={loading}
                className="w-full py-4 bg-[#4B1B78] text-white font-black rounded-2xl shadow-lg hover:bg-purple-900 disabled:opacity-50"
              >
                {loading ? "Submitting..." : "Confirm"}
              </button>
              <button
                onClick={() => setIsSubmitSelfAss(false)}
                className="w-full py-4 text-gray-400 font-bold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed top-5 right-5 z-[110] flex flex-col gap-3 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto min-w-[300px] flex items-center justify-between p-4 rounded-2xl shadow-2xl text-white font-semibold 
              ${toast.type === "success" ? "bg-emerald-500" : "bg-red-500"}`}
          >
            <span>{toast.message}</span>
            <button onClick={() => removeToast(toast.id)} className="ml-4">
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function DateInput({ label, error, onChange }) {
  return (
    <div>
      <label className="mb-2 block text-xs font-bold uppercase tracking-widest">
        {label}
        <span className="text-red-500">*</span>
      </label>
      <div
        className={`rounded-xl transition-all ${error ? "ring-1 ring-red-500" : ""}`}
      >
        <DatePicker disableFuture={true} onChange={onChange} />
      </div>
      {error && (
        <p className="text-[10px] text-red-600 font-bold mt-1 ml-1 uppercase">
          {error}
        </p>
      )}
    </div>
  );
}

function Field({ label, required, value, onChange, error }) {
  return (
    <div>
      <div className="text-lg font-bold text-gray-700">
        {label} {required ? <span className="text-red-500">*</span> : null}
      </div>
      <textarea
        maxLength={250}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-4 h-32 w-full resize-none rounded-2xl border px-5 py-4 text-sm outline-none transition-all 
          ${error ? "border-red-500 bg-red-50/10" : "border-gray-200 bg-gray-50/30 focus:bg-white focus:border-purple-400"}`}
        placeholder="Enter your response..."
      />
      <span
        className={`text-xs flex justify-end mt-1 ${
          value.length >= 250 ? "text-red-500 font-bold" : "text-gray-400"
        }`}
      >
        {value.length} / 250
      </span>
      {error && <p className="mt-2 text-xs font-bold text-red-600">{error}</p>}
    </div>
  );
}
