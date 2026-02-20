import WAHICON from "../../Icons/WAH ICON ORIGINAL.png";
import WAHROBOT from "../../Icons/JUWAHNCOMBINETRANSPARENTCOPY.png";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../../lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { comparePassword } from "../Helper/authHelper";
const Login = () => {
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleInputChange = (field, value) => {
    if (field === "username") setUsername(value);
    if (field === "password") setPassword(value);

    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const q = query(
        collection(db, "employees"),
        where("username", "==", username),
      );
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setErrors({ username: "This username is not registered." });
        setLoading(false);
        return;
      }

      const userData = querySnapshot.docs[0].data();

      const isPasswordCorrect = await comparePassword(
        password,
        userData.password,
      );

      if (!isPasswordCorrect) {
        setErrors({ password: "The password you entered is incorrect." });
        setLoading(false);
        return;
      }

      if (userData.isActive === false) {
        setErrors({ general: "This account has been deactivated." });
        setLoading(false);
        return;
      }

      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("userRole", userData.role);
      localStorage.setItem("usernames", userData.username);
      localStorage.setItem("userName", userData.name);
      localStorage.setItem("userDept", userData.department);
      localStorage.setItem("userPos", userData.position);
      localStorage.setItem("userEmpId", userData.employeeId);
      localStorage.setItem("dateHired", userData.dateHired);

      const userRole = userData.role.toLowerCase();

      if (userRole === "admin") {
        navigate("/admin-dashboard", { replace: true });
      } else {
        navigate("/home", { replace: true });
      }
    } catch (err) {
      console.error("Login error:", err);
      setErrors({ general: "Connection error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 font-sans overflow-hidden relative">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-200/40 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-200/40 blur-[120px]" />

      <div className="relative w-full max-w-[1000px] flex flex-col md:flex-row bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] border border-white overflow-hidden">
        <div className="hidden md:flex flex-1 bg-[#4B1B78] relative p-12 flex-col items-center overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20" />

          <div className="z-10 bg-white p-4 rounded-full shadow-2xl transition-transform hover:scale-105 duration-300 mt-1">
            <img src={WAHICON} alt="wah logo" className="w-[160px] block" />
          </div>

          <img
            src={WAHROBOT}
            alt="Robot"
            className="absolute bottom-[-90px] left-[260px] -translate-x-1/2 h-[420px] object-contain z-10 drop-shadow-2xl"
          />
        </div>

        <div className="flex-1 p-8 md:p-16 flex flex-col justify-center">
          <div className="mb-10 text-center md:text-left">
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">
              Welcome
            </h1>
            <p className="text-gray-500 mt-2 font-medium">
              Please enter your credentials to continue.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4"
            autoComplete="off"
          >
            <div className="space-y-1">
              <label className="text-xs font-black uppercase tracking-[0.15em] text-black opacity-70">
                Username
              </label>
              <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => handleInputChange("username", e.target.value)}
                className={`w-full p-4 rounded-2xl border transition-all outline-none 
                                ${
                                  errors.username
                                    ? "border-red-400 bg-red-50"
                                    : "border-gray-100 bg-gray-50/50 focus:border-[#4B1B78]"
                                }`}
              />
              {errors.username && (
                <span className="text-red-500 text-[11px] font-bold ml-1 uppercase tracking-wider italic">
                  {errors.username}
                </span>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-black uppercase tracking-[0.15em] text-black opacity-70">
                Password
              </label>
              {/* NEW: Relative container for the eye icon */}
              <div className="relative group">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="one-time-code"
                  value={password}
                  onChange={(e) =>
                    handleInputChange("password", e.target.value)
                  }
                  className={`w-full p-4 pr-12 rounded-2xl border transition-all outline-none 
                                  ${
                                    errors.password
                                      ? "border-red-400 bg-red-50"
                                      : "border-gray-100 bg-gray-50/50 focus:border-[#4B1B78]"
                                  }`}
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#4B1B78] transition-colors"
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
              {errors.password && (
                <span className="text-red-500 text-[11px] font-bold ml-1 uppercase tracking-wider italic">
                  {errors.password}
                </span>
              )}
            </div>

            {errors.general && (
              <div className="text-center p-2 bg-red-100 rounded-lg text-red-700 text-xs font-bold animate-pulse">
                {errors.general}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 mt-2 rounded-2xl bg-[#4B1B78] text-white font-bold active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Log in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
