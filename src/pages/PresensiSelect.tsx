import React from "react";
import { useNavigate } from "react-router-dom";

const PresensiSelect: React.FC = () => {
  const nav = useNavigate();

  return (
    <div className="min-h-[calc(100vh-6rem)] flex flex-col bg-slate-50 text-left">
      <div className="flex-1 flex flex-col md:flex-row">
        <button
          type="button"
          onClick={() => nav("/checkin?type=in")}
          className="flex-1 min-h-[520px] bg-[#E0F2FE] ring-1 ring-inset ring-sky-100 px-8 pt-28 pb-8 text-left transition-colors hover:bg-[#d7eefc] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#093697] md:pt-32 lg:pt-40"
        >
          <div className="max-w-xl">
            <h2 className="text-2xl font-black uppercase tracking-tight text-slate-950 md:text-[2.35rem]">
              Presensi Kehadiran
            </h2>
            <p className="mt-1 text-sm font-normal text-slate-700 md:text-[1.05rem]">
              digunakan untuk presensi kehadiran
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => nav("/checkin?type=out")}
          className="flex-1 min-h-[520px] border-t border-slate-200 bg-white px-8 pt-28 pb-8 text-left transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#093697] md:border-l md:border-t-0 md:pt-32 lg:pt-40"
        >
          <div className="max-w-xl">
            <h2 className="text-2xl font-black uppercase tracking-tight text-slate-950 md:text-[2.35rem]">
              Presensi Pulang
            </h2>
            <p className="mt-1 text-sm font-normal text-slate-700 md:text-[1.05rem]">
              Digunakan untuk presensi Pulang
            </p>
          </div>
        </button>
      </div>

      <div className="border-t border-slate-200 bg-white px-6 py-4 shadow-sm ring-1 ring-inset ring-slate-200">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-900">
              Pengajuan Karyawan
            </div>
            <div className="text-sm text-slate-500">
              Ajukan izin, cuti, sakit, atau dinas luar dari sini.
            </div>
          </div>
          <button
            type="button"
            onClick={() => nav("/requests")}
            className="rounded-xl bg-[#093697] px-5 py-3 font-semibold text-white shadow-lg shadow-blue-950/15 transition hover:bg-[#082d7d]"
          >
            Buka Pengajuan
          </button>
        </div>
      </div>
    </div>
  );
};

export default PresensiSelect;
