import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import wah from "../../Icons/WAHICON.png";
import {
  Search,
  X,
  User,
  UserPlus,
  LogOut,
  ChevronDown,
  Edit2,
  Trash2,
  Filter,
  Key,
  AlertTriangle,
  Save,
  ShieldCheck,
  Archive,
} from "lucide-react";
import { db } from "../../lib/firebase";
import {
  collection,
  query,
  onSnapshot,
  doc,
  deleteDoc,
  updateDoc,
  where,
  getDocs,
  orderBy,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { hashPassword } from "../Helper/authHelper";

const PURPLE = "#4B1B78";

const AccountManagement = () => {
  const navigate = useNavigate();
  const [isConfirmSignOut, setIsConfirmSignout] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isRegisterConfirmOpen, setIsRegisterConfirmOpen] = useState(false);
  const [isCreateAccountOpen, setIsCreateAccountOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [formErrors, setFormErrors] = useState({});
  const [userToDelete, setUserToDelete] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const profileRef = useRef(null);
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);

  const [currentTime, setCurrentTime] = useState(new Date());

  const formattedDate = useMemo(() => {
    return currentTime.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "2-digit",
      year: "numeric",
    });
  }, [currentTime]);

  const formattedTime = useMemo(() => {
    return currentTime.toLocaleString("en-US");
  }, [currentTime]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [toasts, setToasts] = useState([]);
  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 3000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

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
        dateHired: regData.dateHired,
        createdAt: serverTimestamp(),
        email: regData.email,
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

  const validations = async () => {
    if (!editingUser.department) {
      addToast("Please fill up department fields.", "error");
      return;
    }
    setIsSaveModalOpen(true);
  };

  const handleUpdate = async () => {
    try {
      if (!editingUser.department) {
        addToast("Please fill up department fields.", "error");
        return;
      }

      setLoading(true);
      const userRef = doc(db, "employees", editingUser.id);
      const updatedData = {
        name: editingUser.name,
        employeeId: editingUser.employeeId,
        department: editingUser.department,
        position: editingUser.position,
        role: editingUser.role,
        username: editingUser.username,
        email: editingUser.email,
      };
      if (isChangingPassword && editingUser.password.trim() !== "") {
        if (editingUser.password.length < 6) {
          addToast("Password must be at least 6 characters.", "error");
          setLoading(false);
          return;
        }
        const securedPassword = await hashPassword(editingUser.password);
        updatedData.password = securedPassword;
      }

      await updateDoc(userRef, updatedData);

      addToast("Account updated successfully!", "success");

      setIsEditModalOpen(false);
      setIsSaveModalOpen(false);
      setIsChangingPassword(false);
      setShowPassword(false);
      setEditingUser(null);
    } catch (error) {
      console.error("Update Error:", error);
      addToast("Failed to update account.", "error");
    } finally {
      setLoading(false);
    }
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

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "employees"),
      (snapshot) => {
        const userList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setUsers(userList);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching users:", error);
        addToast("Failed to load users", "error");
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .substring(0, 2);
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
  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target))
        setIsProfileOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const confirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await deleteDoc(doc(db, "employees", userToDelete.id));
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
      addToast("Account permanently deleted");
    } catch (error) {
      addToast("Error deleting account", "error");
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userName");
    navigate("/");
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const fullName = (u.name || "").toLowerCase();

      const empId = (u.employeeId || "").toLowerCase();

      const search = searchQuery.toLowerCase();

      const matchesRole = roleFilter === "All" || u.role === roleFilter;

      const matchesSearch = fullName.includes(search) || empId.includes(search);

      return matchesRole && matchesSearch;
    });
  }, [users, searchQuery, roleFilter]);

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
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

      <main className="max-w-7xl mx-auto p-6">
        <h1 className="text-3xl font-black mb-8">User Management</h1>

        <div className="flex flex-wrap gap-4 mb-6">
          <div className="relative flex-1 min-w-[300px]">
            <Search
              className="absolute left-4 top-6 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search by name or employee ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-purple-200 outline-none font-medium transition-all shadow-sm"
            />
          </div>

          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl">
            <Filter size={16} className="text-gray-400" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-transparent outline-none text-[13px] font-black uppercase tracking-widest text-gray-600 cursor-pointer"
            >
              <option value="All">All Roles</option>
              <option value="Admin">Admin</option>
              <option value="Supervisor">Supervisor</option>
              <option value="Employee">Employee</option>
            </select>
          </div>
          <div className="flex items-center px-4 py-2 rounded-2xl">
            <button
              onClick={() => {
                setIsCreateAccountOpen(true);
                setIsProfileOpen(false);
              }}
              className="bg-white w-full flex items-center gap-3 px-4 py-3 border rounded-2xl text-sm text-gray-700 hover:bg-purple-50 transition-colors"
            >
              <UserPlus size={16} className="text-purple-600" />
              <span className="font-semibold">Create Account</span>
            </button>
          </div>
        </div>
        {/* TABLE */}
        <div className="bg-white rounded-[2rem] border border-gray-300 overflow-hidden shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  Personnel
                </th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  Employee ID
                </th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  Department
                </th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  Role
                </th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-8 py-10 text-center text-gray-400 font-medium"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                      Fetching personnel records...
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-8 py-10 text-center text-gray-400 font-medium"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-8 py-5 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-black text-xs border border-purple-200 uppercase">
                        {getInitials(user.name)}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{user.name}</p>
                        <p className="text-[10px] uppercase font-black text-purple-600">
                          {user.position}
                        </p>
                      </div>
                    </td>
                    <td className="px-8 py-5 font-mono text-sm font-bold text-gray-500">
                      {user.employeeId}
                    </td>
                    <td className="px-8 py-5 font-mono text-sm font-bold text-gray-500">
                      {user.department}
                    </td>
                    <td className="px-8 py-5 font-mono text-sm font-bold text-gray-500">
                      {user.role}
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button
                        onClick={() => {
                          setEditingUser(user);
                          setIsEditModalOpen(true);
                        }}
                        className="p-2 text-gray-400 hover:text-purple-600 transition-colors"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => {
                          setUserToDelete(user);
                          setIsDeleteModalOpen(true);
                        }}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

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

      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in duration-200">
            <div className="p-8 text-center">
              <div className="bg-red-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
                <AlertTriangle size={32} />
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-2">
                Delete Account?
              </h3>
              <p className="text-sm text-gray-500 mb-6 font-medium">
                Are you sure you want to delete{" "}
                <span className="font-bold text-gray-900">
                  {userToDelete?.firstName}
                </span>
                ? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="flex-1 py-3 bg-gray-100 rounded-xl font-black text-[10px] uppercase tracking-widest text-gray-600 hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 py-3 bg-red-600 rounded-xl font-black text-[10px] uppercase tracking-widest text-white hover:bg-red-700 shadow-lg shadow-red-200 transition-all"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {isSaveModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in duration-200">
            <div className="p-8 text-center">
              <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-600">
                <Save size={32} />
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-2">
                Save Changes?
              </h3>
              <p className="text-sm text-gray-500 mb-6 font-medium">
                Are you sure you want to save?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setIsSaveModalOpen(false)}
                  className="flex-1 py-3 bg-gray-100 rounded-xl font-black text-[10px] uppercase tracking-widest text-gray-600 hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdate}
                  className="flex-1 py-3 bg-black rounded-xl font-black text-[10px] uppercase tracking-widest text-white hover:bg-blue-700 shadow-lg shadow-black-200 transition-all"
                >
                  Save
                </button>
              </div>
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

      {isEditModalOpen && editingUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl">
            <div
              style={{ backgroundColor: PURPLE }}
              className="p-6 text-white flex justify-between items-center"
            >
              <h3 className="font-black text-lg">Update Account</h3>
              <button onClick={() => setIsEditModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="p-8 space-y-5 overflow-y-auto max-h-[80vh]">
              <div className="col-span-2 space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
                  name
                </label>
                <input
                  placeholder="Fullname"
                  type="text"
                  value={editingUser.name}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      surname: e.target.value,
                    })
                  }
                  disabled
                  className="w-full bg-gray-50 border-2 border-gray-100 p-2.5 rounded-xl font-mono font-bold cursor-not-allowed"
                />
              </div>

              <div className="col-span-2 space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
                  Email
                </label>
                <input
                  placeholder="Email"
                  type="email"
                  value={editingUser.email || ""}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      email: e.target.value,
                    })
                  }
                  className="w-full bg-white border-2 border-black-100 p-2.5 rounded-xl font-mono font-bold focus:border-black-500 focus:bg-white outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 ">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
                    Employee ID
                  </label>
                  <input
                    type="text"
                    value={editingUser.employeeId}
                    disabled
                    className="w-full bg-gray-50 border-2 border-gray-100 p-2.5 rounded-xl font-mono font-bold cursor-not-allowed"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
                    Date Hired
                  </label>
                  <input
                    type="text"
                    value={editingUser.dateHired}
                    disabled
                    className="w-full bg-gray-50 border-2 border-gray-100 p-2.5 rounded-xl font-bold cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
                    Department
                  </label>
                  <input
                    maxLength={20}
                    type="text"
                    placeholder="Department"
                    value={editingUser.department}
                    onChange={(e) =>
                      setEditingUser({
                        ...editingUser,
                        department: e.target.value,
                      })
                    }
                    className="w-full bg-gray-50 border-2 border-gray-100 p-2.5 rounded-xl font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
                    Position
                  </label>
                  <select
                    value={editingUser.position}
                    onChange={(e) =>
                      setEditingUser({
                        ...editingUser,
                        position: e.target.value,
                      })
                    }
                    className="w-full border-2 border-gray-100 p-2.5 rounded-xl bg-white font-bold"
                  >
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
                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
                  System Role
                </label>
                <select
                  value={editingUser.role}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, role: e.target.value })
                  }
                  className="w-full border-2 border-gray-100 p-2.5 rounded-xl bg-white font-bold"
                >
                  <option value="Employee">Employee</option>
                  <option value="Supervisor">Supervisor</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="pt-2">
                {!isChangingPassword ? (
                  <button
                    onClick={() => {
                      setIsChangingPassword(true);
                      setEditingUser({ ...editingUser, password: "" });
                    }}
                    className="flex items-center gap-2 text-purple-700 font-black text-[10px] uppercase tracking-widest hover:bg-purple-50 p-2 rounded-lg transition-colors"
                  >
                    <Key size={14} /> Reset User Password
                  </button>
                ) : (
                  <div className="space-y-1 animate-in slide-in-from-top-2 duration-300">
                    <div className="flex justify-between items-center ml-1">
                      <label className="text-[10px] font-black text-purple-600 uppercase">
                        New Password
                      </label>
                      <button
                        onClick={() => {
                          setIsChangingPassword(false);
                          setShowPassword(false);
                        }}
                        className="text-[10px] font-black text-gray-400 hover:text-gray-600"
                      >
                        CANCEL
                      </button>
                    </div>

                    <div className="relative">
                      <input
                        value={editingUser.password}
                        type={showPassword ? "text" : "password"}
                        placeholder="Type new password"
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            password: e.target.value,
                          })
                        }
                        className="w-full border-2 border-purple-200 p-2.5 pr-12 rounded-xl outline-none font-bold focus:ring-2 focus:ring-purple-100"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-400 hover:text-purple-600 transition-colors"
                      >
                        {showPassword ? (
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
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
                              strokeWidth="2"
                              d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"
                            />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  validations();
                }}
                className="w-full py-4 mt-2 bg-gray-900 text-white rounded-2xl font-black tracking-widest text-xs hover:bg-black transition-all"
              >
                SAVE CHANGES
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
};

export default AccountManagement;
