import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useSession, isStaff } from "./session.jsx";
import { PublicLayout } from "./components/Chrome.jsx";
import Home from "./pages/Home.jsx";
import { BrokersPage, CalendarPage, CopyTradingPage, CoursePage, CoursesPage, ExchangePage, SignalsPage } from "./pages/Public.jsx";
import { LoginPage, RegisterPage, VerifyPage } from "./pages/Auth.jsx";
import { PortalCopy, PortalCourse, PortalCourses, PortalExchange, PortalHome, PortalLayout, PortalPayments, PortalSettings, PortalSignals } from "./pages/Portal.jsx";
import { AdminClients, AdminCopy, AdminCourse, AdminCourses, AdminExchange, AdminHome, AdminLayout, AdminProofs, AdminSettings, AdminSignals, AdminSms, AdminStaff } from "./pages/Admin.jsx";

function RequireAuth({ admin, children }) {
  const { user } = useSession();
  const location = useLocation();
  if (!user) return <Navigate to={"/login?next=" + encodeURIComponent(location.pathname + location.search)} replace />;
  if (admin && !isStaff(user)) return <Navigate to="/portal" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:id" element={<CoursePage />} />
        <Route path="/signals" element={<SignalsPage />} />
        <Route path="/brokers" element={<BrokersPage />} />
        <Route path="/copy-trading" element={<CopyTradingPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/exchange" element={<ExchangePage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify" element={<VerifyPage />} />
      <Route path="/verify.html" element={<VerifyPage />} />
      <Route path="/portal" element={<RequireAuth><PortalLayout /></RequireAuth>}>
        <Route index element={<PortalHome />} />
        <Route path="courses" element={<PortalCourses />} />
        <Route path="courses/:id" element={<PortalCourse />} />
        <Route path="signals" element={<PortalSignals />} />
        <Route path="payments" element={<PortalPayments />} />
        <Route path="exchange" element={<PortalExchange />} />
        <Route path="copy" element={<PortalCopy />} />
        <Route path="settings" element={<PortalSettings />} />
      </Route>
      <Route path="/admin" element={<RequireAuth admin><AdminLayout /></RequireAuth>}>
        <Route index element={<AdminHome />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="courses/new" element={<AdminCourse />} />
        <Route path="courses/:id" element={<AdminCourse />} />
        <Route path="proofs" element={<AdminProofs />} />
        <Route path="signals" element={<AdminSignals />} />
        <Route path="sms" element={<AdminSms />} />
        <Route path="exchange" element={<AdminExchange />} />
        <Route path="users" element={<AdminClients />} />
        <Route path="copy" element={<AdminCopy />} />
        <Route path="staff" element={<AdminStaff />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
