import React, { useState } from "react";
import FaceDetector from "../components/FaceDetector";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../lib/http";

const Checkin: React.FC = () => {
  const [descriptor, setDescriptor] = useState<number[] | null>(null);
  const [status, setStatus] = useState<string>("Siap");
  const [employee, setEmployee] = useState<any | null>(null);
  const [attendanceTime, setAttendanceTime] = useState<string>("-");

  const [search] = useSearchParams();
  const nav = useNavigate();
  const typeParam = (search.get("type") === "out" ? "out" : "in") as
    | "in"
    | "out";

  const doCheck = async (type: "in" | "out") => {
    if (!descriptor) {
      setStatus("Tidak terdeteksi wajah");
      return;
    }
    setStatus("Memproses...");
    try {
      const res = await api.post("/api/attendance/check", {
        descriptor,
        type,
      });
      if (res.data && res.data.ok) {
        setEmployee(res.data.employee || null);
        const t = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        setAttendanceTime(t);
        setStatus(`OK: ${res.data.employee?.name || "Terdaftar"}`);
      } else {
        setStatus("Tidak ada kecocokan");
      }
    } catch (err: any) {
      setStatus(err.response?.data?.error || "Terjadi kesalahan");
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col">
      <div className="flex flex-1 flex-col md:flex-row">
        {/* Left: camera area with blue background */}
        <div className="md:w-1/2 w-full bg-[#E0F2FE] ring-1 ring-inset ring-sky-100 flex items-center justify-center p-4 md:p-8">
          <div className="w-full max-w-[860px]">
            <div className="border-4 border-sky-400 bg-white shadow-sm p-3 md:p-4">
              <FaceDetector onDescriptor={(d) => setDescriptor(d)} />
            </div>
          </div>
        </div>

        {/* Right: white info area */}
        <div className="md:w-1/2 w-full bg-white flex items-start p-8 md:p-12">
          <div className="w-full max-w-lg mx-auto pt-8 text-left md:pt-16">
            <h3 className="text-2xl font-semibold mb-8 text-slate-900">
              Informasi Presensi
            </h3>
            <div className="text-gray-700 mb-3">
              Cabang:{" "}
              <span className="font-medium">
                {employee?.branch?.name || "-"}
              </span>
            </div>
            <div className="text-gray-700 mb-3">
              Nama: <span className="font-medium">{employee?.name || "-"}</span>
            </div>
            <div className="text-gray-700 mb-6">
              Kehadiran : <span className="font-medium">{attendanceTime}</span>
            </div>

            <div className="mb-6">
              <div className="inline-block bg-white px-6 py-3 shadow rounded">
                {status}
              </div>
            </div>

            <div className="flex gap-6">
              <button
                className="flex-1 rounded-md bg-emerald-600 px-6 py-4 text-lg text-white shadow-sm transition hover:bg-emerald-700"
                onClick={() => doCheck(typeParam)}
              >
                Kirim Presensi ({typeParam === "in" ? "Masuk" : "Pulang"})
              </button>
              <button
                className="flex-1 rounded-md bg-slate-200 px-6 py-4 text-lg text-slate-800 shadow-sm transition hover:bg-slate-300"
                onClick={() => nav("/")}
              >
                Kembali
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkin;
