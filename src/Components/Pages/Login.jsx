import WAHICON from "../../Icons/WAH ICON ORIGINAL.png";
import WAHROBOT from "../../Icons/JUWAHNCOMBINETRANSPARENTCOPY.png";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../../lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { comparePassword } from "../Helper/authHelper";
const Login = () => {
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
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
        setLoading(false); // Important: stop loading
        return;
      }

      const userData = querySnapshot.docs[0].data();

      // 2. USE BCRYPT COMPARISON
      // Instead of: if (userData.password !== password)
      const isPasswordCorrect = await comparePassword(
        password,
        userData.password,
      );

      if (!isPasswordCorrect) {
        setErrors({ password: "The password you entered is incorrect." });
        setLoading(false);
        return;
      }

      // 3. CHECK IF ACCOUNT IS ACTIVE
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
                type="username"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => handleInputChange("username", e.target.value)}
                className={`w-full p-4 rounded-2xl border transition-all outline-none 
                                ${errors.username ? "border-red-400 bg-red-50" : "border-gray-100 bg-gray-50/50 focus:border-[#4B1B78]"}`}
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
              <input
                type="password"
                placeholder="Enter your password"
                autoComplete="one-time-code"
                value={password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                className={`w-full p-4 rounded-2xl border transition-all outline-none 
                                ${errors.password ? "border-red-400 bg-red-50" : "border-gray-100 bg-gray-50/50 focus:border-[#4B1B78]"}`}
              />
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
