import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import FaceDetector from "../components/FaceDetector";
import api from "../lib/http";

type EmployeeInfo = {
  name?: string;
  branch?: {
    name?: string;
  } | null;
};

const AUTO_SUBMIT_DELAY_MS = 4000;

const Checkin: React.FC = () => {
  const [descriptor, setDescriptor] = useState<number[] | null>(null);
  const [status, setStatus] = useState<string>("Mempersiapkan kamera...");
  const [employee, setEmployee] = useState<EmployeeInfo | null>(null);
  const [attendanceTime, setAttendanceTime] = useState<string>("-");
  const [cameraActive, setCameraActive] = useState(true);
  const [countdownMs, setCountdownMs] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const [search] = useSearchParams();
  const nav = useNavigate();
  const typeParam = (search.get("type") === "out" ? "out" : "in") as
    | "in"
    | "out";

  const submitTimerRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const successTimerRef = useRef<number | null>(null);
  const countdownDeadlineRef = useRef<number | null>(null);
  const latestDescriptorRef = useRef<number[] | null>(null);
  const lastSignatureRef = useRef<string>("");
  const pendingAutoSubmitRef = useRef(false);
  const submittedRef = useRef(false);

  const clearTimers = () => {
    if (submitTimerRef.current) {
      window.clearTimeout(submitTimerRef.current);
      submitTimerRef.current = null;
    }
    if (countdownTimerRef.current) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    countdownDeadlineRef.current = null;
    if (successTimerRef.current) {
      window.clearTimeout(successTimerRef.current);
      successTimerRef.current = null;
    }
  };

  const resetAutoFlow = () => {
    clearTimers();
    submittedRef.current = false;
    lastSignatureRef.current = "";
    pendingAutoSubmitRef.current = false;
    latestDescriptorRef.current = null;
    setCountdownMs(null);
    setSubmitting(false);
    if (successTimerRef.current) {
      window.clearTimeout(successTimerRef.current);
      successTimerRef.current = null;
    }
  };

  const doCheck = async (
    type: "in" | "out",
    descriptorSnapshot?: number[] | null,
  ) => {
    if (submitting || submittedRef.current) return;
    const payloadDescriptor = descriptorSnapshot || latestDescriptorRef.current;
    if (!payloadDescriptor) {
      setStatus("Tidak terdeteksi wajah");
      pendingAutoSubmitRef.current = false;
      return;
    }

    setSubmitting(true);
    setStatus("Memproses presensi...");

    try {
      const res = await api.post("/api/attendance/check", {
        descriptor: payloadDescriptor,
        type,
      });

      if (res.data?.ok) {
        const detectedEmployee = res.data.employee || null;
        setEmployee(detectedEmployee);
        setAttendanceTime(
          new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        );
        submittedRef.current = true;
        pendingAutoSubmitRef.current = false;
        clearTimers();
        setCountdownMs(null);
        setCameraActive(false);
        setCompleted(true);
        setStatus(`Presensi berhasil: ${detectedEmployee?.name || "Terdaftar"}`);
        successTimerRef.current = window.setTimeout(() => {
          setStatus("Selesai");
        }, 900);
      } else {
        setStatus("Tidak ada kecocokan");
        pendingAutoSubmitRef.current = false;
      }
    } catch (err: any) {
      setStatus(err?.response?.data?.error || "Terjadi kesalahan");
      pendingAutoSubmitRef.current = false;
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    resetAutoFlow();
    setEmployee(null);
    setAttendanceTime("-");
    setStatus("Mempersiapkan kamera...");
    setCameraActive(true);
    setCompleted(false);

    return () => {
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeParam]);

  useEffect(() => {
    return () => {
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!cameraActive) {
      clearTimers();
      return;
    }

    if (!descriptor || !descriptor.length) {
      if (!pendingAutoSubmitRef.current) {
        clearTimers();
        lastSignatureRef.current = "";
        latestDescriptorRef.current = null;
        setCountdownMs(null);
        setStatus("Arahkan wajah ke kamera");
      }
      return;
    }

    latestDescriptorRef.current = descriptor;

    if (submittedRef.current || pendingAutoSubmitRef.current) {
      return;
    }

    const signature = `${descriptor.length}:${descriptor
      .slice(0, 48)
      .map((value) => value.toFixed(4))
      .join(",")}`;

    clearTimers();
    lastSignatureRef.current = signature;
    pendingAutoSubmitRef.current = true;
    setCountdownMs(AUTO_SUBMIT_DELAY_MS);
    setStatus("Wajah terdeteksi. Presensi otomatis dalam 4 detik...");

    countdownDeadlineRef.current = Date.now() + AUTO_SUBMIT_DELAY_MS;
    countdownTimerRef.current = window.setInterval(() => {
      const deadline = countdownDeadlineRef.current;
      if (!deadline) return;
      const remaining = Math.max(0, deadline - Date.now());
      setCountdownMs(remaining);
      if (remaining <= 0 && countdownTimerRef.current) {
        window.clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
    }, 80);

    submitTimerRef.current = window.setTimeout(() => {
      void doCheck(typeParam, latestDescriptorRef.current);
    }, AUTO_SUBMIT_DELAY_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [descriptor, cameraActive, typeParam]);

  const countdownSeconds =
    countdownMs === null ? null : Math.ceil(countdownMs / 1000);
  const countdownProgress =
    countdownMs === null
      ? 0
      : Math.max(0, Math.min(1, countdownMs / AUTO_SUBMIT_DELAY_MS));

  const statusTone = useMemo(() => {
    const normalized = status.toLowerCase();
    if (normalized.includes("berhasil")) return "green";
    if (normalized.includes("terdeteksi") || normalized.includes("memproses"))
      return "blue";
    if (normalized.includes("gagal") || normalized.includes("tidak"))
      return "red";
    return "slate";
  }, [status]);

  return (
    <div className="flex w-full flex-1 flex-col bg-slate-50">
      <div className="flex flex-1 flex-col gap-4 p-4 lg:flex-row lg:p-6">
        <section className="flex min-w-0 flex-1 flex-col rounded-3xl bg-[#EAF4FF] p-4 shadow-sm ring-1 ring-sky-100 md:p-6">
          <div className="mx-auto flex h-full w-full max-w-[900px] flex-col">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-700">
                  Presensi {typeParam === "in" ? "Kehadiran" : "Pulang"}
                </div>
              </div>
              <div
                className={`rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition-all duration-500 ease-out ${
                  completed ? "bg-emerald-50 text-emerald-700" : ""
                }`}
              >
                {completed
                  ? "Selesai"
                  : countdownSeconds !== null
                    ? `Auto submit ${countdownSeconds}s`
                    : "Menunggu wajah"}
              </div>
            </div>

            {countdownMs !== null && !completed ? (
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/70 ring-1 ring-slate-200">
                <div
                  className="h-full rounded-full bg-sky-500 transition-[width] duration-75 ease-linear"
                  style={{ width: `${countdownProgress * 100}%` }}
                />
              </div>
            ) : null}

            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-md">
              <FaceDetector
                autoStart
                showControls={false}
                enabled={cameraActive}
                stopMessage="Selesai"
                onDescriptor={(d) => setDescriptor(d)}
              />
            </div>

            <div className="mt-4 rounded-2xl bg-white/90 px-4 py-3 shadow-sm ring-1 ring-slate-200">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Identitas
              </div>
              <div className="mt-1 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-lg font-semibold text-slate-900">
                    {employee?.name || "Belum terdeteksi"}
                  </div>
                  <div className="truncate text-sm text-slate-600">
                    {employee?.branch?.name || "Arahkan wajah ke kamera"}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">
                    Waktu
                  </div>
                  <div className="text-base font-semibold text-slate-900">
                    {attendanceTime}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                className="rounded-xl bg-slate-200 px-5 py-3 font-semibold text-slate-800 transition hover:bg-slate-300"
                onClick={() => nav("/")}
              >
                Kembali
              </button>
            </div>
          </div>
        </section>

        <section className="flex min-w-0 flex-1 flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 md:p-6">
          <div className="mb-5">
            <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
              Informasi Presensi
            </div>
            <h3 className="mt-2 text-2xl font-bold text-slate-900">
              Detail {typeParam === "in" ? "Kehadiran" : "Pulang"}
            </h3>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <table className="w-full border-collapse text-left">
              <tbody className="divide-y divide-slate-200">
                <tr className="bg-slate-50/60">
                  <th className="w-44 px-4 py-3 text-sm font-semibold text-slate-600">
                    Jenis Presensi
                  </th>
                  <td className="px-4 py-3 text-sm font-medium text-slate-900">
                    {typeParam === "in" ? "Presensi Kehadiran" : "Presensi Pulang"}
                  </td>
                </tr>
                <tr>
                  <th className="px-4 py-3 text-sm font-semibold text-slate-600">
                    Nama
                  </th>
                  <td className="px-4 py-3 text-sm font-medium text-slate-900">
                    {employee?.name || "-"}
                  </td>
                </tr>
                <tr className="bg-slate-50/60">
                  <th className="px-4 py-3 text-sm font-semibold text-slate-600">
                    Cabang
                  </th>
                  <td className="px-4 py-3 text-sm font-medium text-slate-900">
                    {employee?.branch?.name || "-"}
                  </td>
                </tr>
                <tr>
                  <th className="px-4 py-3 text-sm font-semibold text-slate-600">
                    Waktu
                  </th>
                  <td className="px-4 py-3 text-sm font-medium text-slate-900">
                    {attendanceTime}
                  </td>
                </tr>
                <tr className="bg-slate-50/60">
                  <th className="px-4 py-3 text-sm font-semibold text-slate-600">
                    Status
                  </th>
                  <td className="px-4 py-3 text-sm font-medium">
                    <span
                      className={`inline-flex min-w-[240px] justify-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] transition-all duration-500 ease-out ${
                        statusTone === "green"
                          ? "bg-emerald-50 text-emerald-700"
                          : statusTone === "blue"
                            ? "bg-sky-50 text-sky-700"
                            : statusTone === "red"
                              ? "bg-red-50 text-red-700"
                              : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {status}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Checkin;
