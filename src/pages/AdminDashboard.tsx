import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import FaceDetector from "../components/FaceDetector";
import api from "../lib/http";

type SectionId =
  | "overview"
  | "branches"
  | "employees"
  | "faces"
  | "reports"
  | "requests";

type BranchRow = {
  _id: string;
  branchCode: string;
  name: string;
  address?: string;
  officePhone?: string;
};

type EmployeeRow = {
  _id: string;
  employeeCode: string;
  name: string;
  branch?: BranchRow | null;
  birthPlace?: string;
  birthDate?: string;
  religion?: string;
  joinDate?: string;
  faceDescriptors?: number[][];
};

type AttendanceRow = {
  _id: string;
  employee?: EmployeeRow | null;
  branch?: BranchRow | null;
  kehadiran?: string;
  pulang?: string;
  catatan?: string;
};

type RequestRow = {
  _id: string;
  requestCode: string;
  employee?: EmployeeRow | null;
  branch?: BranchRow | null;
  type: string;
  date: string;
  status: string;
  note?: string;
};

type BranchFormValues = {
  name: string;
  address?: string;
  officePhone?: string;
};

type EmployeeFormValues = {
  branch: string;
  name: string;
  birthPlace?: string;
  birthDate?: string;
  religion?: string;
  joinDate?: string;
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

const FaceIcon: React.FC<SidebarIconProps> = ({ active, className }) => (
  <svg viewBox="0 0 24 24" className={className} {...iconBaseProps}>
    <rect
      x="5"
      y="5"
      width="14"
      height="14"
      rx="4"
      fill={active ? "currentColor" : "none"}
      fillOpacity="0.12"
      stroke="currentColor"
    />
    <path d="M9 10.2c.5-.6 1.1-1 2-1" stroke="currentColor" />
    <path d="M15 10.2c-.5-.6-1.1-1-2-1" stroke="currentColor" />
    <path
      d="M9.2 14c.8 1 1.8 1.5 2.8 1.5S14 15 14.8 14"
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

const RequestIcon: React.FC<SidebarIconProps> = ({ active, className }) => (
  <svg viewBox="0 0 24 24" className={className} {...iconBaseProps}>
    <path
      d="M7 5h10v14H7z"
      fill={active ? "currentColor" : "none"}
      fillOpacity="0.12"
      stroke="currentColor"
    />
    <path d="M9 9h6" stroke="currentColor" />
    <path d="M9 12h6" stroke="currentColor" />
    <path d="M9 15h4" stroke="currentColor" />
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
    id: "faces",
    label: "Train Data Wajah",
    description: "Enroll wajah",
    icon: FaceIcon,
  },
  {
    id: "reports",
    label: "Laporan Presensi",
    description: "Rekap presensi",
    icon: ReportIcon,
  },
  {
    id: "requests",
    label: "Data Pengajuan",
    description: "Cuti dan izin",
    icon: RequestIcon,
  },
];

const emptyBranchForm: BranchFormValues = {
  name: "",
  address: "",
  officePhone: "",
};

const emptyEmployeeForm: EmployeeFormValues = {
  branch: "",
  name: "",
  birthPlace: "",
  birthDate: "",
  religion: "",
  joinDate: "",
};

const formatDate = (value?: string | Date | null) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value?: string | Date | null) => {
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

const toInputDate = (value?: string | Date | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const pageSize = 8;

const AdminDashboard: React.FC = () => {
  const [activeSection, setActiveSection] = useState<SectionId>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [branches, setBranches] = useState<BranchRow[]>([]);
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [reports, setReports] = useState<AttendanceRow[]>([]);
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [branchSearch, setBranchSearch] = useState("");
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [employeeBranchFilter, setEmployeeBranchFilter] = useState<string>("");
  const [faceSearch, setFaceSearch] = useState("");
  const [faceBranchFilter, setFaceBranchFilter] = useState<string>("");
  const [reportSearch, setReportSearch] = useState("");
  const [reportBranchFilter, setReportBranchFilter] = useState<string>("");
  const [reportStatusFilter, setReportStatusFilter] = useState<string>("");
  const [requestSearch, setRequestSearch] = useState("");
  const [requestBranchFilter, setRequestBranchFilter] = useState<string>("");
  const [requestStatusFilter, setRequestStatusFilter] = useState<string>("");
  const [requestTypeFilter, setRequestTypeFilter] = useState<string>("");

  const [branchForm] = Form.useForm<BranchFormValues>();
  const [employeeForm] = Form.useForm<EmployeeFormValues>();

  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [employeeModalOpen, setEmployeeModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchRow | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<EmployeeRow | null>(
    null,
  );

  const [faceModalOpen, setFaceModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeRow | null>(
    null,
  );
  const [capturedSamples, setCapturedSamples] = useState<number[][]>([]);
  const [latestDescriptor, setLatestDescriptor] = useState<number[] | null>(
    null,
  );
  const [faceBusy, setFaceBusy] = useState(false);
  const [branchDeleteWarning, setBranchDeleteWarning] = useState<{
    open: boolean;
    title: string;
    content: string;
  }>({
    open: false,
    title: "",
    content: "",
  });

  useEffect(() => {
    void fetchAll();
    void fetchRequests();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [branchData, employeeData, reportData] = await Promise.all([
        api
          .get("/api/branches")
          .then((res) => res.data)
          .catch(() => []),
        api
          .get("/api/employees")
          .then((res) => res.data)
          .catch(() => []),
        api
          .get("/api/attendance/report")
          .then((res) => res.data)
          .catch(() => []),
      ]);

      setBranches(Array.isArray(branchData) ? branchData : []);
      setEmployees(Array.isArray(employeeData) ? employeeData : []);
      setReports(Array.isArray(reportData) ? reportData : []);
    } finally {
      setLoading(false);
    }
  };

  const fetchRequests = async () => {
    const data = await api
      .get("/api/requests")
      .then((res) => res.data)
      .catch(() => []);

    setRequests(Array.isArray(data) ? data : []);
  };

  const openCreateBranch = () => {
    setEditingBranch(null);
    branchForm.setFieldsValue(emptyBranchForm);
    setBranchModalOpen(true);
  };

  const openEditBranch = (branch: BranchRow) => {
    setEditingBranch(branch);
    branchForm.setFieldsValue({
      name: branch.name,
      address: branch.address || "",
      officePhone: branch.officePhone || "",
    });
    setBranchModalOpen(true);
  };

  const closeBranchModal = () => {
    setBranchModalOpen(false);
    setEditingBranch(null);
    branchForm.resetFields();
  };

  const openCreateEmployee = () => {
    setEditingEmployee(null);
    employeeForm.setFieldsValue(emptyEmployeeForm);
    setEmployeeModalOpen(true);
  };

  const openEditEmployee = (employee: EmployeeRow) => {
    setEditingEmployee(employee);
    employeeForm.setFieldsValue({
      branch: employee.branch?._id || "",
      name: employee.name,
      birthPlace: employee.birthPlace || "",
      birthDate: toInputDate(employee.birthDate),
      religion: employee.religion || "",
      joinDate: toInputDate(employee.joinDate),
    });
    setEmployeeModalOpen(true);
  };

  const closeEmployeeModal = () => {
    setEmployeeModalOpen(false);
    setEditingEmployee(null);
    employeeForm.resetFields();
  };

  const handleSaveBranch = async (values: BranchFormValues) => {
    try {
      setSaving(true);
      const payload = {
        name: values.name.trim(),
        address: values.address?.trim() || "",
        officePhone: values.officePhone?.trim() || "",
      };

      if (editingBranch) {
        await api.put(`/api/branches/${editingBranch._id}`, payload);
        message.success("Data cabang berhasil diperbarui.");
      } else {
        await api.post("/api/branches", payload);
        message.success("Data cabang berhasil disimpan.");
      }

      closeBranchModal();
      await fetchAll();
    } catch (err: any) {
      message.error(
        err?.response?.data?.error ||
          (editingBranch
            ? "Gagal memperbarui cabang."
            : "Gagal menyimpan cabang."),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBranch = async (branch: BranchRow) => {
    const employeeCount = branchEmployeeCountMap.get(branch._id) || 0;
    if (employeeCount > 0) {
      setBranchDeleteWarning({
        open: true,
        title: "Cabang tidak bisa dihapus",
        content: `Cabang ${branch.branchCode} - ${branch.name} masih memiliki ${employeeCount} karyawan. Pindahkan atau hapus karyawannya terlebih dahulu.`,
      });
      return;
    }

    const ok = window.confirm(
      `Hapus cabang ${branch.branchCode} - ${branch.name}?`,
    );
    if (!ok) return;

    try {
      setSaving(true);
      await api.delete(`/api/branches/${branch._id}`);
      message.success("Data cabang berhasil dihapus.");
      await fetchAll();
    } catch (err: any) {
      message.error(err?.response?.data?.error || "Gagal menghapus cabang.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEmployee = async (values: EmployeeFormValues) => {
    try {
      setSaving(true);
      const payload = {
        branch: values.branch,
        name: values.name.trim(),
        birthPlace: values.birthPlace?.trim() || "",
        birthDate: values.birthDate || null,
        religion: values.religion?.trim() || "",
        joinDate: values.joinDate || null,
      };

      if (editingEmployee) {
        await api.put(`/api/employees/${editingEmployee._id}`, payload);
        message.success("Data karyawan berhasil diperbarui.");
      } else {
        await api.post("/api/employees", payload);
        message.success("Data karyawan berhasil disimpan.");
      }

      closeEmployeeModal();
      await fetchAll();
    } catch (err: any) {
      message.error(
        err?.response?.data?.error ||
          (editingEmployee
            ? "Gagal memperbarui karyawan."
            : "Gagal menyimpan karyawan."),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEmployee = async (employee: EmployeeRow) => {
    const ok = window.confirm(
      `Hapus karyawan ${employee.employeeCode} - ${employee.name}?`,
    );
    if (!ok) return;

    try {
      setSaving(true);
      await api.delete(`/api/employees/${employee._id}`);
      message.success("Data karyawan berhasil dihapus.");
      await fetchAll();
    } catch (err: any) {
      message.error(err?.response?.data?.error || "Gagal menghapus karyawan.");
    } finally {
      setSaving(false);
    }
  };

  const openFaceModal = (employee: EmployeeRow) => {
    setSelectedEmployee(employee);
    setCapturedSamples([]);
    setLatestDescriptor(null);
    setFaceModalOpen(true);
  };

  const closeFaceModal = () => {
    setFaceModalOpen(false);
    setSelectedEmployee(null);
    setCapturedSamples([]);
    setLatestDescriptor(null);
    setFaceBusy(false);
  };

  const handleAddFaceSample = () => {
    if (!latestDescriptor) {
      message.warning("Wajah belum terdeteksi.");
      return;
    }

    setCapturedSamples((prev) => [...prev, latestDescriptor]);
    message.success("Sampel wajah ditambahkan.");
  };

  const handleTrainFaces = async () => {
    if (!selectedEmployee) return;
    if (!capturedSamples.length) {
      message.warning("Tambahkan minimal satu sampel wajah terlebih dahulu.");
      return;
    }

    try {
      setFaceBusy(true);
      await api.post("/api/faces/train", {
        employeeId: selectedEmployee._id,
        descriptors: capturedSamples,
      });
      message.success("Data wajah berhasil dilatih.");
      closeFaceModal();
      await fetchAll();
    } catch (err: any) {
      message.error(err?.response?.data?.error || "Gagal train data wajah.");
    } finally {
      setFaceBusy(false);
    }
  };

  const handleResetFaces = async (employee: EmployeeRow) => {
    const ok = window.confirm(
      `Hapus semua data wajah untuk ${employee.employeeCode} - ${employee.name}?`,
    );
    if (!ok) return;

    try {
      setSaving(true);
      await api.delete(`/api/faces/${employee._id}`);
      message.success("Data wajah berhasil direset.");
      await fetchAll();
    } catch (err: any) {
      message.error(err?.response?.data?.error || "Gagal reset data wajah.");
    } finally {
      setSaving(false);
    }
  };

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

  const branchEmployeeCountMap = useMemo(() => {
    const counts = new Map<string, number>();

    employees.forEach((employee) => {
      const branchId =
        typeof employee.branch === "object" && employee.branch
          ? employee.branch._id
          : null;

      if (!branchId) return;
      counts.set(branchId, (counts.get(branchId) || 0) + 1);
    });

    return counts;
  }, [employees]);

  const filteredEmployees = useMemo(
    () =>
      employees.filter((employee) => {
        const term = normalize(employeeSearch);
        const matchSearch =
          !term ||
          [
            employee.employeeCode,
            employee.name,
            employee.birthPlace,
            employee.religion,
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

  const filteredFaces = useMemo(
    () =>
      employees.filter((employee) => {
        const term = normalize(faceSearch);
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
          !faceBranchFilter || employee.branch?._id === faceBranchFilter;
        return matchSearch && matchBranch;
      }),
    [employees, faceSearch, faceBranchFilter],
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
        const matchStatus =
          !reportStatusFilter ||
          (reportStatusFilter === "open" ? !report.pulang : !!report.pulang);

        return matchSearch && matchBranch && matchStatus;
      }),
    [reports, reportSearch, reportBranchFilter, reportStatusFilter],
  );

  const filteredRequests = useMemo(
    () =>
      requests.filter((request) => {
        const term = normalize(requestSearch);
        const matchSearch =
          !term ||
          [
            request.requestCode,
            request.employee?.employeeCode,
            request.employee?.name,
            request.branch?.branchCode,
            request.branch?.name,
            request.type,
            request.status,
            request.note,
          ]
            .filter(Boolean)
            .some((field) => normalize(field).includes(term));

        const matchBranch =
          !requestBranchFilter || request.branch?._id === requestBranchFilter;
        const matchStatus =
          !requestStatusFilter || request.status === requestStatusFilter;
        const matchType =
          !requestTypeFilter || request.type === requestTypeFilter;

        return matchSearch && matchBranch && matchStatus && matchType;
      }),
    [
      requests,
      requestSearch,
      requestBranchFilter,
      requestStatusFilter,
      requestTypeFilter,
    ],
  );

  const branchColumns: ColumnsType<BranchRow> = [
    {
      title: "ID Cabang",
      dataIndex: "branchCode",
      width: 120,
    },
    {
      title: "Nama Cabang",
      dataIndex: "name",
      ellipsis: true,
    },
    {
      title: "Alamat",
      dataIndex: "address",
      ellipsis: true,
      render: (value) => value || "-",
    },
    {
      title: "No Kantor",
      dataIndex: "officePhone",
      width: 150,
      render: (value) => value || "-",
    },
    {
      title: "Karyawan",
      key: "employeeCount",
      width: 120,
      render: (_, row) => {
        const count = branchEmployeeCountMap.get(row._id) || 0;
        return count > 0 ? (
          <Tag color="blue">{count} orang</Tag>
        ) : (
          <Tag>0 orang</Tag>
        );
      },
    },
    {
      title: "Aksi",
      key: "actions",
      width: 180,
      render: (_, row) => (
        <Space size="small" wrap>
          <Button size="small" onClick={() => openEditBranch(row)}>
            Edit
          </Button>
          <Button size="small" danger onClick={() => handleDeleteBranch(row)}>
            Hapus
          </Button>
        </Space>
      ),
    },
  ];

  const employeeColumns: ColumnsType<EmployeeRow> = [
    {
      title: "ID Karyawan",
      dataIndex: "employeeCode",
      width: 130,
    },
    {
      title: "Nama",
      dataIndex: "name",
      ellipsis: true,
    },
    {
      title: "Cabang",
      key: "branch",
      render: (_, row) => row.branch?.name || row.branch?.branchCode || "-",
    },
    {
      title: "Tempat Lahir",
      dataIndex: "birthPlace",
      width: 140,
      render: (value) => value || "-",
    },
    {
      title: "Tanggal Lahir",
      dataIndex: "birthDate",
      width: 150,
      render: (value) => formatDate(value),
    },
    {
      title: "Agama",
      dataIndex: "religion",
      width: 110,
      render: (value) => value || "-",
    },
    {
      title: "Tanggal Masuk",
      dataIndex: "joinDate",
      width: 150,
      render: (value) => formatDate(value),
    },
    {
      title: "Wajah",
      key: "faceCount",
      width: 100,
      render: (_, row) => (
        <Tag color={row.faceDescriptors?.length ? "green" : "default"}>
          {row.faceDescriptors?.length || 0} sampel
        </Tag>
      ),
    },
    {
      title: "Aksi",
      key: "actions",
      width: 220,
      render: (_, row) => (
        <Space size="small" wrap>
          <Button size="small" onClick={() => openEditEmployee(row)}>
            Edit
          </Button>
          <Button size="small" onClick={() => openFaceModal(row)}>
            Train
          </Button>
          <Button size="small" danger onClick={() => handleDeleteEmployee(row)}>
            Hapus
          </Button>
        </Space>
      ),
    },
  ];

  const faceColumns: ColumnsType<EmployeeRow> = [
    {
      title: "ID Karyawan",
      dataIndex: "employeeCode",
      width: 130,
    },
    {
      title: "Nama",
      dataIndex: "name",
      ellipsis: true,
    },
    {
      title: "Cabang",
      key: "branch",
      render: (_, row) => row.branch?.name || row.branch?.branchCode || "-",
    },
    {
      title: "Jumlah Sampel",
      key: "count",
      width: 140,
      render: (_, row) => row.faceDescriptors?.length || 0,
    },
    {
      title: "Status",
      key: "status",
      width: 130,
      render: (_, row) =>
        row.faceDescriptors?.length ? (
          <Tag color="green">Siap</Tag>
        ) : (
          <Tag color="default">Belum ada</Tag>
        ),
    },
    {
      title: "Aksi",
      key: "actions",
      width: 220,
      render: (_, row) => (
        <Space size="small" wrap>
          <Button size="small" onClick={() => openFaceModal(row)}>
            Enroll
          </Button>
          <Button size="small" danger onClick={() => handleResetFaces(row)}>
            Reset Wajah
          </Button>
        </Space>
      ),
    },
  ];

  const reportColumns: ColumnsType<AttendanceRow> = [
    {
      title: "ID Karyawan",
      key: "employeeCode",
      width: 130,
      render: (_, row) => row.employee?.employeeCode || "-",
    },
    {
      title: "Nama",
      key: "employeeName",
      width: 180,
      render: (_, row) => row.employee?.name || "-",
    },
    {
      title: "ID Cabang",
      key: "branchCode",
      width: 120,
      render: (_, row) => row.branch?.branchCode || "-",
    },
    {
      title: "Cabang",
      key: "branchName",
      render: (_, row) => row.branch?.name || "-",
    },
    {
      title: "Kehadiran",
      dataIndex: "kehadiran",
      width: 170,
      render: (value) => formatDateTime(value),
    },
    {
      title: "Pulang",
      dataIndex: "pulang",
      width: 170,
      render: (value) => formatDateTime(value),
    },
    {
      title: "Catatan",
      dataIndex: "catatan",
      ellipsis: true,
      render: (value) => value || "-",
    },
  ];

  const requestColumns: ColumnsType<RequestRow> = [
    { title: "ID", dataIndex: "requestCode", width: 110 },
    {
      title: "Karyawan",
      key: "employee",
      width: 180,
      render: (_, row) =>
        `${row.employee?.employeeCode || "-"} - ${row.employee?.name || "-"}`,
    },
    {
      title: "Cabang",
      key: "branch",
      width: 160,
      render: (_, row) =>
        `${row.branch?.branchCode || "-"} - ${row.branch?.name || "-"}`,
    },
    { title: "Jenis", dataIndex: "type", width: 120 },
    {
      title: "Tanggal",
      dataIndex: "date",
      width: 140,
      render: (value) => formatDate(value),
    },
    {
      title: "Status",
      dataIndex: "status",
      width: 140,
      render: (value) => {
        const color =
          value === "Disetujui"
            ? "green"
            : value === "Menunggu"
              ? "gold"
              : "red";
        return <Tag color={color}>{value}</Tag>;
      },
    },
    {
      title: "Catatan",
      dataIndex: "note",
      ellipsis: true,
      render: (value) => value || "-",
    },
  ];

  const sectionTitle = sidebarItems.find(
    (item) => item.id === activeSection,
  )?.label;

  const requestTypeOptions = ["Izin", "Cuti", "Dinas Luar", "Terlambat"];
  const requestStatusOptions = ["Menunggu", "Disetujui", "Ditolak"];

  return (
    <div className="flex min-h-0 flex-1 bg-sky-50 text-left">
      <div className="flex min-h-0 flex-1 items-stretch flex-col lg:flex-row">
          <aside
            className="order-first h-full w-full overflow-hidden border-r border-[#08255c] bg-[#0b2f75] p-3 text-slate-100 transition-all duration-200 lg:sticky lg:top-0 lg:self-stretch lg:flex-none"
          style={{
            width: sidebarCollapsed ? 56 : 190,
            minWidth: sidebarCollapsed ? 56 : 190,
            maxWidth: sidebarCollapsed ? 56 : 190,
            flex: `0 0 ${sidebarCollapsed ? 56 : 190}px`,
          }}
        >
          <div className="mb-3 border-b border-white/10 pb-3">
            <div className="flex items-start justify-between gap-2 text-left">
              <div
                className={`min-w-0 flex-1 ${
                  sidebarCollapsed ? "lg:hidden" : ""
                }`}
              >
                <Typography.Title
                  level={5}
                  className="!mb-0 !text-sm !font-semibold !leading-tight !text-white"
                >
                  Superadmin
                </Typography.Title>
                  <Typography.Text className="block text-[11px] leading-tight text-blue-100/80">
                    Panel pengelolaan utama
                  </Typography.Text>
              </div>
              <Button
                size="small"
                type="text"
                className={`shrink-0 ${
                  sidebarCollapsed ? "mt-0 h-8 w-8 px-0" : "px-0"
                }`}
                onClick={() => setSidebarCollapsed((value) => !value)}
                aria-label={sidebarCollapsed ? "Buka sidebar" : "Tutup sidebar"}
              >
                {sidebarCollapsed ? ">" : "<"}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            {sidebarItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  title={item.label}
                  aria-label={item.label}
                    className={`group relative flex w-full rounded-r-2xl rounded-l-none border text-left transition-all duration-150 ${
                      active
                        ? "border-[#093697] bg-[#093697] text-white shadow-md shadow-[#093697]/20"
                        : "border-white/10 bg-transparent text-blue-100/80 hover:border-white/20 hover:bg-white/10 hover:text-white"
                    } ${
                      sidebarCollapsed
                        ? "min-h-[44px] items-center justify-center px-2 py-2"
                        : "min-h-[56px] items-start gap-2 px-3 py-2.5"
                  }`}
                >
                    <item.icon
                      active={active}
                      className={`shrink-0 ${
                        active ? "text-white" : "text-blue-100/70"
                      } ${sidebarCollapsed ? "h-5 w-5" : "mt-0.5 h-4 w-4"}`}
                    />
                  {!sidebarCollapsed && (
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <div className="font-semibold leading-tight text-sm">
                          {item.label}
                        </div>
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
                  {sidebarCollapsed && (
                    <span className="sr-only">{item.label}</span>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        <main className="min-w-0 flex-1 space-y-3 px-4 py-4 text-left sm:px-6 lg:flex-[1_1_0%] lg:px-8">
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 lg:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <Typography.Title level={3} className="!mb-1 !text-slate-900">
                  {sectionTitle}
                </Typography.Title>
                <Typography.Text className="text-slate-500">
                  Kelola data operasional cabang, karyawan, wajah, dan laporan
                  presensi dari satu tempat.
                </Typography.Text>
              </div>

              <Space wrap>
                {activeSection === "branches" && (
                  <Button type="primary" onClick={openCreateBranch}>
                    Tambah Cabang
                  </Button>
                )}
                {activeSection === "employees" && (
                  <Button type="primary" onClick={openCreateEmployee}>
                    Tambah Karyawan
                  </Button>
                )}
              </Space>
            </div>
          </div>

          {activeSection === "overview" && (
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 lg:p-5">
              <div className="grid gap-4 xl:grid-cols-2">
                <Card
                  size="small"
                  title="Ringkasan Cabang"
                  className="rounded-xl"
                >
                  <div className="rounded-lg border border-slate-200">
                    <Table
                      rowKey="_id"
                      size="small"
                      columns={branchColumns}
                      dataSource={filteredBranches}
                      pagination={{ pageSize, showSizeChanger: true }}
                      loading={loading}
                      scroll={{ x: 760 }}
                    />
                  </div>
                </Card>

                <Card
                  size="small"
                  title="Ringkasan Karyawan"
                  className="rounded-xl"
                >
                  <div className="rounded-lg border border-slate-200">
                    <Table
                      rowKey="_id"
                      size="small"
                      columns={employeeColumns}
                      dataSource={filteredEmployees}
                      pagination={{ pageSize, showSizeChanger: true }}
                      loading={loading}
                      scroll={{ x: 1200 }}
                    />
                  </div>
                </Card>
              </div>
            </div>
          )}

          {activeSection === "branches" && (
            <Card
              size="small"
              className="rounded-2xl shadow-sm ring-1 ring-slate-200"
              title="Data Cabang"
            >
              <div className="mb-3 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <Input.Search
                  allowClear
                  placeholder="Cari ID, nama cabang, alamat, no kantor"
                  className="w-full xl:max-w-xl"
                  value={branchSearch}
                  onChange={(e) => setBranchSearch(e.target.value)}
                />
                <Button onClick={openCreateBranch} type="primary">
                  Tambah Cabang
                </Button>
              </div>
              <Table
                rowKey="_id"
                size="small"
                columns={branchColumns}
                dataSource={filteredBranches}
                loading={loading}
                pagination={{ pageSize, showSizeChanger: true }}
                scroll={{ x: 760 }}
              />
            </Card>
          )}

          {activeSection === "employees" && (
            <Card
              size="small"
              className="rounded-2xl shadow-sm ring-1 ring-slate-200"
              title="Data Karyawan"
            >
              <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
                <Input.Search
                  allowClear
                  placeholder="Cari ID, nama, cabang, tempat lahir, agama"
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
                    label: `${branch.branchCode} - ${branch.name}`,
                  }))}
                />
                <div className="flex w-full justify-end lg:w-auto lg:ml-auto">
                  <Button type="primary" onClick={openCreateEmployee}>
                    Tambah Karyawan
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
                scroll={{ x: 1200 }}
              />
            </Card>
          )}

          {activeSection === "faces" && (
            <Card
              size="small"
              className="rounded-2xl shadow-sm ring-1 ring-slate-200"
              title="Train Data Wajah"
            >
              <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
                <Input.Search
                  allowClear
                  placeholder="Cari ID, nama, cabang"
                  className="w-full lg:min-w-[320px] lg:flex-1"
                  value={faceSearch}
                  onChange={(e) => setFaceSearch(e.target.value)}
                />
                <Select
                  allowClear
                  placeholder="Filter cabang"
                  className="w-full lg:w-[260px]"
                  value={faceBranchFilter || undefined}
                  onChange={(value) => setFaceBranchFilter(value || "")}
                  options={branches.map((branch) => ({
                    value: branch._id,
                    label: `${branch.branchCode} - ${branch.name}`,
                  }))}
                />
              </div>
              <Table
                rowKey="_id"
                size="small"
                columns={faceColumns}
                dataSource={filteredFaces}
                loading={loading}
                pagination={{ pageSize, showSizeChanger: true }}
                scroll={{ x: 860 }}
              />
            </Card>
          )}

          {activeSection === "reports" && (
            <Card
              size="small"
              className="rounded-2xl shadow-sm ring-1 ring-slate-200"
              title="Laporan Presensi"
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
                    label: `${branch.branchCode} - ${branch.name}`,
                  }))}
                />
                <Select
                  allowClear
                  placeholder="Status presensi"
                  className="w-full xl:w-[220px]"
                  value={reportStatusFilter || undefined}
                  onChange={(value) => setReportStatusFilter(value || "")}
                  options={[
                    { value: "open", label: "Belum pulang" },
                    { value: "closed", label: "Sudah pulang" },
                  ]}
                />
              </div>
              <Table
                rowKey="_id"
                size="small"
                columns={reportColumns}
                dataSource={filteredReports}
                loading={loading}
                pagination={{ pageSize, showSizeChanger: true }}
                scroll={{ x: 1100 }}
              />
            </Card>
          )}

          {activeSection === "requests" && (
            <Card
              size="small"
              className="rounded-2xl shadow-sm ring-1 ring-slate-200"
              title="Data Pengajuan"
            >
              <div className="mb-3 flex flex-col gap-3 xl:flex-row xl:flex-wrap xl:items-center">
                <Input.Search
                  allowClear
                  placeholder="Cari ID, karyawan, cabang, jenis, status"
                  className="w-full xl:min-w-[340px] xl:flex-1"
                  value={requestSearch}
                  onChange={(e) => setRequestSearch(e.target.value)}
                />
                <Select
                  allowClear
                  placeholder="Filter cabang"
                  className="w-full xl:w-[220px]"
                  value={requestBranchFilter || undefined}
                  onChange={(value) => setRequestBranchFilter(value || "")}
                  options={branches.map((branch) => ({
                    value: branch._id,
                    label: `${branch.branchCode} - ${branch.name}`,
                  }))}
                />
                <Select
                  allowClear
                  placeholder="Filter status"
                  className="w-full xl:w-[180px]"
                  value={requestStatusFilter || undefined}
                  onChange={(value) => setRequestStatusFilter(value || "")}
                  options={requestStatusOptions.map((status) => ({
                    value: status,
                    label: status,
                  }))}
                />
                <Select
                  allowClear
                  placeholder="Filter jenis"
                  className="w-full xl:w-[180px]"
                  value={requestTypeFilter || undefined}
                  onChange={(value) => setRequestTypeFilter(value || "")}
                  options={requestTypeOptions.map((type) => ({
                    value: type,
                    label: type,
                  }))}
                />
              </div>
              <Table
                rowKey="_id"
                size="small"
                columns={requestColumns}
                dataSource={filteredRequests}
                loading={loading}
                pagination={{ pageSize, showSizeChanger: true }}
                scroll={{ x: 760 }}
              />
            </Card>
          )}
        </main>
      </div>

      <Modal
        title={branchDeleteWarning.title}
        open={branchDeleteWarning.open}
        onCancel={() =>
          setBranchDeleteWarning((prev) => ({ ...prev, open: false }))
        }
        onOk={() =>
          setBranchDeleteWarning((prev) => ({ ...prev, open: false }))
        }
        okText="Mengerti"
        cancelButtonProps={{ style: { display: "none" } }}
        destroyOnClose
      >
        <p className="text-slate-600">{branchDeleteWarning.content}</p>
      </Modal>

      <Modal
        title={editingBranch ? "Edit Cabang" : "Tambah Cabang"}
        open={branchModalOpen}
        onCancel={closeBranchModal}
        onOk={() => branchForm.submit()}
        confirmLoading={saving}
        okText={editingBranch ? "Simpan Perubahan" : "Simpan"}
        cancelText="Batal"
        destroyOnClose
      >
        <Form
          form={branchForm}
          layout="vertical"
          id="branch-form"
          onFinish={handleSaveBranch}
          initialValues={emptyBranchForm}
        >
          {editingBranch && (
            <div className="mb-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
              ID Cabang otomatis:{" "}
              <span className="font-semibold">{editingBranch.branchCode}</span>
            </div>
          )}
          <Form.Item
            label="Nama Cabang"
            name="name"
            rules={[{ required: true, message: "Nama cabang wajib diisi" }]}
          >
            <Input placeholder="Contoh: Cabang Jakarta" />
          </Form.Item>
          <Form.Item label="Alamat" name="address">
            <Input.TextArea rows={3} placeholder="Alamat cabang" />
          </Form.Item>
          <Form.Item label="No Kantor" name="officePhone">
            <Input placeholder="Contoh: 021123456" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={editingEmployee ? "Edit Karyawan" : "Tambah Karyawan"}
        open={employeeModalOpen}
        onCancel={closeEmployeeModal}
        onOk={() => employeeForm.submit()}
        confirmLoading={saving}
        okText={editingEmployee ? "Simpan Perubahan" : "Simpan"}
        cancelText="Batal"
        destroyOnClose
        width={720}
      >
        <Form
          form={employeeForm}
          layout="vertical"
          id="employee-form"
          onFinish={handleSaveEmployee}
          initialValues={emptyEmployeeForm}
        >
          {editingEmployee && (
            <div className="mb-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
              ID Karyawan otomatis:{" "}
              <span className="font-semibold">
                {editingEmployee.employeeCode}
              </span>
            </div>
          )}
          <Form.Item
            label="Cabang"
            name="branch"
            rules={[{ required: true, message: "Cabang wajib dipilih" }]}
          >
            <Select
              placeholder="Pilih cabang"
              showSearch
              optionFilterProp="label"
              options={branches.map((branch) => ({
                value: branch._id,
                label: `${branch.branchCode} - ${branch.name}`,
              }))}
            />
          </Form.Item>
          <Form.Item
            label="Nama"
            name="name"
            rules={[{ required: true, message: "Nama wajib diisi" }]}
          >
            <Input placeholder="Nama karyawan" />
          </Form.Item>
          <Row gutter={12}>
            <Col xs={24} md={12}>
              <Form.Item label="Tempat Lahir" name="birthPlace">
                <Input placeholder="Tempat lahir" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Tanggal Lahir" name="birthDate">
                <Input type="date" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col xs={24} md={12}>
              <Form.Item label="Agama" name="religion">
                <Input placeholder="Agama" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Tanggal Masuk" name="joinDate">
                <Input type="date" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      <Modal
        title="Train Data Wajah"
        open={faceModalOpen}
        onCancel={closeFaceModal}
        onOk={handleTrainFaces}
        confirmLoading={faceBusy}
        okText="Simpan Train"
        cancelText="Tutup"
        destroyOnClose
        width={1100}
      >
        <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-xl border border-slate-200 p-3">
            <FaceDetector onDescriptor={(desc) => setLatestDescriptor(desc)} />
          </div>

          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-4">
              <Typography.Title level={5} className="!mb-1">
                {selectedEmployee?.employeeCode || "-"} -{" "}
                {selectedEmployee?.name || "-"}
              </Typography.Title>
              <Typography.Text className="text-slate-500">
                Cabang: {selectedEmployee?.branch?.name || "-"}
              </Typography.Text>
              <div className="mt-3 text-sm text-slate-600">
                Sampel tersimpan di database:{" "}
                <span className="font-semibold">
                  {selectedEmployee?.faceDescriptors?.length || 0}
                </span>
              </div>
              <div className="mt-1 text-sm text-slate-600">
                Sampel baru dalam modal:{" "}
                <span className="font-semibold">{capturedSamples.length}</span>
              </div>
            </div>

            <Alert
              type="info"
              showIcon
              message="Arahkan wajah ke kamera, tunggu status 'Wajah terdeteksi', lalu klik Tambah Sampel."
            />

            <Space wrap>
              <Button onClick={handleAddFaceSample}>Tambah Sampel</Button>
              <Button onClick={() => setCapturedSamples([])}>
                Kosongkan Sampel
              </Button>
              <Button
                danger
                onClick={() =>
                  selectedEmployee && handleResetFaces(selectedEmployee)
                }
              >
                Reset Wajah
              </Button>
            </Space>

            <div className="rounded-xl border border-dashed border-slate-300 p-4">
              <div className="mb-2 text-sm font-medium text-slate-700">
                Sampel baru
              </div>
              {capturedSamples.length ? (
                <div className="max-h-48 overflow-auto space-y-2">
                  {capturedSamples.map((_, index) => (
                    <div
                      key={`${index}-${capturedSamples.length}`}
                      className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600"
                    >
                      Sample #{index + 1}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-slate-500">
                  Belum ada sampel yang ditambahkan.
                </div>
              )}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
