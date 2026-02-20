import React, { useState, useEffect, useRef } from "react";
import { db } from "../../lib/firebase";
import {
  collection,
  onSnapshot,
  doc,
  deleteDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { Link, useNavigate } from "react-router-dom";
import wah from "../../Icons/WAHICON.png";
import {
  Download,
  Trash2,
  FileArchive,
  Search,
  User,
  ShieldCheck,
  Archive,
  LogOut,
  Calendar,
  RotateCcw,
  ChevronDown,
  X,
  AlertTriangle,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const FileManagement = () => {
  const [archivedData, setArchivedData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isConfirmSignout, setIsConfirmSignout] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  // --- NEW DATE FILTER STATES ---
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      3000,
    );
  };

  // Initialize Hooks and Refs
  const navigate = useNavigate();
  const profileRef = useRef(null);

  // Close profile menu on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDeletePermanent = async () => {
    if (!selectedRecord) return;

    try {
      let collectionName = "";
      if (selectedRecord.category === "Supervisory")
        collectionName = "archivedEvaluations";
      else if (selectedRecord.category === "Rank & File")
        collectionName = "archivedEvaluationsEmployee";
      else if (selectedRecord.category === "Self Evaluation")
        collectionName = "archivedSelf_Assessments";

      if (collectionName) {
        await deleteDoc(doc(db, collectionName, selectedRecord.id));

        // Update local state immediately to refresh the table
        setArchivedData((prev) =>
          prev.filter((item) => item.id !== selectedRecord.id),
        );

        setShowDeleteModal(false);
        addToast("Record permanently deleted", "success");
      }
    } catch (e) {
      console.error("Delete Error:", e);
      addToast("Failed to delete record", "error");
    }
  };

  // --- FUNCTION A: PEER/SUPERVISOR PDF (Merged Layout) ---
  const handleDownloadPDF = (record) => {
    if (!record) return;

    const employeeName = record.evaluated;
    // Filter all archived data to find peer and supervisor records for this person
    const relevantEvals = archivedData.filter((ev) => {
      return (
        ev.evaluated?.trim().toLowerCase() ===
          employeeName.trim().toLowerCase() && ev.category !== "Self Evaluation"
      );
    });

    if (relevantEvals.length === 0) {
      alert(`No peer or supervisor records found for ${employeeName}`);
      return;
    }

    const doc = new jsPDF();
    const purple = [75, 27, 120];
    const margin = 14;
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString("en-GB", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

    // Evaluator Color Mapping
    const evaluatorColors = [
      { name: "Blue", rgb: [0, 112, 192] },
      { name: "Red", rgb: [220, 38, 38] },
      { name: "Black", rgb: [0, 0, 0] },
    ];

    const uniqueEvaluators = [
      ...new Set(relevantEvals.map((ev) => ev.evaluator)),
    ];
    const colorMap = {};
    uniqueEvaluators.forEach((name, index) => {
      colorMap[name] = evaluatorColors[index % evaluatorColors.length];
    });

    try {
      doc.addImage(wah, "PNG", pageWidth - margin - 15, 10, 15, 15);
    } catch (e) {}
    doc.setFontSize(14);
    doc.setTextColor(purple[0], purple[1], purple[2]);
    doc.text(
      `Performance and Evaluation Form (${record.category})`,
      margin,
      20,
    );

    // Header Info Table
    autoTable(doc, {
      startY: 28,
      body: [
        [
          "Employee Name:",
          employeeName,
          "Position:",
          record.designation || "N/A",
        ],
        ["Department:", record.department || "N/A", "Review Period:", today],
        ["Date:", record.date || "N/A", "Category:", record.category],
      ],
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 3, lineColor: [200, 200, 200] },
      columnStyles: {
        0: { fontStyle: "bold", fillColor: [250, 250, 250], cellWidth: 35 },
        2: { fontStyle: "bold", fillColor: [250, 250, 250], cellWidth: 35 },
      },
    });

    // Rating Scale Reference
    doc.setFontSize(9);
    doc.setTextColor(0);
    doc.setFont("helvetica", "bold");
    doc.text("Rating scale:", margin, doc.lastAutoTable.finalY + 8);
    const scales = [
      "5 Excellent (consistently exceeds standards)",
      "4 Outstanding (frequently exceeds standards)",
      "3 Satisfactory (generally meets standards)",
      "2 Needs improvement (frequently fails to meet standards)",
      "1 Unacceptable (fails to meet standards)",
    ];
    scales.forEach((text, i) => {
      doc.setFont("helvetica", "normal");
      doc.text(text, margin + 2, doc.lastAutoTable.finalY + 14 + i * 6.5);
    });

    // Legend
    let legendY = doc.lastAutoTable.finalY + 48;
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Evaluators:", margin, legendY);
    let legendX = margin + 22;
    uniqueEvaluators.forEach((name, i) => {
      const color = colorMap[name].rgb;
      doc.setTextColor(color[0], color[1], color[2]);
      doc.text(name, legendX, legendY);
      legendX += doc.getTextWidth(name);
      if (i < uniqueEvaluators.length - 1) {
        doc.setTextColor(0);
        doc.text(", ", legendX, legendY);
        legendX += 4;
      }
    });

    // Competency Table with ZapfDingbats Check Icons
    const ratings = record.ratings || {};
    const competencyKeys = Object.keys(ratings);
    autoTable(doc, {
      startY: legendY + 4,
      head: [["Competencies", "5", "4", "3", "2", "1"]],
      body: competencyKeys.map((key) => [
        key.replace(/([A-Z])/g, " $1").toUpperCase(),
        "",
        "",
        "",
        "",
        "",
      ]),
      headStyles: { fillColor: purple, halign: "center" },
      theme: "grid",
      didDrawCell: (data) => {
        if (data.section === "body" && data.column.index > 0) {
          const key = competencyKeys[data.row.index];
          const target = 6 - data.column.index;
          let checkX = data.cell.x + 3;
          relevantEvals.forEach((ev) => {
            if (Math.round(Number(ev.ratings[key])) === target) {
              const rgb = colorMap[ev.evaluator].rgb;
              doc.setTextColor(rgb[0], rgb[1], rgb[2]);
              doc.setFont("zapfdingbats");
              doc.text("3", checkX, data.cell.y + data.cell.height / 2 + 2);
              doc.setFont("helvetica");
              checkX += 5;
            }
          });
        }
      },
    });

    // Overall Score and Salary Logic
    const summaryY = doc.lastAutoTable.finalY + 12;
    doc.setFontSize(11);
    doc.setTextColor(0);
    doc.setFont("helvetica", "bold");
    doc.text(`Overall performance rating: ${record.score}`, margin, summaryY);

    let salaryIncreaseText = "";
    if (record.score <= 3.4) salaryIncreaseText = "No Salary Increase";
    else if (record.score <= 4.0)
      salaryIncreaseText = "PHP 1,000 Salary Increase";
    else if (record.score <= 4.5)
      salaryIncreaseText = "PHP 2,000 Salary Increase";
    else if (record.score <= 5.0)
      salaryIncreaseText = "PHP 3,000 Salary Increase";

    doc.setTextColor(220, 38, 38);
    doc.text(`Result: ${salaryIncreaseText}`, margin, summaryY + 7);
    doc.setTextColor(0);

    // Qualitative Feedback Sections
    let currentY = summaryY + 20;
    let sections =
      record.category === "Rank & File"
        ? [
            {
              title:
                "What are the employee's noteworthy accomplishments during this period?",
              field: "accomplishments",
            },
            {
              title: "What are the areas the employee needs to improve on?",
              field: "areasToImprove",
            },
            {
              title:
                "From your point of view are there any improvements in Knowledge, Skills, and Abilities?",
              field: "ksaImprovements",
            },
            {
              title:
                "Marked improvements in Attitude, Behavior, and Performance?",
              field: "attitudeBehavior",
            },
            { title: "Evaluator's Additional Inputs:", field: "comments" },
          ]
        : [
            {
              title: "Key strengths observed during the review period:",
              field: "keyStrength",
            },
            { title: "Additional Inputs:", field: "comments" },
          ];

    sections.forEach((section) => {
      if (currentY > 260) {
        doc.addPage();
        currentY = 20;
      }
      doc.setFont("helvetica", "bold");
      doc.setTextColor(0);
      const splitTitle = doc.splitTextToSize(
        section.title,
        pageWidth - margin * 2,
      );
      doc.text(splitTitle, margin, currentY);
      currentY += splitTitle.length * 5 + 2;

      relevantEvals.forEach((ev) => {
        const content = ev[section.field];
        if (
          content &&
          content.trim() !== "" &&
          content !== "No comments provided"
        ) {
          const rgb = colorMap[ev.evaluator].rgb;
          doc.setTextColor(rgb[0], rgb[1], rgb[2]);
          doc.setFont("helvetica", "normal");
          const bulletText = `• [${ev.evaluator}]: ${content.replace(
            /[^\x20-\x7E]/g,
            "",
          )}`;
          const splitContent = doc.splitTextToSize(
            bulletText,
            pageWidth - margin * 2 - 10,
          );
          doc.text(splitContent, margin + 5, currentY);
          currentY += splitContent.length * 5 + 3;
        }
      });
      currentY += 4;
    });

    doc.save(`Archived_Evaluation_${record.evaluated}.pdf`);
    setShowDownloadModal(false);
  };

  // --- FUNCTION B: SELF-ASSESSMENT PDF (Red Text Layout) ---
  const handleDownloadSinglePDF = (data) => {
    const doc = new jsPDF();
    const purple = [75, 27, 120];
    const redColor = [220, 38, 38];
    const margin = 14;
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString("en-GB", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

    try {
      doc.addImage(wah, "PNG", pageWidth - margin - 15, 10, 15, 15);
    } catch (e) {}
    doc.setFontSize(14);
    doc.setTextColor(purple[0], purple[1], purple[2]);
    doc.text(`Performance Evaluation Form (${data.category})`, margin, 20);

    autoTable(doc, {
      startY: 28,
      body: [
        [
          "Employee Name:",
          data.evaluated,
          "Position:",
          data.designation || "N/A",
        ],
        ["Department:", data.department || "N/A", "Review Period:", today],
        ["Date Submitted:", data.date || "N/A"],
      ],
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 3, lineColor: [200, 200, 200] },
      columnStyles: {
        0: { fontStyle: "bold", fillColor: [250, 250, 250], cellWidth: 35 },
        2: { fontStyle: "bold", fillColor: [250, 250, 250], cellWidth: 35 },
      },
    });

    let currentY = doc.lastAutoTable.finalY + 15;
    const sections = [
      {
        title: "Noteworthy accomplishments during this review period:",
        content: data.accomplishments,
      },
      { title: "My areas to improve on:", content: data.goals },
      {
        title: "Professional development goals for this year:",
        content: data.improvements,
      },
      {
        title: "Additional advice or suggestion for the management:",
        content: data.advice,
      },
    ];

    sections.forEach((section) => {
      if (currentY > 260) {
        doc.addPage();
        currentY = 20;
      }
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(purple[0], purple[1], purple[2]);
      const splitTitle = doc.splitTextToSize(
        section.title,
        pageWidth - margin * 2,
      );
      doc.text(splitTitle, margin, currentY);
      currentY += splitTitle.length * 5 + 3;

      doc.setFont("helvetica", "normal");
      doc.setTextColor(redColor[0], redColor[1], redColor[2]);
      const splitContent = doc.splitTextToSize(
        `• ${section.content || "None provided"}`,
        pageWidth - margin * 2 - 10,
      );
      doc.text(splitContent, margin + 5, currentY);
      currentY += splitContent.length * 5 + 5;
    });

    // HR Notes for Self-Assessment
    if (data.hrNotes && data.hrNotes.trim() !== "") {
      if (currentY > 240) {
        doc.addPage();
        currentY = 20;
      }
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(purple[0], purple[1], purple[2]);
      doc.text("HR Notes :", margin, currentY + 5);
      doc.setTextColor(redColor[0], redColor[1], redColor[2]);
      const splitNotes = doc.splitTextToSize(
        data.hrNotes,
        pageWidth - margin * 2 - 10,
      );
      doc.text("•", margin + 2, currentY + 12);
      doc.text(splitNotes, margin + 7, currentY + 12);
    }

    doc.save(`Archived_SelfEval_${data.evaluated}.pdf`);
    setShowDownloadModal(false);
  };

  useEffect(() => {
    setLoading(true);

    // Create queries for all three archive collections
    const collectionsToFetch = [
      { name: "archivedEvaluations", type: "Supervisory" },
      { name: "archivedEvaluationsEmployee", type: "Rank & File" },
      { name: "archivedSelf_Assessments", type: "Self Evaluation" },
    ];

    const unsubscribes = collectionsToFetch.map((col) => {
      const q = query(collection(db, col.name), orderBy("archivedAt", "desc"));

      return onSnapshot(q, (snapshot) => {
        const colData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          // Ensure category matches the UI filter
          category: col.type,
        }));

        setArchivedData((prev) => {
          // Filter out old data from this specific collection before adding new snapshot
          const filteredPrev = prev.filter(
            (item) =>
              item.originalCollection !==
              col.name.replace("archived", "").charAt(0).toLowerCase() +
                col.name.replace("archived", "").slice(1),
          );
          // In this complex case, simple merging might cause duplicates on real-time updates.
          // A better way is to use a Map to track IDs
          const combined = [...filteredPrev, ...colData];
          return combined.sort(
            (a, b) =>
              (b.archivedAt?.toMillis() || 0) - (a.archivedAt?.toMillis() || 0),
          );
        });
        setLoading(false);
      });
    });

    return () => unsubscribes.forEach((unsub) => unsub());
  }, []);

  // --- UPDATED FILTERING LOGIC ---
  const filtered = archivedData.filter((item) => {
    const matchesSearch = item.evaluated
      ?.toLowerCase()
      .includes(searchQuery.toLowerCase());

    // Convert record date string to a Date object for comparison
    // Assumes item.date is in a format like "October 24, 2025" or ISO
    const recordDate = new Date(item.date);
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    // Check if within range
    const isAfterStart = !start || recordDate >= start;
    const isBeforeEnd = !end || recordDate <= end;

    return matchesSearch && isAfterStart && isBeforeEnd;
  });

  const resetFilters = () => {
    setSearchQuery("");
    setStartDate("");
    setEndDate("");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Navigation */}
      <nav className="bg-[#4B1B78] h-20 md:h-28 flex items-center shadow-md z-50">
        <div className="container mx-auto px-4 md:px-8 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 md:gap-5 overflow-hidden">
            <Link
              to="/admin-dashboard"
              className="flex-shrink-0 transition-transform hover:scale-105"
            >
              <img
                src={wah}
                alt="WAH Logo"
                className="w-12 sm:w-16 md:w-20 lg:w-24 h-auto object-contain"
              />
            </Link>
            <div className="flex-1 min-w-0 text-white">
              <h1 className="font-bold text-sm sm:text-lg md:text-xl lg:text-2xl tracking-tight">
                WIRELESS ACCESS FOR HEALTH
                <span className="block md:inline-block text-[0.65em] uppercase font-normal tracking-widest mt-1 md:mt-0 md:ml-2">
                  Evaluation.
                </span>
              </h1>
            </div>
          </div>

          {/* Profile Menu */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 p-1.5 pr-4 rounded-full transition-all border border-white/20 group"
            >
              <div className="bg-white/90 p-1.5 rounded-full text-purple-900 group-hover:bg-white transition-colors">
                <User size={20} />
              </div>
              <div className="hidden sm:block text-left mr-1">
                <p className="text-[10px] text-white/60 font-bold leading-none uppercase">
                  Admin
                </p>
                <p className="text-xs text-white font-bold">Account</p>
              </div>
              <ChevronDown
                size={14}
                className={`text-white transition-transform duration-300 ${
                  isProfileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-3 w-60 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-[60] overflow-hidden">
                <button
                  onClick={() => {
                    navigate("/account-management");
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-purple-50 transition-colors font-semibold"
                >
                  <ShieldCheck size={18} className="text-blue-600" /> User
                  Management
                </button>
                <button
                  onClick={() => {
                    navigate("/file-management");
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-purple-50 transition-colors font-semibold"
                >
                  <Archive size={18} className="text-blue-600" /> File
                  Management
                </button>
                <div className="h-px bg-gray-100 my-1" />
                <button
                  onClick={() => {
                    setIsConfirmSignout(true);
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors font-semibold"
                >
                  <LogOut size={18} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main UI */}
      <div className="max-w-7xl mx-auto w-full p-6 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <h1 className="text-3xl font-black flex items-center gap-3">
            <FileArchive size={32} className="text-purple-700" /> File
            Management
          </h1>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Search name..."
                value={searchQuery}
                className="pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl outline-none w-64 shadow-sm"
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* --- DATE FILTER INPUTS --- */}
            <div className="flex items-center gap-2 bg-white p-1.5 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 px-2">
                <Calendar size={14} className="text-purple-600" />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    const newStart = e.target.value;
                    setStartDate(newStart);
                    if (endDate && newStart > endDate) {
                      setEndDate("");
                    }
                  }}
                  className="text-xs font-bold outline-none cursor-pointer bg-transparent"
                />
              </div>
              <span className="text-gray-300">|</span>
              <div className="flex items-center gap-2 px-2">
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => {
                    const newEnd = e.target.value;
                    if (startDate && newEnd < startDate) {
                      addToast("End date cannot be before start date", "error");
                    } else {
                      setEndDate(newEnd);
                    }
                  }}
                  className="text-xs font-bold outline-none cursor-pointer bg-transparent"
                />
              </div>
            </div>

            {/* Reset Button */}
            <button
              onClick={resetFilters}
              className="p-2.5 bg-white border border-gray-200 rounded-xl text-gray-400 hover:text-purple-600 transition-colors shadow-sm"
              title="Reset Filters"
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>

        {/* --- TABLE SECTION --- */}
        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                  Employee
                </th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                  Category
                </th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest text-center">
                  Score
                </th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-8 py-10 text-center text-gray-400 font-medium italic"
                  >
                    No archived records found for the selected range.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-8 py-5">
                      <div className="font-bold text-gray-800">
                        {item.evaluated}
                      </div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase">
                        {item.date}
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm text-gray-500 font-medium">
                      {item.category}
                    </td>
                    <td className="px-8 py-5 text-center">
                      <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-lg border border-purple-100 font-black text-xs">
                        {item.score}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => {
                            setSelectedRecord(item);
                            setShowDeleteModal(true);
                          }}
                          className="p-2 text-red-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedRecord(item);
                            setShowDownloadModal(true);
                          }}
                          className="p-2 text-blue-400 hover:text-blue-600 transition-colors"
                        >
                          <Download size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="fixed top-5 right-5 z-[300] flex flex-col gap-3 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto min-w-[300px] flex items-center justify-between p-4 rounded-2xl shadow-2xl text-white font-semibold animate-in slide-in-from-right duration-300
              ${
                toast.type === "success"
                  ? "bg-emerald-500 shadow-emerald-200/50"
                  : "bg-red-500 shadow-red-200/50"
              }`}
          >
            <div className="flex items-center gap-3">
              {toast.type === "success" ? (
                <ShieldCheck size={20} />
              ) : (
                <AlertTriangle size={20} />
              )}
              <span>{toast.message}</span>
            </div>
            <button
              onClick={() =>
                setToasts((prev) => prev.filter((t) => t.id !== toast.id))
              }
              className="hover:bg-white/20 p-1 rounded-full transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        ))}
      </div>

      {/* Logout Confirmation Modal */}
      {isConfirmSignout && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl">
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Confirm Logout
            </h3>
            <p className="text-gray-500 mb-6">
              Are you sure you want to exit the admin panel?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setIsConfirmSignout(false)}
                className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  localStorage.clear();
                  navigate("/");
                }}
                className="flex-1 py-3 bg-red-600 rounded-xl font-bold text-white shadow-lg shadow-red-200"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] w-full max-w-sm p-8 text-center shadow-2xl animate-in zoom-in-95">
            <AlertTriangle size={48} className="text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-black mb-2 text-gray-900">
              Permanent Delete?
            </h3>
            <p className="text-gray-500 text-sm mb-6">
              You are about to permanently delete the archived record of{" "}
              <b>{selectedRecord?.evaluated}</b>. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-3 bg-gray-100 rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleDeletePermanent}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold"
              >
                Delete Forever
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DOWNLOAD CONFIRMATION MODAL */}
      {showDownloadModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] w-full max-w-sm p-8 text-center shadow-2xl animate-in zoom-in-95">
            <Download size={48} className="text-blue-500 mx-auto mb-4" />
            <h3 className="text-xl font-black mb-2 text-gray-900">
              Generate PDF?
            </h3>
            <p className="text-gray-500 text-sm mb-6">
              Do you want to download the performance report for{" "}
              <b>{selectedRecord?.evaluated}</b>?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDownloadModal(false)}
                className="flex-1 py-3 bg-gray-100 rounded-xl font-bold"
              >
                Close
              </button>
              <button
                onClick={() => {
                  // Logic to decide which format to use
                  if (selectedRecord.category === "Self Evaluation") {
                    handleDownloadSinglePDF(selectedRecord);
                  } else {
                    handleDownloadPDF(selectedRecord);
                  }
                }}
                className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold"
              >
                Download Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileManagement;
