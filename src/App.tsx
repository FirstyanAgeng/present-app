import "./App.css";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { ConfigProvider, theme } from "antd";
import Dashboard from "./pages/Dashboard";
import Checkin from "./pages/Checkin";
import PresensiSelect from "./pages/PresensiSelect";
import AdminDashboard from "./pages/AdminDashboard";
import RequestCenter from "./pages/RequestCenter";
import Login from "./pages/Login";
import {
  canAccessDashboard,
  canAccessSuperAdmin,
  clearAuth,
  getHomePathForRole,
  getStoredAuth,
} from "./lib/auth";

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const auth = getStoredAuth();
  const isLoginRoute = location.pathname === "/login";
  const homePath = getHomePathForRole(auth?.role);

  const handleLogout = () => {
    clearAuth();
    navigate("/login", { replace: true });
  };

  if (isLoginRoute) {
    return (
      <Routes>
        <Route
          path="/login"
          element={auth ? <Navigate to={homePath} replace /> : <Login />}
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="App min-h-screen flex flex-col bg-sky-50 text-gray-800">
      <header className="w-full bg-[#093697] text-white">
        <div className="w-full flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <img
              src="/logo-tmi.png"
              alt="PT logo"
              className="w-12 h-12 object-contain"
            />
            <div>
              <div className="text-xl font-semibold">
                PT. Tanjung Mulia Informatika
              </div>
              <div className="text-sm text-blue-100">
                {auth?.branchName || "Cabang belum dipilih"} |{" "}
                {auth?.role || "user"}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-white/30 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 w-full flex min-h-0 flex-col">
        <div className="flex-1 w-full flex min-h-0 flex-col items-stretch">
          <Routes>
          <Route
            path="/"
            element={
              auth ? (
                auth.role === "user" ? (
                  <PresensiSelect />
                ) : (
                  <Navigate to={homePath} replace />
                )
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/dashboard"
            element={
              auth && canAccessDashboard(auth.role) ? (
                <Dashboard />
              ) : auth ? (
                <Navigate to={homePath} replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/checkin"
            element={auth ? <Checkin /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/requests"
            element={
              auth && auth.role === "user" ? (
                <RequestCenter />
              ) : auth ? (
                <Navigate to={homePath} replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/admin"
            element={
              auth && canAccessSuperAdmin(auth.role) ? (
                <AdminDashboard />
              ) : auth ? (
                <Navigate to={homePath} replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/login"
            element={auth ? <Navigate to={homePath} replace /> : <Login />}
          />
          <Route
            path="*"
            element={
              auth ? (
                <Navigate to={homePath} replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          </Routes>
        </div>
      </main>

      <footer className="bg-[#093697] text-slate-100 py-4">
        <div className="w-full px-6 text-center text-sm">
          {"\u00A9"} 2026 PT. Tanjung Mulia Informatika. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.compactAlgorithm,
      }}
    >
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
