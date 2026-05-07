import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Checkin from "./pages/Checkin";
import PresensiSelect from "./pages/PresensiSelect";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <div className="App min-h-screen flex flex-col bg-sky-50 text-gray-800">
      <BrowserRouter>
        <header className="w-full bg-slate-800 text-white">
          <div className="w-full flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <img
                src="/logo-tmi.png"
                alt="PT logo"
                className="w-12 h-12 object-contain"
              />
              <div>
                <div className="text-xl font-semibold">Nama Perusahaan</div>
                <div className="text-sm text-slate-300">Sistem Presensi</div>
              </div>
            </div>
            {/* nav left intentionally removed for design */}
          </div>
          <div className="w-full h-3 bg-sky-50" />
        </header>

        <main className="flex-1">
          <div className="mt-6">
            <Routes>
              <Route path="/" element={<PresensiSelect />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/checkin" element={<Checkin />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
          </div>
        </main>

        <footer className="bg-slate-900 text-slate-100 py-4">
          <div className="w-full px-6 text-center text-sm">
            © 2026 Nama Perusahaan. All Rights Reserved.
          </div>
        </footer>
      </BrowserRouter>
    </div>
  );
}

export default App;
