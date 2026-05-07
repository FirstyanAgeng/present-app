import React from "react";
import { useNavigate } from "react-router-dom";

const PresensiSelect: React.FC = () => {
  const nav = useNavigate();

  return (
    <div className="min-h-[calc(100vh-6rem)] flex flex-col">
      <div className="flex-1 flex flex-col md:flex-row">
        <div
          role="button"
          onClick={() => nav("/checkin?type=in")}
          className="flex-1 bg-sky-100 hover:bg-sky-200 cursor-pointer pt-20 pb-8 pl-12 pr-6 flex items-start"
        >
          <div className="w-full">
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-2 uppercase text-left">
              PRESENSI KEHADIRAN
            </h2>
            <p className="text-sm text-slate-600 text-left">
              digunakan untuk presensi kehadiran
            </p>
          </div>
        </div>

        <div
          role="button"
          onClick={() => nav("/checkin?type=out")}
          className="flex-1 bg-white hover:bg-slate-50 cursor-pointer pt-20 pb-8 pl-12 pr-6 flex items-start border-l border-slate-100"
        >
          <div className="w-full">
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-2 uppercase text-left">
              PRESENSI PULANG
            </h2>
            <p className="text-sm text-slate-600 text-left">
              Digunakan untuk presensi Pulang
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PresensiSelect;
