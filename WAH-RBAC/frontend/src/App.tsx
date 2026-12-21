import { Navigate, Route, Routes } from 'react-router-dom'
import { RequireAuth } from './auth/RequireAuth'
import { RequireRole } from './auth/RequireRole'
import { AppLayout } from './layout/AppLayout'
import { LoadingProvider } from './loading/LoadingProvider'
import { ApprovalsPage } from './pages/ApprovalsPage'
import { ChangePasswordPage } from './pages/ChangePasswordPage'
import { HomePage } from './pages/HomePage'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { ModuleAccessPage } from './pages/ModuleAccessPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { StartPage } from './pages/StartPage'
import './App.css'

function App() {
  return (
    <LoadingProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<Navigate to="/login" replace />} />

        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route path="/start" element={<StartPage />} />
            <Route path="/systems" element={<HomePage />} />
            <Route path="/change-password" element={<ChangePasswordPage />} />
            <Route path="/module-access" element={<ModuleAccessPage />} />
            <Route element={<RequireRole roles={['superadmin']} />}>
              <Route path="/approvals" element={<ApprovalsPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </LoadingProvider>
  )
}

export default App
