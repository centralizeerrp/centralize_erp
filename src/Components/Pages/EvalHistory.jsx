/* eslint-disable react-hooks/static-components */
import React, { useState, useEffect, useMemo } from "react";
import { db } from "../../lib/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import {
  Clock,
  ShieldCheck,
  UserCircle,
  User,
  FileText,
  Loader2,
  AlertCircle,
  Filter,
  X,
  ChevronRight,
  TrendingUp,
  ClipboardCheck,
} from "lucide-react";

const EvalHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedEval, setSelectedEval] = useState(null);
  const today = new Date().toISOString().split("T")[0];
  const loggedInUserName = localStorage.getItem("userName");
  const categories = ["All", "Supervisory", "Rank & File", "Self Evaluation"];
  const formatDateToWord = (dateString) => {
    if (!dateString || dateString === "N/A") return "N/A";

    const d = new Date(dateString);

    if (isNaN(d.getTime())) return dateString;

    return d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  useEffect(() => {
    if (!loggedInUserName) return;

    const collectionConfigs = [
      {
        name: "evaluations",
        type: "supervisory",
        label: "Supervisory",
        activeField: "evaluatorName",
        archiveField: "evaluator",
      },
      {
        name: "archivedEvaluations",
        type: "supervisory",
        label: "Supervisory",
        activeField: "evaluatorName",
        archiveField: "evaluator",
      },
      {
        name: "evaluationsEmployee",
        type: "rankAndFile",
        label: "Rank & File",
        activeField: "evaluatorName",
        archiveField: "evaluator",
      },
      {
        name: "archivedEvaluationsEmployee",
        type: "rankAndFile",
        label: "Rank & File",
        activeField: "evaluatorName",
        archiveField: "evaluator",
      },
      {
        name: "self_assessments",
        type: "selfEvaluation",
        label: "Self Evaluation",
        activeField: "employeeName",
        archiveField: "evaluated",
      },
      {
        name: "archivedSelf_Assessments",
        type: "selfEvaluation",
        label: "Self Evaluation",
        activeField: "employeeName",
        archiveField: "evaluated",
      },
    ];

    const unsubscribers = collectionConfigs.map((config) => {
      const isArchive = config.name.toLowerCase().includes("archive");
      const searchField = isArchive ? config.archiveField : config.activeField;

      const q = query(
        collection(db, config.name),
        where(searchField, "==", loggedInUserName?.trim()),
      );

      return onSnapshot(
        q,
        (snapshot) => {
          const branchData = snapshot.docs.map((doc) => {
            const data = doc.data();
            const ratingsArray = data.ratings
              ? Object.values(data.ratings)
              : [];
            const avgScore =
              ratingsArray.length > 0
                ? (
                    ratingsArray.reduce((a, b) => a + Number(b), 0) /
                    ratingsArray.length
                  ).toFixed(2)
                : "0.00";

            const rawDateInput =
              data.date ||
              data.evalDate ||
              data.submittedAt?.toDate()?.toLocaleDateString() ||
              "N/A";

            const displayDate = formatDateToWord(rawDateInput);

            // 3. Keep a numeric timestamp for accurate sorting and filtering
            const numericTimestamp =
              data.submittedAt?.toMillis() ||
              (rawDateInput !== "N/A" ? new Date(rawDateInput).getTime() : 0);

            return {
              id: doc.id,
              ...data,
              fromCollection: config.name,
              category: config.label,
              type: config.type,
              subjectName: data.evaluated || data.employeeName || "N/A",
              date: displayDate, // Now standardized to "March 2, 2026"
              score: avgScore,
              timestamp: numericTimestamp,
            };
          });

          setHistory((prev) => {
            const otherCollections = prev.filter(
              (item) => item.fromCollection !== config.name,
            );
            const combined = [...otherCollections, ...branchData];
            return combined.sort((a, b) => b.timestamp - a.timestamp);
          });

          setLoading(false);
        },
        (error) => console.error(`Error in ${config.name}:`, error),
      );
    });

    return () => unsubscribers.forEach((unsub) => unsub());
  }, [loggedInUserName]);

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const categoryMatch =
        selectedCategory === "All" || item.category === selectedCategory;
      const start = startDate ? new Date(startDate + "T00:00:00").getTime() : 0;
      const end = endDate
        ? new Date(endDate + "T23:59:59").getTime()
        : Infinity;
      return categoryMatch && item.timestamp >= start && item.timestamp <= end;
    });
  }, [history, startDate, endDate, selectedCategory]);

  const getCategoryStyles = (category) => {
    const styles = {
      Supervisory: {
        bg: "bg-purple-100",
        text: "text-purple-700",
        icon: <ShieldCheck size={14} />,
      },
      "Rank & File": {
        bg: "bg-blue-100",
        text: "text-blue-700",
        icon: <UserCircle size={14} />,
      },
      "Self Evaluation": {
        bg: "bg-green-100",
        text: "text-green-700",
        icon: <User size={14} />,
      },
    };
    return (
      styles[category] || {
        bg: "bg-gray-100",
        text: "text-gray-700",
        icon: <FileText size={14} />,
      }
    );
  };

  const ViewResponseModal = ({ item, onClose }) => {
    if (!item) return null;
    const style = getCategoryStyles(item.category);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
          {/* Modal Header */}
          <div className="p-6 border-b flex items-center justify-between bg-gray-50/50">
            <div className="space-y-1">
              <span
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase ${style.bg} ${style.text}`}
              >
                {style.icon} {item.category}
              </span>
              <h3 className="text-xl font-black text-gray-900 leading-tight">
                {item.type === "selfEvaluation"
                  ? "My Self-Assessment"
                  : `Evaluation: ${item.subjectName}`}
              </h3>
              <p className="text-xs text-gray-500 font-medium">
                {item.designation || item.position || "N/A"} •{" "}
                {item.department || "General"}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={20} className="text-gray-400" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="bg-purple-50 p-4 rounded-2xl border border-purple-100 text-center sm:text-left">
                <p className="text-[10px] font-bold text-purple-400 uppercase tracking-widest mb-1">
                  Final Score
                </p>
                <p className="text-3xl font-black text-purple-700">
                  {item.score}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-center sm:text-left">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                  Date Submitted
                </p>
                <p className="text-sm font-bold text-gray-700">{item.date}</p>
              </div>
              {item.dateHired && (
                <div className="hidden sm:block bg-blue-50 p-4 rounded-2xl border border-blue-100">
                  <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">
                    Date Hired
                  </p>
                  <p className="text-sm font-bold text-blue-700">
                    {item.dateHired}
                  </p>
                </div>
              )}
            </div>

            {/* Ratings Grid */}
            {item.ratings && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <TrendingUp size={14} className="text-purple-500" />{" "}
                  Performance Metrics
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Object.entries(item.ratings).map(([key, value]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-xl shadow-sm"
                    >
                      <span className="text-xs font-bold text-gray-600 capitalize">
                        {key.replace(/([A-Z])/g, " $1")}
                      </span>
                      <span className="text-xs font-black text-purple-600 bg-purple-50 px-2 py-1 rounded-lg">
                        {value} / 5
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2 pt-2">
                <ClipboardCheck size={14} className="text-blue-500" /> Detailed
                Responses
              </h4>

              {/* 1. SUPERVISORY FIELDS */}
              {item.type === "supervisory" && (
                <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                  <p className="text-[10px] font-bold text-black-600 uppercase mb-2">
                    Please briefly describe the employee's key strengths and
                    areas for improvement observed during the review period.
                  </p>
                  <p className="text-sm text-purple-600 leading-relaxed whitespace-pre-wrap">
                    {item.keyStrength || "No remarks provided."}
                  </p>
                </div>
              )}

              {/* 2. RANK & FILE FIELDS */}
              {item.type === "rankAndFile" && (
                <div className="grid gap-4">
                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-green-100">
                    <p className="text-[10px] font-bold text-blacl-600 uppercase mb-1">
                      What are the employee’s noteworthy accomplishments during
                      this period?
                    </p>
                    <p className="text-sm text-purple-600 leading-relaxed">
                      {item.accomplishments || "N/A"}
                    </p>
                  </div>
                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-orange-100">
                    <p className="text-[10px] font-bold text-black-600 uppercase mb-1">
                      What are the areas the employee needs to improve on?
                    </p>
                    <p className="text-sm text-purple-600 leading-relaxed">
                      {item.areasToImprove || "N/A"}
                    </p>
                  </div>
                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-indigo-100">
                    <p className="text-[10px] font-bold text-black-600 uppercase mb-2">
                      From your point of view are there any improvements in the
                      employee’s Knowledge, Skills, Abilities, and Others
                      related to his/her designated role? If (yes) please
                      explain briefly
                    </p>
                    <div className="space-y-2">
                      <p className="text-xs text-purple-600">
                        {item.ksaImprovements || "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-orange-100">
                    <p className="text-[10px] font-bold text-black-600 uppercase mb-1">
                      From your point of view and assessment for the past year,
                      were there any marked improvements in the employee’s
                      attitude, behavior, and performance?
                    </p>
                    <p className="text-sm text-purple-600 leading-relaxed">
                      {item.attitudeBehavior || "N/A"}
                    </p>
                  </div>
                </div>
              )}

              {/* 3. SELF EVALUATION FIELDS */}
              {item.type === "selfEvaluation" && (
                <div className="grid gap-4">
                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-purple-100">
                    <p className="text-[10px] font-bold text-black-600 uppercase mb-1">
                      My noteworthy accomplishments for this period.
                    </p>
                    <p className="text-sm text-purple-600 leading-relaxed">
                      {item.accomplishments || "N/A"}
                    </p>
                  </div>
                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-amber-100">
                    <p className="text-[10px] font-bold text-black-600 uppercase mb-1">
                      My areas to improve on?
                    </p>
                    <p className="text-sm text-purple-600 leading-relaxed">
                      {item.improvements || "N/A"}
                    </p>
                  </div>
                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-teal-100">
                    <p className="text-[10px] font-bold text-black-600 uppercase mb-1">
                      My professional development goals for this year?
                    </p>
                    <p className="text-sm text-purple-600 leading-relaxed">
                      {item.goals || "N/A"}
                    </p>
                  </div>
                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-dashed border-gray-300">
                    <p className="text-[10px] font-bold text-black-500 uppercase mb-1">
                      My additional advice or suggestion for the management.
                    </p>
                    <p className="text-sm text-purple-600 italic">
                      "{item.advice || "N/A"}"
                    </p>
                  </div>
                </div>
              )}

              {item.comments && (
                <div className="p-5  rounded-2xl shadow-lg">
                  <p className="text-[10px] text-black-600 font-bold uppercase tracking-widest mb-1">
                    Please provide any additional comments relevant to this
                    evaluation. Do not enter “NONE”.
                  </p>
                  <p className="text-sm italic text-purple-600 font-medium leading-relaxed">
                    "{item.comments}"
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6 min-h-screen">
      {/* Header & Filters */}
      <div className="bg-white p-6 rounded-3xl shadow-sm space-y-6 border border-gray-100">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <h2 className="text-2xl font-extrabold text-gray-900 flex items-center gap-3">
            <div className="p-2 bg-purple-50 rounded-xl">
              <Clock className="text-purple-600" size={24} />
            </div>
            Evaluation Logs
          </h2>

          <div className="flex flex-col sm:flex-row items-center gap-3 bg-gray-50 p-2 rounded-2xl">
            <input
              type="date"
              value={startDate}
              max={endDate || today} // Cannot be later than the end date or today
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-white px-3 py-2 rounded-xl text-sm font-bold shadow-sm outline-none cursor-pointer"
            />
            <span className="text-gray-400 font-bold text-xs uppercase tracking-tighter">
              to
            </span>
            <input
              type="date"
              value={endDate}
              min={startDate} // Cannot be earlier than the start date
              max={today} // Cannot be later than today
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-white px-3 py-2 rounded-xl text-sm font-bold shadow-sm outline-none cursor-pointer"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-50">
          <div className="flex items-center gap-2 mr-2 text-gray-400 text-[10px] font-black uppercase tracking-widest">
            <Filter size={12} /> Filter:
          </div>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === cat
                  ? "bg-purple-600 text-white shadow-md shadow-purple-200"
                  : "bg-gray-50 text-gray-500 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100">
        {loading ? (
          <div className="p-24 flex flex-col items-center justify-center">
            <Loader2 className="animate-spin text-purple-600 mb-4" size={40} />
            <p className="text-gray-500 font-medium">Loading history...</p>
          </div>
        ) : filteredHistory.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Date
                  </th>
                  <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Employee
                  </th>
                  <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Category
                  </th>
                  <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">
                    Avg Score
                  </th>
                  <th className="p-6"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredHistory.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedEval(item)}
                    className="hover:bg-purple-50/30 cursor-pointer transition-all group"
                  >
                    <td className="p-6 text-sm text-gray-500 font-medium">
                      {item.date}
                    </td>
                    <td className="p-6 text-sm font-bold text-gray-900">
                      {item.type === "selfEvaluation"
                        ? "Self (You)"
                        : item.subjectName}
                    </td>
                    <td className="p-6">
                      <span
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase ${getCategoryStyles(item.category).bg} ${getCategoryStyles(item.category).text}`}
                      >
                        {getCategoryStyles(item.category).icon} {item.category}
                      </span>
                    </td>
                    <td className="p-6 text-center font-black text-lg text-gray-900 group-hover:text-purple-600 transition-colors">
                      {item.score}
                    </td>
                    <td className="p-6 text-right">
                      <div className="inline-flex p-2 bg-gray-50 rounded-lg group-hover:bg-purple-100 group-hover:text-purple-600 transition-all">
                        <ChevronRight size={18} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-20 text-center flex flex-col items-center gap-4">
            <div className="p-4 bg-gray-50 rounded-full">
              <AlertCircle size={40} className="text-gray-300" />
            </div>
            <p className="text-gray-500 font-bold">
              No records found for the selected filters.
            </p>
          </div>
        )}
      </div>

      {/* Modal Popup */}
      {selectedEval && (
        <ViewResponseModal
          item={selectedEval}
          onClose={() => setSelectedEval(null)}
        />
      )}
    </div>
  );
};

export default EvalHistory;
