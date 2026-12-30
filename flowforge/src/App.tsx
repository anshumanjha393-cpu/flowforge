import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./Layout";
import Dashboard from "./pages/Dashboard";
import Kanban from "./pages/Kanban";
import ProjectDetail from "./pages/ProjectDetail";
import TeamMembers from "./pages/TeamMembers";
import ActivityFeed from "./pages/ActivityFeed";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Workspaces from "./pages/Workspaces";
import WorkspaceDetail from "./pages/WorkspaceDetail";
import Sprints from "./pages/Sprints";
import SprintDetail from "./pages/SprintDetail";
import TimeTracking from "./pages/TimeTracking";
import Webhooks from "./pages/Webhooks";
import AuditLogs from "./pages/AuditLogs";
import BoardShareManage from "./pages/BoardShareManage";
import BoardSharePublic from "./pages/BoardSharePublic";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import Demo from "./pages/Demo";
import NotFound from "./pages/Notfound";
import CookieConsent from "./components/CookieConsent";

function HomeRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#e2e8f0] border-t-[#00288e]" />
          <p className="text-xs font-semibold text-[#757684] dark:text-[#a8aab8]">Loading FlowForge...</p>
        </div>
      </div>
    );
  }

  return user ? <Navigate to="/dashboard" replace /> : <Demo />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomeRoute />} />
          <Route path="/demo" element={<Demo />} />
          <Route path="/login" element={<Login onSwitchToRegister={() => window.location.href = "/register"} onSwitchToForgotPassword={() => window.location.href = "/forgot-password"} />} />
          <Route path="/register" element={<Register onSwitchToLogin={() => window.location.href = "/login"} />} />
          <Route path="/forgot-password" element={<ForgotPassword onBackToLogin={() => window.location.href = "/login"} />} />
          <Route path="/share/:token" element={<BoardSharePublic />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />

          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/board" element={<Kanban />} />
            <Route path="/projects" element={<ProjectDetail />} />
            <Route path="/team" element={<TeamMembers />} />
            <Route path="/activities" element={<ActivityFeed />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/workspaces" element={<Workspaces />} />
            <Route path="/workspaces/:id" element={<WorkspaceDetail />} />
            <Route path="/sprints" element={<Sprints />} />
            <Route path="/sprints/:id" element={<SprintDetail />} />
            <Route path="/time-tracking" element={<TimeTracking />} />
            <Route path="/webhooks" element={<Webhooks />} />
            <Route path="/audit-logs" element={<AuditLogs />} />
            <Route path="/board-shares/:projectId" element={<BoardShareManage />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
        <CookieConsent />
      </AuthProvider>
    </BrowserRouter>
  );
}
