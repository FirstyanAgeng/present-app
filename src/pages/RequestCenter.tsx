import React, { useEffect, useMemo, useState } from "react";
import { Button, Card, Input, Select, Space, Table, Tag, Typography, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import api from "../lib/http";
import { getStoredAuth } from "../lib/auth";

type BranchRow = {
  _id: string;
  branchCode?: string;
  name?: string;
};

type EmployeeRow = {
  _id: string;
  employeeCode?: string;
  name?: string;
  branch?: BranchRow | null;
};

type RequestRow = {
  _id: string;
  requestCode?: string;
  employee?: EmployeeRow | null;
  branch?: BranchRow | null;
  type?: string;
  date?: string;
  status?: string;
  note?: string;
  createdAt?: string;
};

const requestTypes = [
  "Izin",
  "Cuti",
  "Sakit",
  "Dinas Luar",
  "Koreksi Presensi",
];

const statusColors: Record<string, string> = {
  Menunggu: "gold",
  Disetujui: "green",
  Ditolak: "red",
  Dibatalkan: "default",
};

const todayInputValue = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const RequestCenter: React.FC = () => {
  const auth = getStoredAuth();
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(
    auth?.employeeId || "",
  );
  const [requestType, setRequestType] = useState("Izin");
  const [requestDate, setRequestDate] = useState(todayInputValue());
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedEmployee = useMemo(
    () => employees.find((employee) => employee._id === selectedEmployeeId) || null,
    [employees, selectedEmployeeId],
  );

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const normalizedEmployees = await api
          .get("/api/me/employees")
          .then((r) => r.data)
          .catch(() => []);

        setEmployees(normalizedEmployees);

        if (!selectedEmployeeId && normalizedEmployees.length) {
          setSelectedEmployeeId(normalizedEmployees[0]._id);
        }
      } finally {
        setLoading(false);
      }
    };

    void fetchData();
  }, []);

  useEffect(() => {
    const fetchRequests = async () => {
      if (!selectedEmployeeId) return;
      setLoading(true);
      try {
        const requestData = await api
          .get(`/api/requests/me?employeeId=${selectedEmployeeId}`)
          .then((r) => r.data)
          .catch(() => []);
        setRequests(Array.isArray(requestData) ? requestData : []);
      } finally {
        setLoading(false);
      }
    };

    void fetchRequests();
  }, [selectedEmployeeId]);

  const recentRequests = useMemo(() => requests.slice(0, 8), [requests]);

  const requestColumns: ColumnsType<RequestRow> = [
    { title: "Kode", dataIndex: "requestCode", key: "requestCode", width: 110 },
    {
      title: "Karyawan",
      key: "employee",
      render: (_, row) =>
        `${row.employee?.employeeCode || "-"} / ${row.employee?.name || "-"}`,
    },
    { title: "Jenis", dataIndex: "type", key: "type", width: 160 },
    {
      title: "Tanggal",
      key: "date",
      render: (_, row) => formatDate(row.date),
      width: 140,
    },
    {
      title: "Status",
      key: "status",
      render: (_, row) => (
        <Tag color={statusColors[row.status || ""] || "blue"}>{row.status || "-"}</Tag>
      ),
      width: 120,
    },
    { title: "Catatan", dataIndex: "note", key: "note" },
  ];

  const handleSubmit = async () => {
    if (!selectedEmployee) {
      message.warning("Pilih karyawan terlebih dahulu.");
      return;
    }

    if (!requestType || !requestDate) {
      message.warning("Jenis pengajuan dan tanggal wajib diisi.");
      return;
    }

    try {
      setSaving(true);
      await api.post("/api/requests", {
        employee: selectedEmployee._id,
        branch: selectedEmployee.branch?._id,
        type: requestType,
        date: requestDate,
        note,
      });

      message.success("Pengajuan berhasil dikirim.");
      setRequestType("Izin");
      setRequestDate(todayInputValue());
      setNote("");

      const refreshed = await api
        .get(`/api/requests/me?employeeId=${selectedEmployee._id}`)
        .then((r) => r.data)
        .catch(() => []);
      setRequests(Array.isArray(refreshed) ? refreshed : []);
    } catch (err: any) {
      message.error(err?.response?.data?.error || "Gagal mengirim pengajuan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-6rem)] w-full bg-sky-50 px-4 py-4 text-left sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4">
        <section className="rounded-2xl bg-white px-6 py-6 shadow-sm ring-1 ring-slate-200">
          <Typography.Title level={3} className="!mb-1 !text-slate-900">
            Pengajuan Karyawan
          </Typography.Title>
          <Typography.Text className="text-slate-500">
            Buat pengajuan izin, cuti, sakit, atau dinas luar. Status akan
            muncul sebagai menunggu sampai diproses admin.
          </Typography.Text>
        </section>

        <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
          <Card
            title="Form Pengajuan"
            size="small"
            className="rounded-2xl shadow-sm ring-1 ring-slate-200"
          >
            <div className="space-y-4">
              <div>
                <div className="mb-1 text-sm font-medium text-slate-700">
                  Karyawan
                </div>
                <Select
                  showSearch
                  placeholder="Pilih karyawan"
                  className="w-full"
                  optionFilterProp="label"
                  value={selectedEmployeeId || undefined}
                  onChange={setSelectedEmployeeId}
                  loading={loading}
                  options={employees.map((employee) => ({
                    value: employee._id,
                    label: `${employee.employeeCode || "-"} - ${
                      employee.name || "-"
                    }`,
                  }))}
                />
              </div>

              <div>
                <div className="mb-1 text-sm font-medium text-slate-700">
                  Jenis Pengajuan
                </div>
                <Select
                  className="w-full"
                  value={requestType}
                  onChange={setRequestType}
                  options={requestTypes.map((type) => ({
                    value: type,
                    label: type,
                  }))}
                />
              </div>

              <div>
                <div className="mb-1 text-sm font-medium text-slate-700">
                  Tanggal
                </div>
                <Input
                  type="date"
                  value={requestDate}
                  onChange={(e) => setRequestDate(e.target.value)}
                />
              </div>

              <div>
                <div className="mb-1 text-sm font-medium text-slate-700">
                  Catatan
                </div>
                <Input.TextArea
                  rows={4}
                  placeholder="Tulis alasan atau keterangan tambahan"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              <Space wrap>
                <Button
                  type="primary"
                  onClick={() => void handleSubmit()}
                  loading={saving}
                >
                  Kirim Pengajuan
                </Button>
              </Space>

              {selectedEmployee ? (
                <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  <div className="font-medium text-slate-900">
                    Data terpilih
                  </div>
                  <div className="mt-1">
                    {selectedEmployee.employeeCode || "-"} /{" "}
                    {selectedEmployee.name || "-"}
                  </div>
                  <div>
                    Cabang: {selectedEmployee.branch?.branchCode || "-"} /{" "}
                    {selectedEmployee.branch?.name || "-"}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-500">
                  Belum ada karyawan yang bisa dipilih di cabang ini.
                </div>
              )}
            </div>
          </Card>

          <Card
            title="Riwayat Pengajuan"
            size="small"
            className="rounded-2xl shadow-sm ring-1 ring-slate-200"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-slate-500">
                Total pengajuan:{" "}
                <span className="font-semibold text-slate-900">
                  {requests.length}
                </span>
              </div>
              <div className="text-sm text-slate-500">
                Menunggu:{" "}
                <span className="font-semibold text-slate-900">
                  {requests.filter((request) => request.status === "Menunggu").length}
                </span>
              </div>
            </div>

            <Table
              rowKey="_id"
              columns={requestColumns}
              dataSource={recentRequests}
              loading={loading}
              pagination={{ pageSize: 8, showSizeChanger: true }}
              size="small"
              scroll={{ x: 980 }}
            />
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RequestCenter;
