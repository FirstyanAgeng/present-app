import React, { useEffect, useMemo, useState } from "react";
import { Button, Card, Input, Select, Space, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import api from "../lib/http";

type SectionId = "overview" | "branches" | "employees" | "reports";

type BranchRow = {
  _id: string;
  branchCode?: string;
  name?: string;
  address?: string;
  officePhone?: string;
};

type EmployeeRow = {
  _id: string;
  employeeCode?: string;
  name?: string;
  branch?: BranchRow | null;
};

type AttendanceRow = {
  _id: string;
  employee?: EmployeeRow | null;
  branch?: BranchRow | null;
  kehadiran?: string;
  pulang?: string;
  catatan?: string;
  masuk?: string;
};

type SidebarIconProps = {
  active: boolean;
  className?: string;
};

const iconBaseProps = {
  fill: "none",
  strokeWidth: "1.8",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const OverviewIcon: React.FC<SidebarIconProps> = ({ active, className }) => (
  <svg viewBox="0 0 24 24" className={className} {...iconBaseProps}>
    <circle
      cx="12"
      cy="12"
      r="9"
      fill={active ? "currentColor" : "none"}
      fillOpacity="0.12"
      stroke="currentColor"
    />
    <path d="M8 14V10" stroke="currentColor" />
    <path d="M12 16V8" stroke="currentColor" />
    <path d="M16 14v-3" stroke="currentColor" />
  </svg>
);

const BranchIcon: React.FC<SidebarIconProps> = ({ active, className }) => (
  <svg viewBox="0 0 24 24" className={className} {...iconBaseProps}>
    <rect
      x="6"
      y="5"
      width="12"
      height="14"
      rx="2.5"
      fill={active ? "currentColor" : "none"}
      fillOpacity="0.12"
      stroke="currentColor"
    />
    <path d="M9 9h6" stroke="currentColor" />
    <path d="M9 12h6" stroke="currentColor" />
    <path d="M9 15h4" stroke="currentColor" />
  </svg>
);

const EmployeeIcon: React.FC<SidebarIconProps> = ({ active, className }) => (
  <svg viewBox="0 0 24 24" className={className} {...iconBaseProps}>
    <circle
      cx="12"
      cy="9"
      r="3.5"
      fill={active ? "currentColor" : "none"}
      fillOpacity="0.12"
      stroke="currentColor"
    />
    <path
      d="M6.5 19c1.2-3.2 3.2-4.8 5.5-4.8S16.3 15.8 17.5 19"
      stroke="currentColor"
    />
  </svg>
);

const ReportIcon: React.FC<SidebarIconProps> = ({ active, className }) => (
  <svg viewBox="0 0 24 24" className={className} {...iconBaseProps}>
    <path
      d="M7 4h7l3 3v13H7z"
      fill={active ? "currentColor" : "none"}
      fillOpacity="0.12"
      stroke="currentColor"
    />
    <path d="M14 4v3h3" stroke="currentColor" />
    <path d="M9 12h6" stroke="currentColor" />
    <path d="M9 15h6" stroke="currentColor" />
  </svg>
);

const sidebarItems: Array<{
  id: SectionId;
  label: string;
  description: string;
  icon: React.FC<SidebarIconProps>;
}> = [
  {
    id: "overview",
    label: "Overview",
    description: "Ringkasan sistem",
    icon: OverviewIcon,
  },
  {
    id: "branches",
    label: "Data Cabang",
    description: "Kelola cabang",
    icon: BranchIcon,
  },
  {
    id: "employees",
    label: "Data Karyawan",
    description: "Kelola karyawan",
    icon: EmployeeIcon,
  },
  {
    id: "reports",
    label: "Laporan Presensi",
    description: "Rekap presensi",
    icon: ReportIcon,
  },
];

const formatDateTime = (value?: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const pageSize = 8;

const Dashboard: React.FC = () => {
  const [activeSection, setActiveSection] = useState<SectionId>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [branches, setBranches] = useState<BranchRow[]>([]);
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [reports, setReports] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [branchSearch, setBranchSearch] = useState("");
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [employeeBranchFilter, setEmployeeBranchFilter] = useState<string>("");
  const [reportSearch, setReportSearch] = useState("");
  const [reportBranchFilter, setReportBranchFilter] = useState<string>("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [branchData, employeeData, reportData] = await Promise.all([
          api.get("/api/branches").then((r) => r.data).catch(() => []),
          api.get("/api/employees").then((r) => r.data).catch(() => []),
          api.get("/api/attendance/report").then((r) => r.data).catch(() => []),
        ]);

        setBranches(Array.isArray(branchData) ? branchData : []);
        setEmployees(Array.isArray(employeeData) ? employeeData : []);
        setReports(Array.isArray(reportData) ? reportData : []);
      } finally {
        setLoading(false);
      }
    };

    void fetchData();
  }, []);

  const normalize = (value?: string | null) => (value || "").toLowerCase();

  const filteredBranches = useMemo(
    () =>
      branches.filter((branch) => {
        const term = normalize(branchSearch);
        if (!term) return true;
        return [
          branch.branchCode,
          branch.name,
          branch.address,
          branch.officePhone,
        ]
          .filter(Boolean)
          .some((field) => normalize(field).includes(term));
      }),
    [branches, branchSearch],
  );

  const filteredEmployees = useMemo(
    () =>
      employees.filter((employee) => {
        const term = normalize(employeeSearch);
        const matchSearch =
          !term ||
          [
            employee.employeeCode,
            employee.name,
            employee.branch?.name,
            employee.branch?.branchCode,
          ]
            .filter(Boolean)
            .some((field) => normalize(field).includes(term));

        const matchBranch =
          !employeeBranchFilter ||
          employee.branch?._id === employeeBranchFilter;

        return matchSearch && matchBranch;
      }),
    [employees, employeeSearch, employeeBranchFilter],
  );

  const filteredReports = useMemo(
    () =>
      reports.filter((report) => {
        const term = normalize(reportSearch);
        const matchSearch =
          !term ||
          [
            report.employee?.employeeCode,
            report.employee?.name,
            report.branch?.branchCode,
            report.branch?.name,
            report.catatan,
          ]
            .filter(Boolean)
            .some((field) => normalize(field).includes(term));

        const matchBranch =
          !reportBranchFilter || report.branch?._id === reportBranchFilter;

        return matchSearch && matchBranch;
      }),
    [reports, reportSearch, reportBranchFilter],
  );

  const branchColumns: ColumnsType<BranchRow> = [
    { title: "ID Cabang", dataIndex: "branchCode", key: "branchCode" },
    { title: "Nama Cabang", dataIndex: "name", key: "name" },
    { title: "Alamat", dataIndex: "address", key: "address" },
    { title: "No Kantor", dataIndex: "officePhone", key: "officePhone" },
  ];

  const employeeColumns: ColumnsType<EmployeeRow> = [
    { title: "ID Karyawan", dataIndex: "employeeCode", key: "employeeCode" },
    { title: "Nama", dataIndex: "name", key: "name" },
    {
      title: "Cabang",
      key: "branch",
      render: (_, row) =>
        row.branch ? `${row.branch.branchCode || "-"} / ${row.branch.name || "-"}` : "-",
    },
  ];

  const reportColumns: ColumnsType<AttendanceRow> = [
    {
      title: "Karyawan",
      key: "employee",
      render: (_, row) =>
        `${row.employee?.employeeCode || "-"} / ${row.employee?.name || "-"}`,
    },
    {
      title: "Cabang",
      key: "branch",
      render: (_, row) =>
        `${row.branch?.branchCode || "-"} / ${row.branch?.name || "-"}`,
    },
    {
      title: "Kehadiran",
      key: "kehadiran",
      render: (_, row) => formatDateTime(row.kehadiran || row.masuk),
    },
    {
      title: "Pulang",
      key: "pulang",
      render: (_, row) => formatDateTime(row.pulang),
    },
    { title: "Catatan", dataIndex: "catatan", key: "catatan" },
  ];

  const sectionTitle = sidebarItems.find((item) => item.id === activeSection)
    ?.label;
  const sectionDescription =
    activeSection === "overview"
      ? "Ringkasan cabang, karyawan, dan laporan presensi terbaru."
      : activeSection === "branches"
        ? "Kelola data cabang dari satu halaman."
        : activeSection === "employees"
          ? "Lihat dan cari data karyawan dengan cepat."
          : "Pantau laporan presensi yang terbaru.";

  const overviewRecentReports = filteredReports.slice(0, 6);

  return (
    <div className="flex min-h-0 w-full flex-1 bg-sky-50 text-left">
      <div className="flex min-h-0 w-full flex-1 items-stretch">
        <aside
          className="sticky top-0 h-full self-stretch overflow-hidden border-r border-[#08255c] bg-[#0b2f75] py-4 text-slate-100 transition-all duration-200"
          style={{
            width: sidebarCollapsed ? 56 : 248,
            minWidth: sidebarCollapsed ? 56 : 248,
            maxWidth: sidebarCollapsed ? 56 : 248,
            flex: `0 0 ${sidebarCollapsed ? 56 : 248}px`,
          }}
        >
          <div className="border-b border-white/10 px-4 pb-3">
            {!sidebarCollapsed ? (
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-lg font-semibold text-white">
                    Dashboard
                  </div>
                  <div className="mt-1 text-sm text-blue-100/80">
                    Ringkasan operasional
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed(true)}
                  className="rounded-lg px-2 py-1 text-sm text-blue-100/80 transition hover:bg-white/10 hover:text-white"
                >
                  &lt;
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-blue-100/80 transition hover:bg-white/10 hover:text-white"
                aria-label="Buka sidebar"
              >
                &gt;
              </button>
            )}
          </div>

          <div className="mt-3 px-3">
            {sidebarItems.map((item) => {
              const active = activeSection === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`flex w-full items-start gap-3 rounded-r-2xl rounded-l-none px-4 py-3 text-left transition-all ${
                    active
                      ? "bg-[#093697] text-white shadow-md shadow-[#093697]/20"
                      : "bg-transparent text-blue-100/80 hover:bg-white/10 hover:text-white"
                  } ${sidebarCollapsed ? "justify-center px-2" : ""}`}
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <Icon
                    active={active}
                    className={`shrink-0 ${
                      active ? "text-white" : "text-blue-100/70"
                    } ${sidebarCollapsed ? "h-5 w-5" : "mt-0.5 h-4 w-4"}`}
                  />
                  {!sidebarCollapsed && (
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold leading-tight">
                        {item.label}
                      </div>
                      <div
                        className={`mt-1 text-xs leading-relaxed ${
                          active ? "text-blue-100" : "text-blue-100/70"
                        }`}
                      >
                        {item.description}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        <main className="min-w-0 flex-1 space-y-4 px-4 py-4 text-left sm:px-6 lg:px-8">
          <section className="rounded-2xl bg-white px-5 py-5 shadow-sm ring-1 ring-slate-200 lg:px-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <Typography.Title level={3} className="!mb-1 !text-slate-900">
                  {sectionTitle}
                </Typography.Title>
                <Typography.Text className="text-slate-500">
                  {sectionDescription}
                </Typography.Text>
              </div>
              <Space wrap>
                {activeSection === "branches" && (
                  <Button type="primary" onClick={() => setActiveSection("branches")}>
                    Cabang
                  </Button>
                )}
                {activeSection === "employees" && (
                  <Button type="primary" onClick={() => setActiveSection("employees")}>
                    Karyawan
                  </Button>
                )}
                {activeSection === "reports" && (
                  <Button type="primary" onClick={() => setActiveSection("reports")}>
                    Presensi
                  </Button>
                )}
              </Space>
            </div>
          </section>

          {activeSection === "overview" && (
            <div className="space-y-4">
              <div className="grid gap-4 xl:grid-cols-2">
                <Card
                  size="small"
                  title="Cabang"
                  className="rounded-2xl shadow-sm ring-1 ring-slate-200"
                >
                  <div className="overflow-hidden rounded-lg border border-slate-200">
                    <Table
                      rowKey="_id"
                      size="small"
                      columns={branchColumns}
                      dataSource={filteredBranches.slice(0, 6)}
                      pagination={false}
                      loading={loading}
                      scroll={{ x: 720 }}
                    />
                  </div>
                </Card>

                <Card
                  size="small"
                  title="Karyawan"
                  className="rounded-2xl shadow-sm ring-1 ring-slate-200"
                >
                  <div className="overflow-hidden rounded-lg border border-slate-200">
                    <Table
                      rowKey="_id"
                      size="small"
                      columns={employeeColumns}
                      dataSource={filteredEmployees.slice(0, 6)}
                      pagination={false}
                      loading={loading}
                      scroll={{ x: 720 }}
                    />
                  </div>
                </Card>
              </div>

              <Card
                size="small"
                title="Laporan Presensi (recent)"
                className="rounded-2xl bg-[#E0F2FE] shadow-sm ring-1 ring-sky-100"
              >
                <div className="overflow-hidden rounded-lg border border-sky-100 bg-white/70">
                  <Table
                    rowKey="_id"
                    size="small"
                    columns={reportColumns}
                    dataSource={overviewRecentReports}
                    pagination={false}
                    loading={loading}
                    scroll={{ x: 960 }}
                  />
                </div>
              </Card>
            </div>
          )}

          {activeSection === "branches" && (
            <Card
              size="small"
              bodyStyle={{ padding: 16 }}
              className="rounded-2xl shadow-sm ring-1 ring-slate-200"
            >
              <div className="mb-3 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Data Cabang
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Kelola data cabang dari satu halaman.
                  </p>
                </div>
                <Button
                  type="primary"
                  size="small"
                  onClick={() => setActiveSection("overview")}
                >
                  Kembali
                </Button>
              </div>

              <div className="mb-2">
                <Input.Search
                  allowClear
                  placeholder="Cari ID, nama cabang, alamat, no kantor"
                  className="w-full xl:max-w-xl"
                  value={branchSearch}
                  onChange={(e) => setBranchSearch(e.target.value)}
                />
              </div>
              <Table
                rowKey="_id"
                size="small"
                columns={branchColumns}
                dataSource={filteredBranches}
                loading={loading}
                pagination={{ pageSize, showSizeChanger: true }}
                scroll={{ x: 720 }}
              />
            </Card>
          )}

          {activeSection === "employees" && (
            <Card
              size="small"
              title="Data Karyawan"
              className="rounded-2xl shadow-sm ring-1 ring-slate-200"
            >
              <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
                <Input.Search
                  allowClear
                  placeholder="Cari ID, nama, cabang"
                  className="w-full lg:min-w-[320px] lg:flex-1"
                  value={employeeSearch}
                  onChange={(e) => setEmployeeSearch(e.target.value)}
                />
                <Select
                  allowClear
                  placeholder="Filter cabang"
                  className="w-full lg:w-[260px]"
                  value={employeeBranchFilter || undefined}
                  onChange={(value) => setEmployeeBranchFilter(value || "")}
                  options={branches.map((branch) => ({
                    value: branch._id,
                    label: `${branch.branchCode || "-"} - ${branch.name || "-"}`,
                  }))}
                />
                <div className="flex w-full justify-end lg:w-auto lg:ml-auto">
                  <Button type="primary" onClick={() => setActiveSection("overview")}>
                    Kembali
                  </Button>
                </div>
              </div>
              <Table
                rowKey="_id"
                size="small"
                columns={employeeColumns}
                dataSource={filteredEmployees}
                loading={loading}
                pagination={{ pageSize, showSizeChanger: true }}
                scroll={{ x: 720 }}
              />
            </Card>
          )}

          {activeSection === "reports" && (
            <Card
              size="small"
              title="Laporan Presensi"
              className="rounded-2xl shadow-sm ring-1 ring-slate-200"
            >
              <div className="mb-3 flex flex-col gap-3 xl:flex-row xl:flex-wrap xl:items-center">
                <Input.Search
                  allowClear
                  placeholder="Cari karyawan, cabang, atau catatan"
                  className="w-full xl:min-w-[320px] xl:flex-1"
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                />
                <Select
                  allowClear
                  placeholder="Filter cabang"
                  className="w-full xl:w-[220px]"
                  value={reportBranchFilter || undefined}
                  onChange={(value) => setReportBranchFilter(value || "")}
                  options={branches.map((branch) => ({
                    value: branch._id,
                    label: `${branch.branchCode || "-"} - ${branch.name || "-"}`,
                  }))}
                />
                <div className="flex w-full justify-end xl:w-auto xl:ml-auto">
                  <Button type="primary" onClick={() => setActiveSection("overview")}>
                    Kembali
                  </Button>
                </div>
              </div>
              <Table
                rowKey="_id"
                size="small"
                columns={reportColumns}
                dataSource={filteredReports}
                loading={loading}
                pagination={{ pageSize, showSizeChanger: true }}
                scroll={{ x: 960 }}
              />
            </Card>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
