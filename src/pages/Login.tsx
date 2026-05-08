import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/http";
import { getHomePathForRole, saveAuth } from "../lib/auth";

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [branchName, setBranchName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!branchName.trim() || !username.trim() || !password.trim()) {
      setError("Nama cabang, username, dan password wajib diisi.");
      return;
    }

    setLoading(true);

    api
      .post("/api/auth/login", {
        branchName: branchName.trim(),
        username: username.trim(),
        password,
      })
      .then((res) => {
        const user = res.data?.user;
        const token = res.data?.token;
        if (!user || !token) {
          throw new Error("Respons login tidak valid.");
        }

        saveAuth({
          branchName: user.branchName,
          username: user.username,
          employeeId: user.employeeId || null,
          role: user.role,
          token,
        });

        navigate(getHomePathForRole(user.role), { replace: true });
      })
      .catch((err) => {
        setError(err?.response?.data?.error || err?.message || "Login gagal.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#dcebff_0%,#f7fbff_45%,#edf4ff_100%)] flex">
      <div className="hidden lg:flex lg:w-1/2 bg-[#093697] text-white p-12 flex-col justify-between items-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <img
            src="/logo-tmi.png"
            alt="Logo PT. Tanjung Mulia Informatika"
            className="w-16 h-16 object-contain"
          />
          <div>
            <div className="text-2xl font-semibold">
              PT. Tanjung Mulia Informatika
            </div>
            <div className="text-blue-100 mt-1">Sistem Presensi Karyawan</div>
          </div>
        </div>

        <div className="max-w-md text-justify">
          <h1 className="text-4xl font-bold leading-tight mb-4 text-left">
            Kerja lebih cepat, presensi lebih tertib.
          </h1>
          <p className="text-blue-100 text-lg leading-relaxed italic">
            Masuk ke sistem presensi yang energik, rapi, dan siap dipakai untuk
            operasional cabang, karyawan, serta monitoring superadmin.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-lg px-0 py-0 md:px-2 md:py-2">
          <div className="lg:hidden flex items-center gap-4 mb-8">
            <img
              src="/logo-tmi.png"
              alt="Logo PT. Tanjung Mulia Informatika"
              className="w-14 h-14 object-contain"
            />
            <div>
              <div className="text-xl font-semibold text-slate-900">
                PT. Tanjung Mulia Informatika
              </div>
              <div className="text-sm text-slate-500">
                Sistem Presensi Karyawan
              </div>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900">Login</h2>
            {/* <p className="text-slate-500 mt-2">
              Masukkan data cabang, akun, dan pilih role untuk melanjutkan.
            </p> */}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 text-left">
                Nama Cabang
              </label>
              <input
                type="text"
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                placeholder="Nama Cabang tempat Anda bekerja"
                className="w-full rounded-xl border border-slate-200 bg-white/85 px-4 py-3 outline-none transition focus:border-[#093697] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 text-left">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                className="w-full rounded-xl border border-slate-200 bg-white/85 px-4 py-3 outline-none transition focus:border-[#093697] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 text-left">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full rounded-xl border border-slate-200 bg-white/85 px-4 py-3 outline-none transition focus:border-[#093697] focus:bg-white"
              />
            </div>

            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#093697] px-4 py-3 font-semibold text-white shadow-lg shadow-blue-950/20 transition hover:bg-[#082d7d] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
