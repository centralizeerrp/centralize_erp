import ProtectedRoute from "./Components/Helper/ProtectedRoute";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./Components/Pages/Header";
import EvaluationForm from "./Components/SupervisorPages/EvaluationForm";
import EvaluationPage from "./Components/SupervisorPages/EvaluationPage";
import EvaluationEmployee from "./Components/EmployeePages/EvaluationEmployee";
import EvaluationEmployeePages from "./Components/EmployeePages/EvaluationEmployeePages";
import LandingPage from "./Components/Pages/LandingPage";
import SelfAssessment from "./Components/Pages/SelfAssesment";
import ScrollToTop from "./Components/Helper/ScrollToTop";
import Account from "./Components/Pages/Account";
import AdminDashboard from "./Components/AdminPages/AdminDashboard";
import AccountManagement from "./Components/AdminPages/AccountManagement";
import FileManagement from "./Components/AdminPages/FileManagement";
import Login from "./Components/Pages/Login";
import PublicRoute from "./Components/Helper/PublicRoute";

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Header />
      <Routes>
        {/* Wrap the Login route to prevent logged-in users from seeing it */}
        <Route element={<PublicRoute />}>
          <Route path="/" element={<Login />} />
        </Route>

        {/* --- Protected Routes for Employees/Supervisors --- */}
        <Route
          element={<ProtectedRoute allowedRoles={["Supervisor", "Employee"]} />}
        >
          <Route path="/home" element={<LandingPage />} />
          <Route path="/account" element={<Account />} />
          <Route path="/self-evaluation" element={<SelfAssessment />} />
          <Route path="/supervisor-form" element={<EvaluationForm />} />
          <Route path="/supervisor-page" element={<EvaluationPage />} />
          <Route path="/evaluation" element={<EvaluationEmployee />} />
          <Route
            path="/evaluation-pages"
            element={<EvaluationEmployeePages />}
          />
        </Route>

        {/* --- Protected Routes for Admins --- */}
        <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/account-management" element={<AccountManagement />} />
          <Route path="/file-management" element={<FileManagement />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
