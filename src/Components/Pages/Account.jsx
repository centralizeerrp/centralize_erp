import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useLocation, Link } from "react-router-dom";
import { hashPassword, comparePassword } from "../Helper/authHelper";
import { db } from "../../lib/firebase";
import {
  collection,
  doc,
  getDoc,
  updateDoc,
  query,
  where,
  getDocs,
} from "firebase/firestore";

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

const PasswordInput = ({
  label,
  placeholder,
  isVisible,
  toggleVisibility,
  value,
  onChange,
  error, // Add the error prop here
}) => (
  <div className="space-y-1">
    <div className="flex justify-between items-center ml-1">
      <label
        className={`text-xs font-bold uppercase tracking-wider ${error ? "text-red-500" : "text-gray-500"}`}
      >
        {label}
      </label>
    </div>
    <div className="relative">
      <input
        type={isVisible ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-6 py-4 rounded-2xl bg-gray-50 outline-none transition-all pr-14 text-gray-800 border-2 
          ${
            error
              ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-100"
              : "border-transparent focus:ring-2 focus:ring-[#4B1B78]"
          }`}
      />
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          toggleVisibility();
        }}
        className={`absolute right-5 top-1/2 -translate-y-1/2 transition-colors ${
          error ? "text-red-400" : "text-gray-400 hover:text-[#4B1B78]"
        }`}
      >
        {isVisible ? (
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
);

const Account = () => {
  const navigate = useNavigate();

  const handleSignOut = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userName");
    navigate("/");
  };

  const [isUpdating, setIsUpdating] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmSignOut, setIsConfirmSignout] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  const today = useMemo(() => formatLongDate(new Date()), []);

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 3000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };
  const getInitials = (name) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const [errors, setErrors] = useState({});
  const handleUpdatePassword = async () => {
    const newErrors = {};

    if (!currentPwd) newErrors.current = "Current password is required";
    if (!newPwd) newErrors.new = "New password is required";
    if (!confirmPwd) newErrors.confirm = "Please confirm your new password";
    if (currentPwd === newPwd) {
      newErrors.confirm =
        "The current password cannot be the same please enter different password";
    }

    if (newPwd && newPwd.length < 6) {
      newErrors.new = "Password must be at least 6 characters long";
    }

    if (newPwd !== confirmPwd) {
      newErrors.confirm = "Confirmation does not match the new password";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      addToast(Object.values(newErrors)[0], "error");
      return;
    }

    setErrors({});
    setIsUpdating(true);

    try {
      const username = localStorage.getItem("usernames");
      const usersRef = collection(db, "employees");
      const q = query(usersRef, where("username", "==", username));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        addToast("User record not found.", "error");
        setIsUpdating(false);
        return;
      }

      const userDoc = querySnapshot.docs[0];
      const userRef = doc(db, "employees", userDoc.id);
      const userData = userDoc.data();

      const isCurrentCorrect = await comparePassword(
        currentPwd,
        userData.password,
      );

      if (!isCurrentCorrect) {
        addToast("The current password you entered is incorrect.", "error");
        setErrors({ current: "Incorrect password" });
        setIsUpdating(false);
        return;
      }

      const hashedNewPassword = await hashPassword(newPwd);

      await updateDoc(userRef, {
        password: hashedNewPassword, // Save the NEW HASH
        passwordUpdatedAt: new Date().toISOString(),
      });

      addToast("Password updated successfully!", "success");

      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");
      setIsModalOpen(false);
    } catch (error) {
      console.error("Update Password Error:", error);
      addToast("Failed to update password. Try again later.", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div
      className="min-h-screen font-sans relative"
      style={{ backgroundColor: BG }}
    >
      <div className="max-w-4xl mx-auto p-6 md:p-10">
        <div className="bg-white rounded-[2.5rem] md:rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-gray-100 overflow-hidden">
          <div className="px-8 md:px-12 py-10 flex flex-col md:flex-row items-center gap-8 bg-gray-50/30">
            <div className="w-28 h-28 bg-gradient-to-tr from-[#0099FF] to-[#4B1B78] rounded-[2.2rem] flex items-center justify-center text-white text-3xl font-black shadow-xl">
              {getInitials(localStorage.getItem("userName"))}
            </div>
            <div className="text-center md:text-left">
              <h2 className="text-2xl font-black text-gray-900">
                {localStorage.getItem("userName")}
              </h2>
              <p className="text-[#0099FF] font-bold tracking-wide text-sm uppercase">
                {localStorage.getItem("userDept")} |{" "}
                {localStorage.getItem("userPos")}
              </p>
            </div>
          </div>

          <div className="px-8 md:px-12 pb-12 space-y-12">
            <section>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6">
                Employment Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">
                    Employee ID
                  </label>
                  <input
                    type="text"
                    value={localStorage.getItem("userEmpId")}
                    readOnly
                    className="w-full px-5 py-4 rounded-2xl bg-gray-100 border border-gray-200 outline-none font-medium text-gray-500 cursor-not-allowed"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">
                    Username
                  </label>
                  <input
                    type="text"
                    value={localStorage.getItem("usernames")}
                    readOnly
                    className="w-full px-5 py-4 rounded-2xl bg-gray-100 border border-gray-200 outline-none font-medium text-gray-500 cursor-not-allowed"
                  />
                </div>
              </div>
            </section>

            <section>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">
                    Date Hired
                  </label>
                  <input
                    type="text"
                    value={localStorage.getItem("dateHired")}
                    readOnly
                    className="w-full px-5 py-4 rounded-2xl bg-gray-100 border border-gray-200 outline-none font-medium text-gray-500 cursor-not-allowed"
                  />
                </div>
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center gap-4 ml-2">
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] whitespace-nowrap">
                  Security & Account
                </h3>
                <div className="h-[1px] w-full bg-gray-100"></div>
              </div>

              <div className="bg-white/40 backdrop-blur-xl border border-white rounded-[2.5rem] p-4 shadow-[0_8px_30px_rgb(0,0,0,0.02)] transition-all hover:shadow-[0_20px_50px_rgba(0,0,0,0.04)]">
                <div className="flex flex-col md:flex-row gap-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="flex-[2] group relative overflow-hidden px-8 py-5 bg-[#4B1B78] text-white rounded-[1.8rem] transition-all duration-500 hover:shadow-[0_20px_40px_-12px_rgba(75,27,120,0.4)] active:scale-[0.98]"
                  >
                    <div className="relative z-10 flex items-center justify-center gap-3">
                      <svg
                        className="w-5 h-5 text-purple-200 group-hover:rotate-12 transition-transform duration-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                        />
                      </svg>
                      <span className="font-black tracking-tight text-sm uppercase">
                        Update Password
                      </span>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-[#4B1B78] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </button>

                  <button
                    onClick={() => setIsConfirmSignout(true)}
                    type="button"
                    className="flex-1 px-8 py-5 bg-red-50 text-red-500 border-gray-100 font-bold rounded-[1.8rem] transition-all duration-300 hover:bg-red-50 hover:text-red-500 hover:border-red-100 active:scale-[0.98] group"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <svg
                        className="w-5 h-5 group-hover:-translate-x-1 transition-transform"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                        />
                      </svg>
                      <span className="text-sm uppercase tracking-wider">
                        Sign Out
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-md animate-fadeIn"
            onClick={() => setIsModalOpen(false)}
          />
          <div className="relative bg-white w-full max-w-md rounded-[3rem] p-10 shadow-2xl animate-modalSlideUp">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-black text-gray-900">
                Change Password
              </h2>
            </div>

            <div className="space-y-4">
              <PasswordInput
                label="Current Password"
                placeholder="Enter current password"
                value={currentPwd}
                onChange={(val) => {
                  setCurrentPwd(val);
                  setErrors((prev) => ({ ...prev, current: "" }));
                }}
                isVisible={showCurrentPassword}
                toggleVisibility={() =>
                  setShowCurrentPassword(!showCurrentPassword)
                }
                error={errors.current}
              />
              <PasswordInput
                label="New Password"
                placeholder="Enter new password"
                value={newPwd}
                onChange={(val) => {
                  setNewPwd(val);
                  setErrors((prev) => ({ ...prev, new: "" }));
                }}
                isVisible={showNewPassword}
                toggleVisibility={() => setShowNewPassword(!showNewPassword)}
                error={errors.new}
              />
              <PasswordInput
                label="Confirm Password"
                placeholder="Confirm password"
                value={confirmPwd}
                onChange={(val) => {
                  setConfirmPwd(val);
                  setErrors((prev) => ({ ...prev, confirm: "" }));
                }}
                isVisible={showConfirmPassword}
                toggleVisibility={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                error={errors.confirm}
              />
            </div>

            <div className="mt-8 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleUpdatePassword}
                disabled={isUpdating}
                className={`w-full py-5 text-white font-black rounded-2xl shadow-lg transition-all active:scale-[0.98] ${
                  isUpdating ? "bg-gray-400" : "bg-[#4B1B78] shadow-purple-200"
                }`}
              >
                {isUpdating ? "Processing..." : "Confirm Update"}
              </button>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-full py-3 text-gray-400 font-bold hover:text-gray-600 transition-colors"
              >
                Go Back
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
};

export default Account;
