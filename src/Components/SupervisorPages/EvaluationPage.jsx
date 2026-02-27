/* eslint-disable react-hooks/purity */
/* eslint-disable react-hooks/immutability */
/* eslint-disable no-empty */
/* eslint-disable no-unused-vars */
import React, { useMemo, useState, useEffect } from "react";
import { db } from "../../lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
  query,
  where,
  onSnapshot,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";

const PURPLE = "#4B1B78";
const BG = "#F9FAFB";

function RatingDot({ disabled, isError }) {
  // Add isError prop
  return (
    <span
      className={`relative inline-flex h-4 w-4 sm:h-[18px] sm:w-[18px] items-center justify-center rounded-full border-2 transition shadow-sm
        ${
          disabled
            ? "border-gray-100 bg-gray-50 cursor-not-allowed"
            : isError
              ? "border-red-500 bg-white animate-pulse" // Highlight red if error
              : "border-gray-300 bg-white peer-checked:border-[#4B1B78] peer-checked:bg-[#4B1B78] group-hover:border-[#6D3AA4] peer-focus-visible:ring-2 peer-focus-visible:ring-[#9B7AC8] cursor-pointer"
        }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full bg-white opacity-0 transition peer-checked:opacity-100`}
      />
    </span>
  );
}

export default function EvaluationPage() {
  const [toasts, setToasts] = useState([]);

  const [criteria, setCriteria] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const [isSubmiteEval, setIsSubmiteEval] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const employeeName = localStorage.getItem("employeeNameBeingExamined");
  const evaluatorName = localStorage.getItem("userName");
  const rawEvalDate = localStorage.getItem("evalDate");
  const designation = localStorage.getItem("designation");

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => removeToast(id), 3000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const handleValidation = (e) => {
    e.preventDefault();
    setErrors({});
    let validationErrors = {};

    const unrated = criteria.filter((c) => ratings[c.key] === null);
    if (unrated.length > 0)
      validationErrors.ratings = "Please rate all criteria.";

    if (usedCounts.used5 > 3)
      validationErrors.used5 = "Max of three '5' ratings allowed.";

    if (!keyStrength.trim()) {
      validationErrors.keyStrength = "Key strengths are required.";
    }

    if (!comments.trim()) {
      validationErrors.comments = "Additional comments are required.";
    }
    if (comments.trim().toUpperCase() === "NONE") {
      validationErrors.comments =
        "Please provide meaningful feedback. Do not enter 'NONE'.";
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);

      const firstErrorMessage = Object.values(validationErrors)[0];
      addToast(firstErrorMessage, "error");

      setTimeout(() => {
        const firstErrorElement = document.querySelector(".border-red-500");

        if (firstErrorElement) {
          firstErrorElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
      }, 100);

      return;
    }

    setShowPreview(true);
  };

  const confirmSubmit = async () => {
    try {
      setLoading(true);

      const currentUserRole = localStorage.getItem("evaluatorRole");
      const examineeName = employeeName;

      const evalsRef = collection(db, "evaluations");
      const q = query(evalsRef, where("employeeName", "==", examineeName));
      const querySnapshot = await getDocs(q);

      const existingEvals = querySnapshot.docs.map((doc) => doc.data());

      const empCount = existingEvals.filter(
        (ev) => ev.evaluatorRole === "Employee",
      ).length;
      const supCount = existingEvals.filter(
        (ev) => ev.evaluatorRole === "Supervisor",
      ).length;

      if (currentUserRole === "Employee" && empCount >= 2) {
        addToast(
          `${examineeName} already has 2 employee evaluations. evaluate another employee`,
          "error",
        );
        setIsSubmiteEval(false);
        setLoading(false);
        return;
      }

      if (currentUserRole === "Supervisor" && supCount >= 1) {
        addToast(
          `${examineeName} already has a supervisor evaluation. evaluate another employee`,
          "error",
        );
        setIsSubmiteEval(false);
        setLoading(false);
        return;
      }

      setIsSubmiteEval(false);

      const evaluationData = {
        evaluatorName,
        employeeName,
        designation,
        evalDate: rawEvalDate,
        ratings,
        keyStrength: keyStrength.trim(),
        comments: comments.trim(),
        submittedAt: serverTimestamp(),
        status: "completed",
        type: "supervisory",
        hrNotes: "",
        evaluatorRole: currentUserRole,
        department: localStorage.getItem("evaluateeDept"),
      };

      await addDoc(collection(db, "evaluations"), evaluationData);
      addToast("Evaluation submitted successfully!", "success");

      localStorage.removeItem("employeeNameBeingExamined");
      localStorage.removeItem("evalDate");
      localStorage.removeItem("designation");

      setTimeout(() => {
        navigate("/home");
      }, 1400);
    } catch (err) {
      console.error("Firebase Submission Error:", err);
      addToast("Error: " + err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const [comments, setComments] = useState("");
  const [keyStrength, setKeyStrength] = useState("");
  const [ratings, setRatings] = useState({});

  useEffect(() => {
    const fetchCompetencies = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "competencies"));
        const fetchedCriteria = querySnapshot.docs.map((doc) => ({
          key: doc.id,
          ...doc.data(),
        }));

        setCriteria(fetchedCriteria);

        const initialRatings = {};
        fetchedCriteria.forEach((c) => (initialRatings[c.key] = null));
        setRatings(initialRatings);
      } catch (err) {
        console.error("Error fetching competencies:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCompetencies();
  }, []);

  useEffect(() => {
    if (showPreview) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    // Cleanup on unmount
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showPreview]);

  const usedCounts = useMemo(() => {
    const values = Object.values(ratings).filter((v) => typeof v === "number");
    return {
      used5: values.filter((v) => v === 5).length,
      used4: values.filter((v) => v === 4).length,
    };
  }, [ratings]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center font-bold text-purple-800">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen pb-10" style={{ backgroundColor: BG }}>
      <form onSubmit={handleValidation} className="mx-auto max-w-3xl px-4 pt-5">
        <div className="sticky top-0 z-30 mb-6 bg-inherit pt-2">
          <div className="rounded-xl bg-white px-4 py-4 shadow-sm ring-1 ring-black/5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500">
                  Employee being Examined
                </label>
                <input
                  type="text"
                  value={employeeName}
                  readOnly={true}
                  className="w-full border-b border-gray-200 py-1 outline-none focus:border-purple-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500">
                  Date
                </label>
                <input
                  type="text"
                  readOnly={true}
                  value={rawEvalDate}
                  className="w-full border-b border-gray-200 py-1 outline-none focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500">
                  Designation
                </label>
                <input
                  type="text"
                  value={designation}
                  readOnly={true}
                  className="w-full border-b border-gray-200 py-1 outline-none focus:border-purple-600"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-col items-center gap-2 border-t pt-3 text-xs sm:text-sm">
              <div className="flex gap-6 text-black-600">
                <p>
                  Rating 5:{" "}
                  <span className="font-bold text-purple-700">
                    {usedCounts.used5}{" "}
                  </span>
                  Selected
                </p>
                <p>
                  Rating 4:{" "}
                  <span className="font-bold text-purple-700">
                    {usedCounts.used4}{" "}
                  </span>
                  Selected
                </p>
              </div>
              <p
                className={`font-bold transition-colors ${
                  usedCounts.used5 + usedCounts.used4 === 6
                    ? "text-orange-600"
                    : "text-purple-700"
                }`}
              >
                Combined 4s & 5s: {usedCounts.used5 + usedCounts.used4} / 6
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-white shadow-sm ring-1 ring-black/5">
          <div
            className="py-3 text-center text-white rounded-t-lg"
            style={{ backgroundColor: PURPLE }}
          >
            <h2 className="text-lg font-semibold">Performance Evaluation</h2>
          </div>

          <div className="sticky top-[230px] z-20 grid grid-cols-[1fr_repeat(5,40px)] gap-2 border-b bg-gray-50 px-4 py-2 text-center text-xs font-bold text-gray-600 sm:grid-cols-[1fr_repeat(5,50px)]">
            <div className="text-left">CRITERIA</div>
            <div>5</div>
            <div>4</div>
            <div>3</div>
            <div>2</div>
            <div>1</div>
          </div>

          {criteria.map((c) => (
            <div
              key={c.key}
              className="grid grid-cols-[1fr_repeat(5,40px)] items-center gap-2 px-4 py-4 sm:grid-cols-[1fr_repeat(5,50px)] bg-white border-b border-gray-50"
            >
              <div className="pr-2">
                <div className="text-sm font-bold text-gray-900">{c.name}</div>
                <div className="text-xs text-gray-500 leading-tight">
                  {c.description}
                </div>
              </div>

              {[5, 4, 3, 2, 1].map((n) => {
                const limitFor4 = usedCounts.used5 === 1 ? 7 : 7;

                const totalHighScores = usedCounts.used5 + usedCounts.used4;

                const isCombinedLimitReached =
                  (n === 5 || n === 4) && totalHighScores >= 6;

                const isIndividualLimitReached =
                  (n === 5 && usedCounts.used5 >= 3) ||
                  (n === 4 && usedCounts.used4 >= limitFor4);

                const isCurrentSelection = ratings[c.key] === n;

                const isDisabled =
                  (isIndividualLimitReached || isCombinedLimitReached) &&
                  !isCurrentSelection;

                return (
                  <div key={n} className="flex justify-center">
                    <label
                      className={`group relative flex items-center justify-center ${
                        isDisabled ? "cursor-not-allowed" : "cursor-pointer"
                      }`}
                    >
                      <input
                        type="radio"
                        name={c.key}
                        className="peer sr-only"
                        checked={isCurrentSelection}
                        disabled={isDisabled}
                        onChange={() => {}} // Controlled component placeholder
                        onClick={() => {
                          if (isDisabled) return;
                          setRatings((prev) => ({
                            ...prev,
                            [c.key]: prev[c.key] === n ? null : n,
                          }));
                        }}
                      />
                      <RatingDot
                        disabled={isDisabled}
                        isError={errors.ratings && ratings[c.key] === null} // Pass error state here
                      />
                    </label>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-6">
          <div className="overflow-hidden rounded-lg bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
            <div className="overflow-hidden rounded-lg bg-white border">
              <div className="p-6">
                <p className="font-medium mb-4">
                  Please briefly describe the employee's{" "}
                  <span className="font-bold"> key strengths</span> and
                  <span className="font-bold"> areas for improvement</span>{" "}
                  observed during the review period.
                  <span className="text-red-500 ml-1">*</span>
                </p>
                <textarea
                  maxLength={250}
                  placeholder="e.g., Strength: Consistently meets sprint goals..."
                  className={`w-full rounded-lg border p-4 outline-none transition-all bg-gray-50/30 resize-none
                        ${
                          errors.keyStrength
                            ? "border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-100"
                            : "border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10"
                        }`}
                  rows="4"
                  value={keyStrength}
                  onChange={(e) => {
                    setKeyStrength(e.target.value);
                    if (errors.keyStrength)
                      setErrors((prev) => ({ ...prev, keyStrength: null }));
                  }}
                />
                <span
                  className={`text-xs flex justify-end mt-1 ${
                    keyStrength.length >= 250
                      ? "text-red-500 font-bold"
                      : "text-gray-400"
                  }`}
                >
                  {keyStrength.length} / 250
                </span>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
            <div
              className="py-4 text-center text-white"
              style={{ backgroundColor: PURPLE }}
            >
              <h2 className="text-lg font-bold tracking-wide uppercase">
                Evaluator's Additional Input
              </h2>
            </div>
            <div className="p-6">
              <p className="font-medium mb-4 leading-relaxed">
                Please provide any additional comments relevant to this
                evaluation. Do not enter{" "}
                <span className="font-bold">“NONE”</span>.{" "}
                <span className="text-red-500 ml-1">*</span>
              </p>
              <textarea
                maxLength={250}
                placeholder="Enter your comment"
                className={`w-full rounded-lg border p-4 text-base outline-none transition-all bg-gray-50/30  resize-none
                      ${
                        errors.comments
                          ? "border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-100"
                          : "border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10"
                      }`}
                rows="4"
                value={comments}
                onChange={(e) => {
                  setComments(e.target.value);
                  if (errors.comments)
                    setErrors((prev) => ({ ...prev, comments: null }));
                }}
              />
              <span
                className={`text-xs flex justify-end mt-1 ${
                  comments.length >= 250
                    ? "text-red-500 font-bold"
                    : "text-gray-400"
                }`}
              >
                {comments.length} / 250
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl py-4 font-bold text-white transition-all hover:shadow-lg active:scale-[0.98] shadow-md shadow-purple-500/20"
            style={{ backgroundColor: PURPLE }}
          >
            Submit Evaluation
          </button>
        </div>
      </form>
      {isSubmiteEval && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-md animate-fadeIn"
            onClick={() => setIsSubmiteEval(false)}
          />

          <div className="relative bg-white w-full max-w-sm rounded-[2.5rem] p-10 shadow-2xl animate-modalSlideUp">
            <div className="text-center">
              <h2 className="text-2xl font-black text-gray-900">
                Confirmation
              </h2>
              <p className="text-gray-500 mt-2 font-medium">
                Are you sure you want to submit this evaluation?
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              <button
                type="button"
                onClick={confirmSubmit}
                disabled={loading}
                className={`w-full py-4 text-white font-black rounded-2xl shadow-lg transition-all active:scale-[0.98] ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-[#4B1B78] hover:bg-purple-900 shadow-purple-500/20"
                }`}
              >
                {loading ? "Submitting..." : "Confirm"}
              </button>
              <button
                type="button"
                onClick={() => setIsSubmiteEval(false)}
                className="w-full py-4 text-gray-400 font-bold hover:text-gray-600"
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
            className={`pointer-events-auto min-w-[300px] flex items-center justify-between p-4 rounded-2xl shadow-2xl text-white font-semibold animate-slideIn 
                ${toast.type === "success" ? "bg-emerald-500 shadow-emerald-200/50" : "bg-red-500 shadow-red-200/50"}`}
          >
            <div className="flex items-center gap-3">
              {toast.type === "success" ? (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="3"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="3"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              )}
              <span>{toast.message}</span>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-4 hover:bg-white/20 p-1 rounded-full transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        ))}
      </div>
      {showPreview && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-md"
            onClick={() => setShowPreview(false)}
          />

          {/* Modal Container */}
          <div className="relative bg-white w-full max-w-2xl h-full max-h-[85vh] flex flex-col rounded-[2rem] shadow-2xl animate-modalSlideUp overflow-hidden">
            {/* FIXED HEADER */}
            <div className="flex-none bg-white border-b px-8 py-5 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Evaluation Summary
                </h2>
                <p className="text-xs text-gray-500 font-medium">
                  Please review before final submission
                </p>
              </div>
              <button
                onClick={() => setShowPreview(false)}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* SCROLLABLE CONTENT */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide">
              <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 p-4 rounded-2xl">
                <div>
                  <p className="text-gray-500 uppercase text-[10px] font-bold tracking-wider">
                    Examinee
                  </p>
                  <p className="font-semibold text-gray-800">{employeeName}</p>
                </div>
                <div>
                  <p className="text-gray-500 uppercase text-[10px] font-bold tracking-wider">
                    Designation
                  </p>
                  <p className="font-semibold text-gray-800">{designation}</p>
                </div>
              </div>

              <div className="border border-gray-100 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-4 py-3 font-bold text-gray-600">
                        Criteria
                      </th>
                      <th className="px-4 py-3 text-center font-bold text-gray-600">
                        Score
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {criteria.map((c) => (
                      <tr
                        key={c.key}
                        className="hover:bg-gray-50/50 transition-colors"
                      >
                        <td className="px-4 py-3 text-gray-700">{c.name}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex items-center justify-center h-7 w-7 rounded-lg bg-purple-600 text-white font-bold text-xs">
                            {ratings[c.key]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-4">
                <div className="group">
                  <h4 className="text-[10px] font-bold uppercase text-purple-600 mb-1 ml-1">
                    Please briefly describe the employee's key strengths and
                    areas for improvement observed during the review period.
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-xl text-gray-700 italic border border-transparent group-hover:border-purple-100 transition-all leading-relaxed text-sm">
                    "{keyStrength}"
                  </div>
                </div>
                <div className="group">
                  <h4 className="text-[10px] font-bold uppercase text-purple-600 mb-1 ml-1">
                    Please provide any additional comments relevant to this
                    evaluation. Do not enter “NONE”.
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-xl text-gray-700 italic border border-transparent group-hover:border-purple-100 transition-all leading-relaxed text-sm">
                    "{comments}"
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-none p-8 bg-white border-t border-gray-50 flex flex-col gap-3">
              <button
                onClick={() => {
                  setShowPreview(false);
                  setIsSubmiteEval(true);
                }}
                className="w-full py-4 text-white font-black rounded-2xl shadow-lg transition-all active:scale-[0.98] hover:brightness-110 shadow-purple-200"
                style={{ backgroundColor: PURPLE }}
              >
                Proceed to Submit
              </button>
              <button
                onClick={() => setShowPreview(false)}
                className="w-full py-2 text-gray-400 font-bold hover:text-gray-600 transition-colors text-sm"
              >
                Go Back and Edit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
