/* eslint-disable no-empty */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useMemo, useRef } from "react";
import emailjs from "@emailjs/browser";
import wah from "../../Icons/WAHICON.png";
import { WAH_LOGO_BASE_64 } from "../../Icons/wahLogo";

import { Link, useNavigate } from "react-router-dom";
import {
  Download,
  Search,
  X,
  Clock,
  User,
  UserPlus,
  Edit2,
  LogOut,
  ChevronDown,
  ShieldCheck,
  Archive,
  Mail,
  Send,
  Calendar,
} from "lucide-react";
import { db } from "../../lib/firebase";
import {
  collection,
  query,
  where,
  deleteDoc,
  getDocs,
  orderBy,
  addDoc,
  doc,
  updateDoc,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { hashPassword } from "../Helper/authHelper";

const PURPLE = "#4B1B78";

const AdminDashboard = () => {
  const [isRegisterConfirmOpen, setIsRegisterConfirmOpen] = useState(false);
  const [isArchiveAllModalOpen, setIsArchiveAllModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCreateAccountOpen, setIsCreateAccountOpen] = useState(false);
  const today = new Date().toISOString().split("T")[0];
  const [sortOrder, setSortOrder] = useState("Newest");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [isConfirmSignOut, setIsConfirmSignout] = useState(false);
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [isAddNotes, setIsAddNotes] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [noteText, setNoteText] = useState("");

  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isEmailSelfModalOpen, setIsEmailSelfModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const [isRequestsModalOpen, setIsRequestsModalOpen] = useState(false);
  const [evaluationRequests, setEvaluationRequests] = useState([]);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const querySnapshot = await getDocs(
          collection(db, "evaluation_requests"),
        );
        const docs = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setEvaluationRequests(docs);
      } catch (error) {
        console.error("Error fetching evaluation requests:", error);
      }
    };

    fetchRequests();
  }, [isRequestsModalOpen]); // Re-fetch when the modal opens to get fresh data

  const [statusFilter, setStatusFilter] = useState("All");

  const fetchEmployeeEmails = async () => {
    try {
      const employeesRef = collection(db, "employees");
      const q = query(employeesRef, where("role", "==", "Employee"));
      const querySnapshot = await getDocs(q);
      const employeeEmails = querySnapshot.docs.map((doc) => doc.data().email);
      console.log("Found Employee Emails:", employeeEmails);
      return employeeEmails;
    } catch (error) {
      console.error("Error fetching employee emails:", error);
      return [];
    }
  };

  const fetchSupervisorEmails = async () => {
    try {
      const employeesRef = collection(db, "employees");
      const q = query(employeesRef, where("role", "==", "Supervisor"));
      const querySnapshot = await getDocs(q);
      const employeeEmails = querySnapshot.docs.map((doc) => doc.data().email);
      console.log("Found Supervisor Emails:", employeeEmails);
      return employeeEmails;
    } catch (error) {
      console.error("Error fetching employee emails:", error);
      return [];
    }
  };

  const [employeeEmails, setEmployeeEmails] = useState([]);
  const [supervisorEmails, setSupervisorEmails] = useState([]);

  useEffect(() => {
    const loadEmails = async () => {
      const ems = await fetchEmployeeEmails();
      const sups = await fetchSupervisorEmails();
      setEmployeeEmails(ems);
      setSupervisorEmails(sups);
    };
    loadEmails();
  }, []);

  const [evalData, setEvalData] = useState({
    rankAndFile1: "",
    rankAndFile2: "",
    supervisor: "",
    deadline: "",
  });

  const handleSendSelfAssessment = () => {
    if (!selectedUser?.email) {
      addToast("No recipient selected.", "error");
      return;
    }

    setIsSendingEmail(true);

    const templateParams = {
      name: selectedUser.name,
      email: selectedUser.email,
      title: "Self-Assessment Request",
      message:
        "Happy WAHnniversary! Please take a moment to fill out your self-assessment form for this year. Your insights and reflections are incredibly valuable for us to gauge your professional development and achievements.",
    };

    emailjs
      .send(
        "service_uamxqep",
        "template_u91qv2o",
        templateParams,
        "PFAxu0YrX0eV67LD3",
      )
      .then(() => {
        addToast("Self-assessment email sent!", "success");
        setIsEmailSelfModalOpen(false);
      })
      .catch((error) => {
        console.error("Email Error:", error);
        addToast("Failed to send request.", "error");
      })
      .finally(() => {
        setIsSendingEmail(false);
      });
  };

  const handleSendEmail = async () => {
    if (
      !evalData.rankAndFile1 ||
      !evalData.rankAndFile2 ||
      !evalData.supervisor ||
      !evalData.deadline
    ) {
      addToast("Please fill in all required fields.", "error");
      return;
    }

    const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const recipients = [
      { label: "Rank & File 1", email: evalData.rankAndFile1 },
      { label: "Rank & File 2", email: evalData.rankAndFile2 },
      { label: "Supervisor", email: evalData.supervisor },
    ];

    for (const item of recipients) {
      if (!isValidEmail(item.email)) {
        addToast(`"${item.email}" is not a valid email address.`, "error");
        return;
      }
    }

    setIsSendingEmail(true);

    const formattedDeadline = new Date(evalData.deadline).toLocaleDateString(
      "en-US",
      {
        month: "long",
        day: "numeric",
        year: "numeric",
      },
    );

    const emailRequests = recipients.map((person) => {
      const templateParams = {
        email: person.email,
        name: "info@wah.ph",
        employeename: selectedUser?.name || "the employee",
        deadline: formattedDeadline,
        title: "WAH Evaluation",
      };

      return emailjs.send(
        "service_uamxqep",
        "template_9c57p59",
        templateParams,
        "PFAxu0YrX0eV67LD3",
      );
    });

    try {
      await Promise.all(emailRequests);

      await addDoc(collection(db, "evaluation_requests"), {
        employeeId: selectedUser?.employeeId || "N/A",
        employeeName: selectedUser?.name || "N/A",
        evaluators: {
          rankAndFile1: evalData.rankAndFile1,
          rankAndFile2: evalData.rankAndFile2,
          supervisor: evalData.supervisor,
        },
        deadline: evalData.deadline,
        status: "Sent",
        createdAt: serverTimestamp(),
      });

      addToast("Emails sent and record saved successfully!", "success");

      setIsEmailModalOpen(false);
      setEvalData({
        rankAndFile1: "",
        rankAndFile2: "",
        supervisor: "",
        deadline: "",
      });
    } catch (error) {
      console.error("Operation failed:", error);
      addToast("An error occurred. Please check logs.", "error");
    } finally {
      setIsSendingEmail(false);
    }
  };

  const openNotesModal = (record) => {
    setSelectedRecord(record);
    setNoteText(record.hrNotes || "");
    setIsAddNotes(true);
  };

  const handleDownloadSinglePDF = (data) => {
    const doc = new jsPDF();
    const purple = [75, 27, 120];
    const redColor = [220, 38, 38];
    const margin = 14;
    const pageWidth = doc.internal.pageSize.getWidth();

    try {
      doc.addImage(
        WAH_LOGO_BASE_64,
        "PNG",
        pageWidth - margin - 15,
        10,
        15,
        15,
      );
    } catch (e) {
      console.error("Logo error:", e);
    }

    doc.setFontSize(14);
    doc.setTextColor(purple[0], purple[1], purple[2]);
    doc.text(`Performance Evaluation Form (${data.category})`, margin, 20);
    const today = new Date().toLocaleDateString("en-GB", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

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
        ["Date Submitted:", data.date || new Date().toLocaleDateString()],
      ],
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 3, lineColor: [200, 200, 200] },
      columnStyles: {
        0: { fontStyle: "bold", fillColor: [250, 250, 250], cellWidth: 35 },
        2: { fontStyle: "bold", fillColor: [250, 250, 250], cellWidth: 35 },
      },
    });

    let currentY = doc.lastAutoTable.finalY + 22;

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
        section.content || "None provided",
        pageWidth - margin * 2 - 10,
      );

      doc.text("•", margin + 2, currentY);
      doc.text(splitContent, margin + 7, currentY);
      currentY += splitContent.length * 5 + 5;
    });

    if (data.hrNotes && data.hrNotes.trim() !== "") {
      if (currentY > 240) {
        doc.addPage();
        currentY = 20;
      }

      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(purple[0], purple[1], purple[2]);
      doc.text("HR Notes :", margin, currentY + 5);

      doc.setFont("helvetica", "bold");
      doc.setTextColor(0, 0, 0);
      const splitNotes = doc.splitTextToSize(
        data.hrNotes,
        pageWidth - margin * 2 - 10,
      );
      doc.text("•", margin + 2, currentY + 12);
      doc.text(splitNotes, margin + 7, currentY + 12);
    }

    doc.save(`${data.category}_${data.evaluated.replace(/\s+/g, "_")}.pdf`);
  };

  const handleSaveNotes = async () => {
    if (!selectedRecord?.id) {
      addToast("Error: No record selected", "error");
      return;
    }

    try {
      setLoading(true);

      let collectionName = "";
      if (selectedRecord.category === "Supervisory")
        collectionName = "evaluations";
      else if (selectedRecord.category === "Rank & File")
        collectionName = "evaluationsEmployee";
      else if (selectedRecord.category === "Self Evaluation")
        collectionName = "self_assessments";

      if (!collectionName) throw new Error("Invalid collection category");

      const docRef = doc(db, collectionName, selectedRecord.id);

      await updateDoc(docRef, {
        hrNotes: noteText.trim(),
        notesUpdatedAt: serverTimestamp(),
      });

      setEvaluations((prev) =>
        prev.map((ev) =>
          ev.id === selectedRecord.id ? { ...ev, hrNotes: noteText } : ev,
        ),
      );

      addToast("HR Notes updated successfully", "success");
      setIsAddNotes(false);
    } catch (error) {
      console.error("Firestore Save Error:", error.code, error.message);
      addToast(`Save failed: ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleArchiveAllFiltered = async () => {
    if (filteredData.length === 0) {
      addToast("No records found to archive.", "error");
      return;
    }

    try {
      setLoading(true);

      const archivePromises = filteredData.map(async (record) => {
        let sourceCollection = "";
        let targetCollection = "";

        if (record.category === "Supervisory") {
          sourceCollection = "evaluations";
          targetCollection = "archivedEvaluations";
        } else if (record.category === "Rank & File") {
          sourceCollection = "evaluationsEmployee";
          targetCollection = "archivedEvaluationsEmployee";
        } else if (record.category === "Self Evaluation") {
          sourceCollection = "self_assessments";
          targetCollection = "archivedSelf_Assessments";
        }

        if (!sourceCollection || !targetCollection) return;

        const { id, ...dataToSave } = {
          ...record,
          archivedAt: serverTimestamp(),
          originalCollection: sourceCollection,
        };

        await addDoc(collection(db, targetCollection), dataToSave);
        await deleteDoc(doc(db, sourceCollection, record.id));

        const requestsRef = collection(db, "evaluation_requests");
        const q = query(
          requestsRef,
          where("employeeName", "==", record.evaluated || record.name),
        );

        const querySnapshot = await getDocs(q);
        const deleteRequestPromises = querySnapshot.docs.map((requestDoc) =>
          deleteDoc(doc(db, "evaluation_requests", requestDoc.id)),
        );

        await Promise.all(deleteRequestPromises);
      });

      await Promise.all(archivePromises);

      addToast(
        `Successfully archived ${filteredData.length} records and cleared pending requests.`,
        "success",
      );

      setEvaluations((prev) =>
        prev.filter((ev) => !filteredData.find((f) => f.id === ev.id)),
      );
      setIsArchiveAllModalOpen(false);
    } catch (error) {
      console.error("Archive All Error:", error);
      addToast("An error occurred while archiving records", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = (nameInput) => {
    const employeeName =
      typeof nameInput === "string" ? nameInput : nameInput?.name || "";

    if (!employeeName) {
      addToast("Could not resolve employee name", "error");
      return;
    }

    const relevantEvals = evaluations.filter((ev) => {
      const isTarget =
        ev.evaluated?.trim().toLowerCase() ===
        employeeName.trim().toLowerCase();
      const isNotSelf =
        ev.evaluator?.trim().toLowerCase() !==
        employeeName.trim().toLowerCase();

      return isTarget && isNotSelf;
    });

    if (relevantEvals.length === 0) {
      addToast(
        `No peer or supervisor records found for ${employeeName}`,
        "error",
      );
      return;
    }

    const finalWeightedScore = calculateWeightedScore(
      employeeName,
      evaluations,
    );
    const doc = new jsPDF();
    const purple = [75, 27, 120];
    const margin = 14;
    const pageWidth = doc.internal.pageSize.getWidth();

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
      doc.addImage(
        WAH_LOGO_BASE_64,
        "PNG",
        pageWidth - margin - 15,
        10,
        15,
        15,
      );
    } catch (e) {}

    doc.setFontSize(14);
    doc.setTextColor(purple[0], purple[1], purple[2]);
    doc.text(
      `Performance and Evaluation Form (${relevantEvals[0]?.category || "Rank and File"})`,
      margin,
      20,
    );

    try {
      doc.addImage(
        WAH_LOGO_BASE_64,
        "PNG",
        pageWidth - margin - 15,
        10,
        15,
        15,
      );
    } catch (e) {}
    doc.setFontSize(14);
    doc.setTextColor(purple[0], purple[1], purple[2]);
    doc.text(
      `Performance and Evaluation Form (${relevantEvals[0]?.category || "Rank and File"})`,
      margin,
      20,
    );

    const today = new Date().toLocaleDateString("en-GB", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

    autoTable(doc, {
      startY: 28,
      body: [
        [
          "Employee Name:",
          employeeName,
          "Position:",
          relevantEvals[0]?.designation || "N/A",
        ],
        [
          "Department:",
          relevantEvals[0]?.department || "N/A",
          "Review Period:",
          today,
        ],
        ["Date:", relevantEvals[0]?.date || "12 February 2026"],
      ],
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 3, lineColor: [200, 200, 200] },
      columnStyles: {
        0: { fontStyle: "bold", fillColor: [250, 250, 250], cellWidth: 35 },
        1: { cellWidth: "auto" },
        2: { fontStyle: "bold", fillColor: [250, 250, 250], cellWidth: 35 },
        3: { cellWidth: "auto" },
      },
    });

    doc.setFontSize(9);
    doc.setTextColor(0);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0); // Ensuring it's black
    doc.text("Rating scale:", margin, doc.lastAutoTable.finalY + 8);

    // Calculate the horizontal start for the right column
    const rightColumnX = pageWidth / 2 + 5;
    doc.text(
      "Salary Increase Guide:",
      rightColumnX,
      doc.lastAutoTable.finalY + 8,
    );

    const scales = [
      "5 Excellent (consistently exceeds standards)",
      "4 Outstanding (frequently exceeds standards)",
      "3 Satisfactory (generally meets standards)",
      "2 Needs improvement (frequently fails to meet standards)",
      "1 Unacceptable (fails to meet standards)",
    ];

    const salaryRules = [
      "• 3.30 and below: No Salary Increase",
      "• 3.40 – 4.00: PHP 1,000 Salary Increase",
      "• 4.10 – 4.30: PHP 2,000 Salary Increase",
      "• 4.40 – 5.00: PHP 3,000 Salary Increase",
    ];

    doc.setFont("helvetica", "normal");
    const startY = doc.lastAutoTable.finalY + 14;

    // Draw the Left Column (Scales)
    scales.forEach((text, i) => {
      doc.text(text, margin + 2, startY + i * 6.5);
    });

    // Draw the Right Column (Salary Guide)
    salaryRules.forEach((text, i) => {
      doc.text(text, rightColumnX, startY + i * 6.5);
    });

    let legendY = doc.lastAutoTable.finalY + 48;
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0);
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

    const competencyKeys = Object.keys(relevantEvals[0]?.ratings || {});
    const ratingRows = competencyKeys.map((key) => [
      key.replace(/([A-Z])/g, " $1").toUpperCase(),
      "",
      "",
      "",
      "",
      "",
    ]);

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 52,
      head: [["Competencies", "5", "4", "3", "2", "1"]],
      body: ratingRows,
      headStyles: { fillColor: purple, halign: "center" },
      columnStyles: {
        0: { cellWidth: 80 },
        1: { halign: "center" },
        2: { halign: "center" },
        3: { halign: "center" },
        4: { halign: "center" },
        5: { halign: "center" },
      },
      theme: "grid",
      didDrawCell: (data) => {
        if (data.section === "body" && data.column.index > 0) {
          const competencyKey = competencyKeys[data.row.index];
          const targetScore = 6 - data.column.index;
          let checkX = data.cell.x + 3;
          relevantEvals.forEach((ev) => {
            if (Number(ev.ratings[competencyKey]) === targetScore) {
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

    const summaryY = doc.lastAutoTable.finalY + 12;
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0);
    doc.text(
      `Overall performance rating: ${finalWeightedScore}`,
      margin,
      summaryY,
    );

    let salaryIncreaseText = "";

    if (finalWeightedScore < 3.4) {
      salaryIncreaseText = "No Salary Increase";
    } else if (finalWeightedScore >= 3.4 && finalWeightedScore <= 4.0) {
      salaryIncreaseText = "PHP 1,000 Salary Increase";
    } else if (finalWeightedScore >= 4.01 && finalWeightedScore <= 4.39) {
      salaryIncreaseText = "PHP 2,000 Salary Increase";
    } else if (finalWeightedScore >= 4.4 && finalWeightedScore <= 5.0) {
      salaryIncreaseText = "PHP 3,000 Salary Increase";
    } else {
      salaryIncreaseText = "Score Out of Range";
    }

    doc.setFontSize(10);

    doc.setTextColor(220, 38, 38);

    doc.text(`Result: ${salaryIncreaseText}`, margin, summaryY + 7);

    doc.setTextColor(0);
    let currentY = summaryY + 20;
    const category = relevantEvals[0]?.category;
    let sections = [];
    if (category === "Rank & File") {
      sections = [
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
            "From your point of view are there any improvements in the employee's Knowledge, Skills, Abilities, and Others related to his/her designated role? If (yes), please explain briefly",
          field: "ksaImprovements",
        },
        {
          title:
            "From your point of view and assessment for the past year, were there any marked improvements in the employee's attitude, behavior, and performance?",
          field: "attitudeBehavior",
        },
        {
          title:
            "Evaluator's Additional Inputs (Please refrain from replying NONE)",
          field: "comments",
        },
      ];
    } else {
      sections = [
        {
          title:
            "Key strengths and areas for improvement observed during the review period.",
          field: "keyStrength",
        },
        {
          title:
            "Evaluator's Additional Inputs (Please refrain from replying NONE)",
          field: "comments",
        },
      ];
    }

    sections.forEach((section) => {
      if (currentY > 260) {
        doc.addPage();
        currentY = 20;
      }

      doc.setFontSize(10);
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

          const bulletPoint = `• [${ev.evaluator}]: ${content.replace(/[^\x20-\x7E]/g, "")}`;
          const splitContent = doc.splitTextToSize(
            bulletPoint,
            pageWidth - margin * 2 - 5,
          );

          doc.text(splitContent, margin + 2, currentY);
          currentY += splitContent.length * 5 + 2;
        }
      });
      currentY += 4;
    });

    const cleanName = employeeName.replace(/\s+/g, "_");
    const cleanCategory = category.replace(/\s+/g, "_");

    doc.save(`Evaluation_${cleanCategory}_${cleanName}.pdf`);
  };

  const formatDateToWord = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const profileRef = useRef(null);
  const navigate = useNavigate();

  const [toasts, setToasts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [evaluations, setEvaluations] = useState([]);
  const [overallSearchQuery, setOverallSearchQuery] = useState("");
  const [overallRoleFilter, setOverallRoleFilter] = useState("All");

  const [totalEmployees, setTotalEmployees] = useState(0);

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => removeToast(id), 3000);
  };

  useEffect(() => {
    const fetchAllEvaluations = async () => {
      setLoading(true);
      try {
        const empSnapshot = await getDocs(collection(db, "employees"));
        setTotalEmployees(empSnapshot.size);
        const collectionsToFetch = [
          { name: "evaluations", type: "Supervisory" },
          { name: "evaluationsEmployee", type: "Rank & File" },
          { name: "self_assessments", type: "Self Evaluation" },
        ];

        const allResults = await Promise.all(
          collectionsToFetch.map(async (col) => {
            const q = query(
              collection(db, col.name),
              orderBy("submittedAt", "desc"),
            );
            const snapshot = await getDocs(q);

            return snapshot.docs.map((doc) => {
              const data = doc.data();
              const isSelfEval = col.type === "Self Evaluation";

              const ratingsArray = data.ratings
                ? Object.values(data.ratings)
                : [];
              const totalSum = ratingsArray.reduce(
                (acc, val) => acc + Number(val),
                0,
              );

              const averageRating =
                ratingsArray.length > 0 ? totalSum / ratingsArray.length : 0;
              return {
                id: doc.id,
                hrNotes: data.hrNotes || "",
                category: col.type,
                evaluator: isSelfEval
                  ? data.employeeName
                  : data.evaluatorName?.trim() || "N/A",
                evaluated: data.employeeName?.trim() || "N/A",
                score: averageRating.toFixed(2),
                date:
                  data.evalDate ||
                  (data.submittedAt?.toDate
                    ? formatDateToWord(data.submittedAt.toDate())
                    : "N/A"),
                timestamp: data.submittedAt?.toMillis
                  ? data.submittedAt.toMillis()
                  : 0,
                status: data.status || "N/A",
                designation: data.designation || "N/A",
                department: data.department || "N/A",
                ratings: data.ratings || {},

                comments: data.comments || "No comments provided",
                keyStrength: data.keyStrength || "No strengths listed",

                goals: data.goals || "",
                advice: data.advice || "",
                improvements: data.improvements || "",
                dateHired: data.dateHired || "",
                evaluatorRole: data.evaluatorRole || "",

                accomplishments: data.accomplishments || "",
                areasToImprove: data.areasToImprove || "",
                attitudeBehavior: data.attitudeBehavior || "",
                ksaImprovements: data.ksaImprovements || "",
              };
            });
          }),
        );

        setEvaluations(allResults.flat());
      } catch (error) {
        console.error("Error fetching evaluations:", error);
        addToast("Failed to load data from Firestore", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchAllEvaluations();
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        const q = query(collection(db, "employees"), orderBy("name", "asc"));
        const snapshot = await getDocs(q);
        const userList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setUsers(userList);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoadingUsers(false);
      }
    };
    fetchUsers();
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const handleSignOut = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userName");
    navigate("/");
  };

  const [regData, setRegData] = useState({
    surname: "",
    firstName: "",
    middleInitial: "",
    employeeId: "",
    username: "",
    department: "",
    dateHired: "",
    position: "",
    role: "",
    email: "",
  });

  const generatedPassword = useMemo(() => {
    if (!regData.firstName && !regData.employeeId) return "---";
    const cleanFirstName = regData.firstName.replace(/\s+/g, "");
    return `${regData.employeeId}${cleanFirstName}`;
  }, [regData.firstName, regData.employeeId]);

  const formattedDate = currentTime.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "2-digit",
    year: "numeric",
  });
  const formattedTime = currentTime.toLocaleString("en-US");

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target))
        setIsProfileOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const filteredData = useMemo(() => {
    let data = evaluations.filter(
      (item) =>
        (categoryFilter === "All" || item.category === categoryFilter) &&
        (item.evaluator.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.evaluated.toLowerCase().includes(searchQuery.toLowerCase())),
    );

    return data.sort((a, b) => {
      if (sortOrder === "Highest") return b.score - a.score;
      if (sortOrder === "Lowest") return a.score - b.score;
      if (sortOrder === "Newest") return b.timestamp - a.timestamp;
      if (sortOrder === "Oldest") return a.timestamp - b.timestamp;
      return 0;
    });
  }, [evaluations, sortOrder, categoryFilter, searchQuery]);

  const confirmSubmit = async () => {
    if (!regData.employeeId || !regData.firstName || !regData.surname) {
      addToast("Please fill in required fields (Name and ID).", "error");
      return;
    }

    try {
      setLoading(true);

      const securedPassword = await hashPassword(generatedPassword);

      const docData = {
        name: `${regData.firstName} ${
          regData.middleInitial ? regData.middleInitial + " " : ""
        }${regData.surname}`,
        employeeId: regData.employeeId,
        username: regData.username || regData.employeeId,
        department: regData.department,
        position: regData.position,
        role: regData.role,
        password: securedPassword,
        isActive: true,
        email: regData.email,
        dateHired: regData.dateHired,
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, "employees"), docData);

      addToast("Employee account successfully created!", "success");

      setRegData({
        surname: "",
        firstName: "",
        middleInitial: "",
        employeeId: "",
        username: "",
        department: "",
        dateHired: "",
        position: "",
        role: "Employee",
        email: "",
      });
      setIsCreateAccountOpen(false);
    } catch (err) {
      console.error("Firestore Error:", err);
      addToast("Submission failed. Check console for details.", "error");
    } finally {
      setLoading(false);
    }
  };

  const validation = async () => {
    let errors = {};

    if (!regData.surname) errors.surname = "Surname is required";
    if (!regData.firstName) errors.firstName = "First name is required";
    if (!regData.employeeId) errors.employeeId = "ID is required";
    if (!regData.dateHired) errors.dateHired = "Date hired is required";
    if (!regData.department) errors.department = "Department is required";
    if (!regData.position) errors.position = "Position is required";
    if (!regData.email) errors.email = "Email is required";
    if (!regData.username) errors.username = "Username is required";
    if (!regData.role) errors.role = "Role is required";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      const firstErrorMessage = Object.values(errors)[0];
      addToast(firstErrorMessage, "error");
      return;
    }

    setFormErrors({});

    try {
      setLoading(true);
      const q = query(
        collection(db, "employees"),
        where("employeeId", "==", regData.employeeId),
      );
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        setFormErrors({ employeeId: "This ID is already taken" });
        addToast("Employee ID must be unique.", "error");
        return;
      }

      setIsRegisterConfirmOpen(true);
    } catch (err) {
      addToast("Database check failed.", "error");
    } finally {
      setLoading(false);
    }
  };
  const filteredUsers = useMemo(() => {
    const currentMonth = new Date().getMonth();

    return users.filter((u) => {
      // 1. Basic Exclusions
      if (u.role === "Admin") return false;

      // 2. Search & Role Logic
      const fullName = (u.name || "").toLowerCase();
      const empId = (u.employeeId || "").toLowerCase();
      const search = overallSearchQuery.toLowerCase();

      const matchesSearch = fullName.includes(search) || empId.includes(search);
      const matchesRole =
        overallRoleFilter === "All" || u.role === overallRoleFilter;

      let matchesStatus = true;
      if (statusFilter === "Due") {
        const hireDate = u.dateHired ? new Date(u.dateHired) : null;
        const isAnniversaryMonth =
          hireDate && hireDate.getMonth() === currentMonth;

        const evalCount = evaluations.filter(
          (ev) =>
            ev.evaluated?.trim().toLowerCase() ===
              u.name?.trim().toLowerCase() && ev.category !== "Self Evaluation",
        ).length;

        matchesStatus = isAnniversaryMonth && evalCount < 3;
      }

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, overallSearchQuery, overallRoleFilter, statusFilter, evaluations]);

  const calculateWeightedScore = (employeeName, allEvaluations) => {
    const relevantEvals = allEvaluations.filter(
      (ev) =>
        ev.evaluated.trim().toLowerCase() === employeeName.trim().toLowerCase(),
    );

    const supervisorEval = relevantEvals.find(
      (ev) => ev.evaluatorRole === "Supervisor",
    );
    const sScore = supervisorEval ? parseFloat(supervisorEval.score) : 0;

    const peerEvals = relevantEvals.filter(
      (ev) =>
        ev.evaluatorRole === "Employee" && ev.category !== "Self Evaluation",
    );

    const p1 = peerEvals[0] ? parseFloat(peerEvals[0].score) : 0;
    const p2 = peerEvals[1] ? parseFloat(peerEvals[1].score) : 0;
    const p3 = peerEvals[2] ? parseFloat(peerEvals[2].score) : 0;

    let finalScore = 0;

    if (sScore > 0) {
      finalScore = sScore * 0.5 + p1 * 0.25 + p2 * 0.25;
    } else {
      finalScore = p1 * 0.5 + p2 * 0.25 + p3 * 0.25;
    }

    return finalScore > 0 ? finalScore.toFixed(2) : "0.00";
  };
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <nav className="bg-[var(--color-primary)] h-20 md:h-28 flex items-center shadow-md z-50">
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

            <div className="flex-1 min-w-0">
              <h1
                className="
 text-[var(--color-white)] 
 font-[var(--font-display)] 
 font-bold 
 leading-none
 tracking-tight
 text-sm sm:text-lg md:text-xl lg:text-2xl
 "
              >
                WIRELESS ACCESS FOR HEALTH
                <span
                  className="
 block md:inline-block 
 text-[0.65em] 
 uppercase 
 font-normal 
 tracking-widest 
 mt-1 md:mt-0 md:ml-2
 "
                >
                  Evaluation.
                </span>
              </h1>
            </div>
          </div>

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
              <div className="absolute right-0 mt-3 w-60 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-[60] overflow-hidden animate-in fade-in slide-in-from-top-2">
                <button
                  onClick={() => {
                    setIsCreateAccountOpen(true);
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-purple-50 transition-colors"
                >
                  <UserPlus size={18} className="text-blue-600" />
                  <span className="font-semibold">Create Account</span>
                </button>
                <button
                  onClick={() => {
                    navigate("/account-management");
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-purple-50 transition-colors"
                >
                  <ShieldCheck size={18} className="text-blue-600" />
                  <span className="font-semibold">User Management</span>
                </button>
                <button
                  onClick={() => {
                    navigate("/file-management");
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-purple-50 transition-colors"
                >
                  <Archive size={18} className="text-blue-600" />
                  <span className="font-semibold">File Management</span>
                </button>
                <div className="h-px bg-gray-100 my-1" />
                <button
                  onClick={() => {
                    setIsConfirmSignout(true);
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={18} />
                  <span className="font-semibold">Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl w-full mx-auto px-6 pt-4 flex justify-end">
        <div className="bg-white/60 border-white-200 px-4 py-2 rounded-2xl text-right">
          <p className="text-gray-900 font-extrabold text-sm">
            {formattedDate}
          </p>
          <div className="flex items-center justify-end gap-1 text-purple-700 text-[10px] font-black uppercase">
            <Clock size={12} />
            <span>{formattedTime.split(",")[1]}</span>
          </div>
        </div>
      </div>

      <main className="max-w-7xl w-full mx-auto p-6 pt-2 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {[
            {
              title: "Employee",
              count: totalEmployees,
            },
            {
              title: "Supervisory Evaluation",
              count: evaluations.filter((e) => e.category === "Supervisory")
                .length,
            },
            {
              title: "Rank & File Evaluation",
              count: evaluations.filter((e) => e.category === "Rank & File")
                .length,
            },
            {
              title: "Self Evaluation",
              count: evaluations.filter((e) => e.category === "Self Evaluation")
                .length,
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="bg-gradient-to-br from-[#4B1B78] to-[#7B42BC] p-5 rounded-2xl shadow-lg flex items-center justify-between cursor-pointer hover:-translate-y-1 transition-all"
            >
              <div className="flex flex-col">
                <span className="text-white/60 text-[10px] font-black uppercase tracking-widest mb-1">
                  Total Number
                </span>
                <h4 className="text-white font-bold text-base leading-tight w-24">
                  {item.title}
                </h4>
              </div>

              <div className="relative flex items-center justify-center w-20 h-20 rounded-full bg-white/10 border-2 border-white/20">
                <span className="text-xl font-black text-white">
                  {item.count}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h3 className="text-xl font-bold text-gray-800">
                Overall Evaluation Score
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex p-1 bg-gray-50 rounded-xl border border-gray-200 mr-2">
                <button
                  onClick={() => setStatusFilter("All")}
                  className={`px-3 py-1.5 text-[10px] font-black uppercase transition-all rounded-lg ${
                    statusFilter === "All"
                      ? "bg-white shadow-sm text-purple-600"
                      : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setStatusFilter("Due")}
                  className={`px-3 py-1.5 text-[10px] font-black uppercase transition-all rounded-lg flex items-center gap-2 ${
                    statusFilter === "Due"
                      ? "bg-white shadow-sm text-red-600"
                      : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  {statusFilter === "Due" && (
                    <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  )}
                  Due This Month
                </button>
              </div>

              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={16}
                />
                <input
                  type="text"
                  placeholder="Search name or ID..."
                  value={overallSearchQuery}
                  onChange={(e) => setOverallSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-gray-200 rounded-full text-sm outline-none w-48 focus:ring-2 focus:ring-purple-100 transition-all"
                />
              </div>

              <select
                value={overallRoleFilter}
                onChange={(e) => setOverallRoleFilter(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-[10px] font-black uppercase bg-white outline-none cursor-pointer hover:border-gray-300 transition-colors"
              >
                <option value="All">All Roles</option>
                <option value="Supervisor">Supervisor</option>
                <option value="Employee">Employee</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[400px]">
            <table className="w-full text-left">
              <thead className="sticky top-0 bg-gray-50 z-10 border-b">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Employee Name
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Designation and Role
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Employee Id
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ">
                    Status
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">
                    Score
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loadingUsers ? (
                  <tr>
                    <td colSpan="6" className="px-8 py-10 text-center">
                      <div className="animate-spin inline-block w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full" />
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-8 py-10 text-center text-gray-400 font-medium"
                    >
                      No personnel records match your search.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => {
                    const userEvaluations = evaluations.filter(
                      (ev) =>
                        ev.evaluated?.trim().toLowerCase() ===
                          user.name?.trim().toLowerCase() &&
                        ev.category !== "Self Evaluation",
                    );

                    const evalCount = userEvaluations.length;
                    const isFullyEvaluated = evalCount >= 3;

                    const finalScore = calculateWeightedScore(
                      user.name,
                      evaluations,
                    );

                    const currentMonth = new Date().getMonth();
                    const hireDate = user.dateHired
                      ? new Date(user.dateHired)
                      : null;
                    const isAnniversaryMonth =
                      hireDate && hireDate.getMonth() === currentMonth;

                    return (
                      <tr
                        key={user.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4 text-sm font-bold text-gray-700">
                          {user.name}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-bold text-gray-700">
                            {user.position || "N/A"}
                          </div>
                          <div className="text-[10px] text-purple-600 font-black uppercase">
                            {user.role}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-mono font-bold text-gray-500">
                          {user.employeeId}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            {isFullyEvaluated ? (
                              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-green-50 border border-green-200 w-fit whitespace-nowrap">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                <span className="text-[10px] font-bold text-green-700 uppercase tracking-tight">
                                  Completed
                                </span>
                              </div>
                            ) : isAnniversaryMonth ? (
                              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-red-50 border border-red-200 w-fit whitespace-nowrap">
                                <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                                <span className="text-[10px] font-bold text-red-700 uppercase tracking-tight">
                                  Due This Month
                                </span>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-gray-50 border border-gray-200 w-fit whitespace-nowrap">
                                <div className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tight">
                                  Upcoming
                                </span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setIsRequestsModalOpen(true);
                            }}
                            className="flex flex-col items-center group cursor-pointer w-full"
                          >
                            <span
                              className={`text-sm font-bold transition-colors ${
                                isFullyEvaluated
                                  ? "text-purple-700 group-hover:text-purple-900"
                                  : "text-red-500 group-hover:text-red-700"
                              }`}
                            >
                              {isFullyEvaluated ? finalScore : "Pending"}
                            </span>
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-tighter group-hover:text-gray-600">
                              {evalCount}/3 Completed
                            </span>

                            <span className="text-[8px] text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">
                              View Details
                            </span>
                          </button>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleDownloadPDF(user.name)}
                              disabled={!isFullyEvaluated}
                              className={`px-5 py-2 rounded-full font-bold text-xs flex items-center gap-2 shadow-md transition-all ${
                                !isFullyEvaluated
                                  ? "bg-gray-400 cursor-not-allowed opacity-50 text-white"
                                  : "bg-red-600 hover:bg-red-700 text-white"
                              }`}
                            >
                              <Download size={12} /> PDF
                            </button>

                            <button
                              onClick={() => {
                                setSelectedUser(user);
                                setIsEmailModalOpen(true);
                              }}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full font-bold text-xs flex items-center gap-2 shadow-md transition-all"
                            >
                              <Mail size={12} /> Email
                            </button>

                            <button
                              onClick={() => {
                                setSelectedUser(user);
                                setIsEmailSelfModalOpen(true);
                              }}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full font-bold text-xs flex items-center gap-2 shadow-md transition-all"
                            >
                              <Mail size={12} /> Self
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-gray-800">All Evaluations</h3>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={16}
                />
                <input
                  type="text"
                  placeholder="Search name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-gray-200 rounded-full text-sm outline-none w-48 focus:ring-2 focus:ring-purple-100"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-[10px] font-black uppercase bg-white outline-none cursor-pointer"
              >
                <option value="All">All Categories</option>
                <option value="Rank & File">Rank & File</option>
                <option value="Supervisory">Supervisory</option>
                <option value="Self Evaluation">Self Evaluation</option>
              </select>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-[10px] font-black uppercase bg-white outline-none cursor-pointer"
              >
                <option value="Newest">Newest First</option>
                <option value="Oldest">Oldest First</option>
                <option value="Highest">Score: Highest</option>
                <option value="Lowest">Score: Lowest</option>
              </select>

              <button
                onClick={() => setIsArchiveAllModalOpen(true)}
                className="bg-[var(--color-primary)] hover:bg-red-700 text-white px-4 py-2 rounded-full font-bold text-[10px] flex items-center gap-1 shadow-sm transition-all"
              >
                <Archive size={10} /> Archive Evaluations
              </button>
            </div>
          </div>
          <div className="overflow-x-auto max-h-[400px]">
            <table className="w-full text-left">
              <thead className="sticky top-0 bg-gray-50 z-10 border-b">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Category
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Evaluator
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Employee Name
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">
                    Score
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Date
                  </th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center w-10">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-8 py-10 text-center text-gray-400 font-medium"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                        Fetching personnel records...
                      </div>
                    </td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-8 py-10 text-center text-gray-400 font-medium"
                    >
                      No records found.
                    </td>
                  </tr>
                ) : (
                  filteredData.map((row) => (
                    <tr
                      key={row.id}
                      className="bg-white hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 text-sm font-bold text-gray-700">
                        {row.category}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {row.evaluator}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                        {row.evaluated}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1 rounded-lg font-black text-xs">
                          {row.score}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400 italic">
                        {row.date}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {row.category === "Self Evaluation" && (
                            <>
                              <button
                                onClick={() => openNotesModal(row)}
                                className="whitespace-nowrap bg-[var(--color-primary)] hover:bg-[#5E2696] text-white px-4 py-2 rounded-full font-bold text-[10px] shadow-sm transition-colors flex items-center gap-1"
                              >
                                ADD NOTES
                                {row.hrNotes && (
                                  <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse" />
                                )}
                              </button>

                              <button
                                onClick={() => handleDownloadSinglePDF(row)}
                                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-full font-bold text-[10px] flex items-center gap-1 shadow-sm transition-all"
                              >
                                <Download size={10} /> PDF
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {isEmailSelfModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm bg-slate-900/60 transition-all duration-300">
          <div className="bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.2)] w-full max-w-md overflow-hidden transform transition-all">
            {/* Header with Dark Purple Theme */}
            <div className="px-6 py-7 border-b border-purple-900/10 flex justify-between items-center bg-[#512D6D]">
              <div>
                <h3 className="text-xl font-black text-white tracking-tight leading-tight">
                  Self-Evaluation
                </h3>
                <p className="text-[10px] text-purple-200 font-bold uppercase tracking-[0.15em]">
                  Recipient: {selectedUser?.name || "Selected Personnel"}
                </p>
              </div>
              <button
                onClick={() => setIsEmailSelfModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors"
              >
                <X size={20} strokeWidth={3} />
              </button>
            </div>

            <div className="p-7 space-y-6">
              {/* Email Display (Read-only) */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-[#512D6D] uppercase tracking-widest ml-1">
                  Email to be sent <span className="text-red-500">*</span>
                </label>
                <div className="relative group">
                  <Mail
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    size={16}
                  />
                  <input
                    type="text"
                    readOnly
                    value={selectedUser?.email || "No email provided"}
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm text-gray-500 font-bold outline-none cursor-not-allowed italic shadow-sm"
                  />
                </div>
              </div>

              {/* Message Preview Box */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-[#512D6D] uppercase tracking-widest ml-1">
                  Message Preview
                </label>
                <div className="p-4 bg-gray-50/80 rounded-2xl border border-gray-200 text-xs text-gray-600 leading-relaxed shadow-inner">
                  <p className="font-bold text-[#512D6D] mb-1">
                    Happy WAHnniversary!
                  </p>
                  Please take a moment to fill out your self-assessment form for
                  this year. Your insights and reflections are incredibly
                  valuable for us...
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="px-7 py-6 bg-gray-50/50 border-t border-gray-100 flex gap-4">
              <button
                onClick={() => setIsEmailSelfModalOpen(false)}
                className="flex-1 px-4 py-3 text-gray-500 font-black text-xs uppercase tracking-widest hover:bg-gray-200 rounded-2xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSendSelfAssessment}
                disabled={isSendingEmail}
                className={`flex-1 px-4 py-3 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 
            ${
              isSendingEmail
                ? "bg-gray-400 cursor-not-allowed text-white"
                : "bg-[#282C35] text-white hover:bg-black"
            }`}
              >
                {isSendingEmail ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send Email"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {isAddNotes && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-[var(--color-primary)] p-6 text-white">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold">Add Notes</h3>
                <button
                  onClick={() => setIsAddNotes(false)}
                  className="hover:bg-white/20 p-1 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              <p className="text-white/70 text-sm mt-1">
                Reviewing: {selectedRecord?.evaluated}
              </p>
            </div>

            <div className="p-6">
              <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2">
                Comments
              </label>
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Enter observations, improvement plans, or HR notes here..."
                className="w-full h-40 p-4 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-purple-100 focus:border-[var(--color-primary)] transition-all resize-none text-gray-700"
              />

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setIsAddNotes(false)}
                  className="flex-1 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    handleSaveNotes();
                  }}
                  className="flex-1 bg-[var(--color-primary)] py-3 rounded-xl font-bold text-white shadow-lg hover:shadow-purple-200 transition-all"
                >
                  Save Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isCreateAccountOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl">
            <div
              style={{ backgroundColor: PURPLE }}
              className="p-5 text-white flex justify-between items-center"
            >
              <div>
                <h3 className="text-lg font-black tracking-tight">
                  New Personnel
                </h3>
                <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest">
                  Account Registration
                </p>
              </div>
              <button onClick={() => setIsCreateAccountOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-3">
              <div className="grid grid-cols-5 gap-3">
                <div className="col-span-2 space-y-1">
                  <label
                    className={`text-[10px] font-black uppercase ml-1 ${
                      formErrors.surname ? "text-red-500" : "text-gray-400"
                    }`}
                  >
                    Surname<span className="text-red-500 ml-1">*</span>
                  </label>
                  <input
                    maxLength={15}
                    type="text"
                    placeholder="Surname"
                    value={regData.surname}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^a-zA-Z\s]/g, "");
                      setRegData({ ...regData, surname: value });
                      if (formErrors.surname)
                        setFormErrors({ ...formErrors, surname: null });
                    }}
                    className={`w-full border p-2 rounded-xl outline-none text-sm font-semibold transition-all ${
                      formErrors.surname ? "border-red-500 " : "border-gray-200"
                    }`}
                  />
                </div>

                <div className="col-span-2 space-y-1">
                  <label
                    className={`text-[10px] font-black uppercase ml-1 ${
                      formErrors.firstName ? "text-red-500" : "text-gray-400"
                    }`}
                  >
                    First Name<span className="text-red-500 ml-1">*</span>
                  </label>
                  <input
                    maxLength={20}
                    type="text"
                    placeholder="Firstname"
                    value={regData.firstName}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^a-zA-Z\s]/g, "");
                      setRegData({ ...regData, firstName: value });
                      if (formErrors.firstName)
                        setFormErrors({ ...formErrors, firstName: null });
                    }}
                    className={`w-full border p-2 rounded-xl outline-none text-sm font-semibold transition-all ${
                      formErrors.firstName
                        ? "border-red-500 "
                        : "border-gray-200"
                    }`}
                  />
                </div>

                <div className="col-span-1 space-y-1">
                  <label
                    className={`text-[10px] font-black uppercase ml-1 ${
                      formErrors.middleInitial
                        ? "text-red-500"
                        : "text-gray-400"
                    }`}
                  >
                    M.I.
                  </label>
                  <input
                    type="text"
                    placeholder="M"
                    maxLength="1"
                    value={regData.middleInitial}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^a-zA-Z]/g, "");
                      setRegData({
                        ...regData,
                        middleInitial: value.toUpperCase(),
                      });
                      if (formErrors.middleInitial)
                        setFormErrors({ ...formErrors, middleInitial: null });
                    }}
                    className={`w-full border p-2 rounded-xl outline-none text-sm font-semibold text-center transition-all ${
                      formErrors.middleInitial
                        ? "border-red-500 "
                        : "border-gray-200"
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    className={`text-[10px] font-black uppercase ml-1 ${
                      formErrors.employeeId ? "text-red-500" : "text-gray-400"
                    }`}
                  >
                    Employee ID<span className="text-red-500 ml-1">*</span>
                  </label>
                  <input
                    maxLength={20}
                    type="text"
                    placeholder="Employee ID"
                    value={regData.employeeId}
                    onChange={(e) => {
                      setRegData({ ...regData, employeeId: e.target.value });
                      if (formErrors.employeeId)
                        setFormErrors({ ...formErrors, employeeId: null });
                    }}
                    className={`w-full border p-2 rounded-xl outline-none text-sm font-mono font-bold transition-all ${
                      formErrors.employeeId
                        ? "border-red-500 "
                        : "border-gray-200"
                    }`}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
                    Date Hired<span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      readOnly
                      value={
                        regData.dateHired
                          ? formatDateToWord(regData.dateHired)
                          : "Select Date"
                      }
                      onClick={(e) => e.target.nextSibling.showPicker()}
                      className="w-full border border-gray-200 p-2 rounded-xl outline-none text-sm font-bold text-purple-900 bg-white cursor-pointer"
                    />
                    <input
                      type="date"
                      max={new Date().toISOString().split("T")[0]}
                      onChange={(e) =>
                        setRegData({ ...regData, dateHired: e.target.value })
                      }
                      className="absolute opacity-0 pointer-events-none top-0 left-0 w-full h-full"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    className={`text-[10px] font-black uppercase ml-1 ${
                      formErrors.department ? "text-red-500" : "text-gray-400"
                    }`}
                  >
                    Department<span className="text-red-500 ml-1">*</span>
                  </label>
                  <input
                    maxLength={20}
                    type="text"
                    placeholder="Department"
                    value={regData.department}
                    onChange={(e) => {
                      setRegData({ ...regData, department: e.target.value });
                      if (formErrors.department)
                        setFormErrors({ ...formErrors, department: null });
                    }}
                    className={`w-full border p-2 rounded-xl outline-none text-sm font-semibold transition-all ${
                      formErrors.department
                        ? "border-red-500 "
                        : "border-gray-200"
                    }`}
                  />
                </div>

                <div className="space-y-1">
                  <label
                    className={`text-[10px] font-black uppercase ml-1 ${
                      formErrors.position ? "text-red-500" : "text-gray-400"
                    }`}
                  >
                    Position<span className="text-red-500 ml-1">*</span>
                  </label>
                  <select
                    value={regData.position}
                    onChange={(e) => {
                      setRegData({ ...regData, position: e.target.value });
                      if (formErrors.position)
                        setFormErrors({ ...formErrors, position: null });
                    }}
                    className={`w-full border p-2 rounded-xl outline-none text-sm font-semibold bg-white cursor-pointer transition-all ${
                      formErrors.position
                        ? "border-red-500 text-red-900"
                        : "border-gray-200"
                    }`}
                  >
                    <option value="">Select Position</option>

                    <option value="Executive Director">
                      Executive Director
                    </option>

                    <option value="Team Supervisor (HPP)">
                      Team Supervisor (HPP)
                    </option>
                    <option value="Team Supervisor (TECH)">
                      Team Supervisor (TECH)
                    </option>
                    <option value="Team Supervisor (DEV)">
                      Team Supervisor (DEV)
                    </option>
                    <option value="Team Supervisor (OPS)">
                      Team Supervisor (OPS)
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

                    <option value="Quality and Business Analyst Partner">
                      Quality and Business Analyst Partner
                    </option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label
                  className={`text-[10px] font-black uppercase ml-1 ${
                    formErrors.email ? "text-red-500" : "text-gray-400"
                  }`}
                >
                  Email<span className="text-red-500 ml-1">*</span>
                </label>

                <input
                  maxLength={50}
                  type="email"
                  placeholder="Email"
                  value={regData.email}
                  onChange={(e) => {
                    setRegData({ ...regData, email: e.target.value });

                    if (formErrors.email) {
                      setFormErrors({ ...formErrors, email: null });
                    }
                  }}
                  className={`w-full border p-2 rounded-xl outline-none text-sm font-mono font-bold transition-all ${
                    formErrors.email
                      ? "border-red-500  focus:border-red-600"
                      : "border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  }`}
                />
              </div>

              <div className="space-y-1">
                <label
                  className={`text-[10px] font-black uppercase ml-1 ${
                    formErrors.username ? "text-red-500" : "text-gray-400"
                  }`}
                >
                  Username<span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  maxLength={20}
                  type="text"
                  placeholder="Username"
                  value={regData.username}
                  onChange={(e) => {
                    setRegData({ ...regData, username: e.target.value });
                    if (formErrors.username)
                      setFormErrors({ ...formErrors, username: null });
                  }}
                  className={`w-full border p-2 rounded-xl outline-none text-sm font-mono font-bold transition-all ${
                    formErrors.username ? "border-red-500 " : "border-gray-200"
                  }`}
                />
              </div>

              <div className="space-y-1">
                <label
                  className={`text-[10px] font-black uppercase ml-1 ${
                    formErrors.role ? "text-red-500" : "text-gray-400"
                  }`}
                >
                  System Role<span className="text-red-500 ml-1">*</span>
                </label>
                <select
                  value={regData.role}
                  onChange={(e) => {
                    setRegData({ ...regData, role: e.target.value });
                    if (formErrors.role)
                      setFormErrors({ ...formErrors, role: null });
                  }}
                  className={`w-full border p-2 rounded-xl outline-none text-sm font-bold bg-white cursor-pointer transition-all ${
                    formErrors.role
                      ? "border-red-500 text-red-900"
                      : "border-gray-200 text-purple-700"
                  }`}
                >
                  <option value="">Select</option>
                  <option value="Employee">Employee</option>
                  <option value="Supervisor">Supervisor</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="mt-4 p-4 bg-purple-50 rounded-2xl border border-purple-100 flex items-center gap-3">
                <div className="bg-purple-600 p-2 rounded-lg text-white">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <p className="text-[9px] font-black text-purple-400 uppercase tracking-widest">
                    Auto Password
                  </p>
                  <p className="text-sm font-mono font-black text-purple-900 leading-none">
                    {generatedPassword}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  validation();
                }}
                disabled={loading}
                className={`w-full mt-4 py-3.5 text-white rounded-xl font-black text-xs tracking-[0.2em] active:scale-95 transition-transform ${
                  loading ? "bg-gray-400 cursor-not-allowed" : "bg-gray-900"
                }`}
              >
                {loading ? "CREATING..." : "REGISTER ACCOUNT"}
              </button>
            </div>
          </div>
        </div>
      )}

      {isConfirmSignOut && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-md animate-fadeIn"
            onClick={() => setIsConfirmSignout(false)}
          />

          <div className="relative bg-white w-full max-w-sm rounded-[2.5rem] p-10 shadow-2xl animate-modalSlideUp">
            <div className="text-center">
              <h2 className="text-2xl font-black text-gray-900">Sign Out?</h2>
              <p className="text-gray-500 mt-2 font-medium">
                Are you sure you want to end your current session?
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-4 bg-red-500 text-white font-black rounded-2xl shadow-lg shadow-red-100 hover:bg-red-600 transition-all active:scale-[0.98]"
              >
                Sign Out
              </button>
              <button
                type="button"
                onClick={() => setIsConfirmSignout(false)}
                className="w-full py-4 text-gray-400 font-bold hover:text-gray-600 transition-colors"
              >
                Keep me logged in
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
 ${
   toast.type === "success"
     ? "bg-emerald-500 shadow-emerald-200/50"
     : "bg-red-500 shadow-red-200/50"
 }`}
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

      {isEmailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm bg-slate-900/60 transition-all duration-300">
          <datalist id="employee-suggestions">
            {employeeEmails.map((email, index) => (
              <option key={index} value={email} />
            ))}
          </datalist>

          <datalist id="supervisor-suggestions">
            {supervisorEmails.map((email, index) => (
              <option key={index} value={email} />
            ))}
          </datalist>
          <div className="bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.2)] w-full max-w-md overflow-hidden transform transition-all">
            <div className="px-6 py-7 border-b border-purple-900/10 flex justify-between items-center bg-[#512D6D]">
              <div>
                <h3 className="text-xl font-black text-white tracking-tight leading-tight">
                  Evaluation
                </h3>
                <p className="text-[10px] text-purple-200 font-bold uppercase tracking-[0.15em]">
                  Selected Employee:{" "}
                  {selectedUser?.name || "Selected Personnel"}
                </p>
              </div>
              <button
                onClick={() => {
                  setIsEmailModalOpen(false);
                  setEvalData({
                    rankAndFile1: "",
                    rankAndFile2: "",
                    supervisor: "",
                    deadline: "",
                  });
                }}
                className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors"
              >
                <X size={20} strokeWidth={3} />
              </button>
            </div>

            <div className="p-7 space-y-6">
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-[#512D6D] uppercase tracking-widest ml-1">
                  Rank & File <span className="text-red-500">*</span>
                </label>
                <div className="relative group mb-3">
                  <Mail
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    size={16}
                  />
                  <input
                    type="email"
                    list="employee-suggestions"
                    placeholder="Employee email 1"
                    value={evalData.rankAndFile1}
                    onChange={(e) =>
                      setEvalData({ ...evalData, rankAndFile1: e.target.value })
                    }
                    className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm text-gray-800 font-bold focus:ring-4 focus:ring-purple-500/5 focus:border-[#512D6D] outline-none transition-all shadow-sm"
                  />
                </div>

                <div className="relative group">
                  <Mail
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    size={16}
                  />
                  <input
                    type="email"
                    list="employee-suggestions"
                    placeholder="Employee email 2"
                    value={evalData.rankAndFile2}
                    onChange={(e) =>
                      setEvalData({ ...evalData, rankAndFile2: e.target.value })
                    }
                    className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm text-gray-800 font-bold focus:ring-4 focus:ring-purple-500/5 focus:border-[#512D6D] outline-none transition-all shadow-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-[#512D6D] uppercase tracking-widest ml-1">
                  Supervisory <span className="text-red-500">*</span>
                </label>
                <div className="relative group">
                  <Mail
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    size={16}
                  />
                  <input
                    type="email"
                    list="supervisor-suggestions"
                    placeholder="Supervisor email"
                    value={evalData.supervisor}
                    onChange={(e) =>
                      setEvalData({ ...evalData, supervisor: e.target.value })
                    }
                    className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm text-gray-800 font-bold focus:ring-4 focus:ring-purple-500/5 focus:border-[#512D6D] outline-none transition-all shadow-sm"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-[#512D6D] uppercase tracking-widest ml-1">
                  Deadline Date <span className="text-red-500">*</span>
                </label>
                <div className="relative group">
                  <Calendar
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#512D6D] transition-colors"
                    size={16}
                  />
                  <input
                    type="date"
                    value={evalData.deadline}
                    onChange={(e) =>
                      setEvalData({ ...evalData, deadline: e.target.value })
                    }
                    className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm text-gray-800 font-bold focus:ring-4 focus:ring-purple-500/5 focus:border-[#512D6D] outline-none transition-all shadow-sm"
                  />
                </div>
              </div>
            </div>

            <div className="px-7 py-6 bg-gray-50/50 border-t border-gray-100 flex gap-4">
              <button
                onClick={() => {
                  setIsEmailModalOpen(false);
                  setEvalData({
                    rankAndFile1: "",
                    rankAndFile2: "",
                    supervisor: "",
                    deadline: "",
                  });
                }}
                className="flex-1 px-4 py-3 text-gray-500 font-black text-xs uppercase tracking-widest hover:bg-gray-200 rounded-2xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSendEmail}
                disabled={isSendingEmail}
                className={`flex-1 px-4 py-3 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 
    ${
      isSendingEmail
        ? "bg-gray-400 cursor-not-allowed text-white"
        : "bg-[#282C35] text-white hover:bg-black"
    }`}
              >
                {isSendingEmail ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send Email"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {isRegisterConfirmOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in duration-200 text-center">
            <div className="p-8">
              <div className="bg-emerald-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
                <UserPlus size={32} />
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-2">
                Confirm Registration?
              </h3>
              <p className="text-sm text-gray-500 mb-6 font-medium">
                Are you sure you want to register to the system?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    confirmSubmit();
                    setIsRegisterConfirmOpen(false);
                  }}
                  disabled={loading}
                  className={`w-full mt-4 py-3.5 text-white rounded-xl font-black text-xs tracking-[0.2em] active:scale-95 transition-transform ${
                    loading ? "bg-gray-400 cursor-not-allowed" : "bg-gray-900"
                  }`}
                >
                  {loading ? "Creating..." : "Register"}
                </button>
                <button
                  onClick={() => setIsRegisterConfirmOpen(false)}
                  className="w-full mt-4 py-3.5 text-black bg-gray-100 rounded-xl font-black text-xs tracking-[0.2em] active:scale-95 transition-transform"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isRequestsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-purple-50/50">
              <div>
                <h3 className="text-xl font-bold text-gray-800">
                  Evaluation Requests
                </h3>
                <p className="text-xs text-gray-500">
                  History for {selectedUser?.name}
                </p>
              </div>
              <button
                onClick={() => setIsRequestsModalOpen(false)}
                className="p-2 hover:bg-white rounded-full transition-colors"
              >
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {/* Filter the requests collection from your state/DB */}
              {evaluationRequests
                .filter((req) => req.employeeId === selectedUser?.employeeId)
                .map((req, index) => (
                  <div
                    key={index}
                    className="mb-4 p-4 rounded-2xl border border-gray-100 bg-gray-50/50"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[10px] font-black uppercase text-purple-600 bg-purple-100 px-2 py-1 rounded-md">
                        Sent on{" "}
                        {new Date(
                          req.createdAt?.seconds * 1000,
                        ).toLocaleDateString()}
                      </span>
                      <span className="text-[10px] font-black uppercase text-red-600">
                        Due: {req.deadline}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-medium text-gray-600 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Supervisor:{" "}
                        <span className="font-bold text-gray-800">
                          {req.evaluators.supervisor}
                        </span>
                      </p>
                      <p className="text-xs font-medium text-gray-600 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        Rank & File 1:{" "}
                        <span className="font-bold text-gray-800">
                          {req.evaluators.rankAndFile1}
                        </span>
                      </p>
                      <p className="text-xs font-medium text-gray-600 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        Rank & File 2:{" "}
                        <span className="font-bold text-gray-800">
                          {req.evaluators.rankAndFile2}
                        </span>
                      </p>
                    </div>
                  </div>
                ))}

              {evaluationRequests.filter(
                (req) => req.employeeId === selectedUser?.employeeId,
              ).length === 0 && (
                <div className="text-center py-10">
                  <p className="text-gray-400 text-sm">
                    No evaluation requests found for this user.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {isArchiveAllModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] w-full max-w-sm p-8 text-center shadow-2xl animate-in zoom-in-95">
            <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Archive size={32} />
            </div>
            <h3 className="text-xl font-black mb-2">Archive All Filtered?</h3>
            <p className="text-gray-500 text-sm mb-6">
              You are about to move{" "}
              <span className="font-bold text-gray-900">
                {filteredData.length}
              </span>{" "}
              records to the archive repository. This will remove them from the
              active table.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setIsArchiveAllModalOpen(false)}
                className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleArchiveAllFiltered();
                  setIsArchiveAllModalOpen(false);
                }}
                className="flex-1 py-3 bg-amber-600 text-white rounded-xl font-bold shadow-lg shadow-amber-200"
              >
                Confirm Archive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
