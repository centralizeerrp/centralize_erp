import { Link, useNavigate } from "react-router-dom";
import React, { useState, useEffect, useRef } from "react";
import DatePicker from "../Helper/DatePicker";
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

function EvaluationEmployee() {
  const navigate = useNavigate();

  const formatLongDate = (d) => {
    try {
      return new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(d);
    } catch {
      return "";
    }
  };

  const [examineeName, setExamineeName] = useState("");
  const [designation, setDesignation] = useState("");
  const [date, setDate] = useState(formatLongDate(new Date()));
  const [errors, setErrors] = useState(false);
  const [toasts, setToasts] = useState([]);

  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const [department, setDepartment] = useState("");
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "employees"),
      (snapshot) => {
        const empList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setEmployees(empList);
      },
      (error) => {
        console.error("Error fetching employees:", error);
        addToast("Failed to load employee list", "error");
      },
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setExamineeName(value);

    if (value.trim().length > 0) {
      const filtered = employees.filter(
        (emp) =>
          emp.name?.toLowerCase().includes(value.toLowerCase()) &&
          emp.role === "Employee", // ONLY show Rank & File employees
      );
      setFilteredEmployees(filtered);
      setShowDropdown(true);
    } else {
      setFilteredEmployees([]);
      setShowDropdown(false);
    }
  };

  const selectEmployee = (emp) => {
    setExamineeName(emp.name);
    setDesignation(emp.position || "");
    setDepartment(emp.department || "N/A");
    setShowDropdown(false);
  };

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => removeToast(id), 3000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const handleStartEvaluation = async () => {
    if (!examineeName.trim() || !date) {
      setErrors(true);
      addToast("Please check the highlighted fields.", "error");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const isValidEmployee = employees.find(
      (emp) =>
        emp.name?.toLowerCase() === examineeName.trim().toLowerCase() &&
        emp.role === "Employee",
    );

    if (!isValidEmployee) {
      addToast(
        "Invalid Examinee: You can only evaluate Rank and File employees here.",
        "error",
      );
      return;
    }

    try {
      const q = query(
        collection(db, "evaluationsEmployee"),
        where("employeeName", "==", examineeName.trim()),
      );

      const querySnapshot = await getDocs(q);
      const existingDocs = querySnapshot.docs.map((doc) => doc.data());

      const currentUserFullName = localStorage
        .getItem("userName")
        ?.trim()
        .toLowerCase();
      const currentUserRole = localStorage.getItem("userRole");

      if (currentUserFullName === examineeName.trim().trim().toLowerCase()) {
        addToast(`You cannot evaluate yourself in this evaluation.`, "error");
        return;
      }

      const iAlreadyEvaluated = existingDocs.some((doc) => {
        return doc.evaluatorName?.trim().toLowerCase() === currentUserFullName;
      });

      if (iAlreadyEvaluated) {
        addToast(
          `You have already submitted an evaluation for ${examineeName}.`,
          "error",
        );
        return;
      }

      const employeeEvalCount = existingDocs.filter(
        (doc) => doc.evaluatorRole === "Employee",
      ).length;
      const supervisorEvalCount = existingDocs.filter(
        (doc) => doc.evaluatorRole === "Supervisor",
      ).length;

      if (currentUserRole === "Employee" && employeeEvalCount >= 2) {
        addToast(
          `${examineeName} already has the maximum (2) employee evaluations.`,
          "error",
        );
        return;
      }

      if (currentUserRole === "Supervisor" && supervisorEvalCount >= 1) {
        addToast(
          `${examineeName} already has a supervisor evaluation.`,
          "error",
        );
        return;
      }

      localStorage.setItem("employeeNameBeingExamined", examineeName.trim());
      localStorage.setItem("evalDate", date);
      localStorage.setItem("designation", designation);
      localStorage.setItem("evaluateeDept", department);
      localStorage.setItem("evaluatorRole", currentUserRole);
      navigate("/evaluation-pages");
    } catch (error) {
      console.error("Validation Error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] py-12 px-4 sm:px-6 lg:px-8 font-[var(--font-display)]">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="relative bg-white rounded-[2rem] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden text-center">
          <h1 className="text-3xl md:text-5xl font-black text-gray-900 tracking-tight">
            Performance Evaluation
          </h1>
          <p className="mt-4 text-xl text-[var(--color-primary)] font-bold tracking-widest uppercase opacity-80">
            Rank and File
          </p>

          <div className="mt-8 pt-8 border-t border-gray-50 max-w-2xl mx-auto text-gray-600 leading-relaxed space-y-4">
            <p>
              This form is used to evaluate performance during the review
              period. Please rate each competency objectively based on observed
              performance and provide brief supporting comments where required.
            </p>
            <p className="text-sm font-semibold text-red-500 flex items-center justify-center gap-1 italic">
              * Indicates required question
            </p>
          </div>
        </header>

        <section className="bg-white rounded-[2rem] p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10">
            <div className="space-y-3 relative" ref={dropdownRef}>
              <label className="text-sm font-bold text-gray-800 uppercase tracking-wider">
                Name to be Examined <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Search employee name..."
                value={examineeName}
                onChange={handleInputChange}
                onFocus={() => examineeName.length > 0 && setShowDropdown(true)}
                className={`w-full px-5 py-4 rounded-2xl border transition-all text-lg outline-none
                  ${
                    errors && !examineeName
                      ? "border-red-500 bg-red-50/20"
                      : "border-gray-200 focus:border-[var(--color-primary)]"
                  }`}
              />

              {showDropdown && filteredEmployees.length > 0 && (
                <div className="absolute z-[100] w-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-2xl max-h-60 overflow-y-auto">
                  {filteredEmployees.map((emp) => (
                    <div
                      key={emp.id}
                      onClick={() => selectEmployee(emp)}
                      className="px-5 py-4 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-50 last:border-none"
                    >
                      <p className="font-bold text-gray-800">{emp.name}</p>
                      <p className="text-xs text-gray-400 uppercase">
                        {emp.position || "No Designation Set"}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-800 uppercase tracking-wider">
                Date <span className="text-red-500">*</span>
              </label>
              <div className="px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/50">
                <div className="text-lg font-medium text-gray-600">{date}</div>
              </div>
            </div>

            <div className="md:col-span-2 space-y-3">
              <label className="text-sm font-bold text-gray-800 uppercase tracking-wider">
                Designation <span className="text-red-500">*</span>
              </label>
              <div className="relative group">
                <select
                  disabled
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className={`w-full px-5 py-4 rounded-2xl border outline-none appearance-none cursor-pointer font-semibold shadow-sm text-lg
                      ${errors && !designation ? "border-red-500 bg-red-50/20" : "border-gray-200 focus:border-[var(--color-primary)]"}
                      ${designation === "" ? "text-gray-400" : "text-gray-700"}`}
                >
                  <option value="" className="font-color-gray" disabled>
                    Employee Designation
                  </option>
                  <option value="Finance and Operations Partner">
                    Finance and Operations Partner
                  </option>
                  <option value="Health Program Partner">
                    Health Program Partner
                  </option>
                  <option value="Human Resources Partner">
                    Human Resources Partner
                  </option>
                  <option value="Network and System Partner">
                    Network and System Partner
                  </option>
                  <option value="Strategic Communication Partner">
                    Strategic Communication Partner
                  </option>
                  <option value="Technology and Innovation Partner">
                    Technology and Innovation Partner
                  </option>
                  <option value="Team Supervisor (HPP, TECH, DEV, OPS)">
                    Team Supervisor (HPP, TECH, DEV, OPS)
                  </option>
                  <option value="Quality and Business Analyst Partner">
                    Quality and Business Analyst Partner
                  </option>
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-[2rem] p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-black text-gray-900">
              Rating Instructions
            </h2>
            <p className="text-gray-500 mt-2 font-medium">
              Ratings should reflect consistent, observable performance during
              the review period.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-primary)] mb-4">
                Distribution Rules
              </h3>
              <div className="space-y-3">
                {[
                  {
                    text: (
                      <>
                        Rating of{" "}
                        <span className="font-bold">5 (Excellent)</span>: Max 3
                        total.
                      </>
                    ),
                  },
                  {
                    text: (
                      <>
                        Rating of{" "}
                        <span className="font-bold">4 (Outstanding)</span>: Max
                        3 total.
                      </>
                    ),
                  },
                  {
                    text: (
                      <>
                        Combined total of 5 and 4{" "}
                        <span className="font-bold">cannot exceed six (6)</span>
                        .
                      </>
                    ),
                    highlighted: true,
                  },
                  {
                    text: (
                      <>
                        All remaining competencies must be{" "}
                        <span className="font-bold">
                          3 (Satisfactory) or lower
                        </span>
                        .
                      </>
                    ),
                  },
                ].map((rule, i) => (
                  <div
                    key={i}
                    className={`flex gap-3 p-4 rounded-2xl border ${rule.highlighted ? "bg-amber-50 border-amber-100 text-amber-900" : "bg-gray-50 border-gray-100 text-gray-700"}`}
                  >
                    <span className="text-[var(--color-primary)] font-bold">
                      •
                    </span>
                    <p className="text-sm leading-relaxed">{rule.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">
                Performance Scale
              </h3>
              <div className="space-y-4">
                {[
                  {
                    val: 5,
                    label: "Excellent",
                    desc: "Performance consistently exceeds established standards in all areas",
                  },
                  {
                    val: 4,
                    label: "Outstanding",
                    desc: "Performance frequently exceeds standards.",
                  },
                  {
                    val: 3,
                    label: "Satisfactory",
                    desc: "Performance generally meets established standards.",
                  },
                  {
                    val: 2,
                    label: "Needs Improvement",
                    desc: "Performance frequently falls below established standards.",
                  },
                  {
                    val: 1,
                    label: "Unacceptable",
                    desc: "Performance consistently fails to meet established standards.",
                  },
                ].map((item) => (
                  <div key={item.val} className="flex gap-4 group">
                    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gray-900 text-white flex items-center justify-center font-bold shadow-md group-hover:bg-[var(--color-primary)] transition-colors">
                      {item.val}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 text-sm uppercase">
                        {item.label}
                      </h4>
                      <p className="text-xs text-gray-500 leading-relaxed mt-1">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-16 flex flex-col items-center border-t border-gray-50 pt-10">
            <button
              onClick={handleStartEvaluation}
              className="group relative inline-flex items-center justify-center px-12 py-5 font-bold text-white bg-[var(--color-primary)] rounded-[1.25rem] transition-all hover:shadow-xl hover:-translate-y-1 active:scale-95 shadow-lg shadow-[var(--color-primary)]/20"
            >
              Start Evaluation
              <svg
                className="w-5 h-5 ml-3 transition-transform group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
            </button>
          </div>
        </section>
      </div>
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
    </div>
  );
}

export default EvaluationEmployee;
