import React, { useState, useEffect } from "react";
import FaceDetector from "../components/FaceDetector";
import axios from "axios";

const AdminDashboard: React.FC = () => {
  const [branches, setBranches] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  const [branchName, setBranchName] = useState("");
  const [branchAddress, setBranchAddress] = useState("");

  const [empName, setEmpName] = useState("");
  const [empBranch, setEmpBranch] = useState("");

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    const [b, e] = await Promise.all([
      axios
        .get("/api/branches")
        .then((r) => r.data)
        .catch(() => []),
      axios
        .get("/api/employees")
        .then((r) => r.data)
        .catch(() => []),
    ]);
    setBranches(b);
    setEmployees(e);
  };

  const addBranch = async (ev?: React.FormEvent) => {
    ev?.preventDefault();
    if (!branchName) return;
    await axios.post("/api/branches", {
      name: branchName,
      address: branchAddress,
    });
    setBranchName("");
    setBranchAddress("");
    fetchAll();
  };

  const addEmployee = async (ev?: React.FormEvent) => {
    ev?.preventDefault();
    if (!empName) return;
    await axios.post("/api/employees", {
      name: empName,
      branch: empBranch || undefined,
    });
    setEmpName("");
    setEmpBranch("");
    fetchAll();
  };

  // Enroll modal state
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<any | null>(null);
  const [latestDescriptor, setLatestDescriptor] = useState<number[] | null>(null);
  const [samples, setSamples] = useState<number[][]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const openEnroll = (emp: any) => {
    setSelectedEmp(emp);
    setSamples([]);
    setLatestDescriptor(null);
    setMsg(null);
    setEnrollOpen(true);
  };

  const closeEnroll = () => {
    setEnrollOpen(false);
    setSelectedEmp(null);
    setSamples([]);
    setLatestDescriptor(null);
    setMsg(null);
  };

  const captureSample = () => {
    if (!latestDescriptor) {
      setMsg("Tidak ada wajah terdeteksi saat ini");
      return;
    }
    // push copy
    setSamples((s) => [...s, Array.from(latestDescriptor)]);
    setMsg(`Captured sample #${samples.length + 1}`);
  };

  const autoCapture = async (count = 4, delay = 800) => {
    setBusy(true);
    setMsg("Auto capturing...");
    for (let i = 0; i < count; i++) {
      await new Promise((r) => setTimeout(r, delay));
      if (latestDescriptor) setSamples((s) => [...s, Array.from(latestDescriptor)]);
    }
    setBusy(false);
    setMsg(`Captured ${samples.length} samples`);
  };

  const sendTrain = async () => {
    if (!selectedEmp) return;
    if (!samples || samples.length === 0) {
      setMsg("Tidak ada sample untuk dikirim");
      return;
    }
    // validate length
    for (const d of samples) {
      if (!Array.isArray(d) || d.length < 120) {
        setMsg("Salah satu descriptor tidak valid (panjang != ~128)");
        return;
      }
    }
    try {
      setBusy(true);
      await axios.post('/api/faces/train', { employeeId: selectedEmp._id, descriptors: samples });
      setMsg('Descriptors terkirim dan disimpan.');
      setBusy(false);
      fetchAll();
    } catch (err: any) {
      setMsg('Error saat mengirim: ' + (err?.message || String(err)));
      setBusy(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Admin - Manage Data</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 border rounded">
          <h2 className="font-semibold mb-2">Tambah Cabang</h2>
          <form onSubmit={addBranch} className="space-y-2">
            <div>
              <label className="block text-sm">Nama</label>
              <input
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                className="w-full border p-2 rounded"
              />
            </div>
            <div>
              <label className="block text-sm">Alamat</label>
              <input
                value={branchAddress}
                onChange={(e) => setBranchAddress(e.target.value)}
                className="w-full border p-2 rounded"
              />
            </div>
            <button className="mt-2 px-4 py-2 bg-sky-600 text-white rounded">
              Simpan Cabang
            </button>
          </form>

          <div className="mt-4">
            <h3 className="font-medium">Daftar Cabang</h3>
            <ul className="mt-2 space-y-1">
              {branches.map((b) => (
                <li key={b._id} className="text-sm">
                  {b.name} — {b.address}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-4 border rounded">
          <h2 className="font-semibold mb-2">Tambah Karyawan</h2>
          <form onSubmit={addEmployee} className="space-y-2">
            <div>
              <label className="block text-sm">Nama</label>
              <input
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                className="w-full border p-2 rounded"
              />
            </div>
            <div>
              <label className="block text-sm">Cabang</label>
              <select
                value={empBranch}
                onChange={(e) => setEmpBranch(e.target.value)}
                className="w-full border p-2 rounded"
              >
                <option value="">-- pilih cabang --</option>
                {branches.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <button className="mt-2 px-4 py-2 bg-green-600 text-white rounded">
              Simpan Karyawan
            </button>
          </form>

          <div className="mt-4">
            <h3 className="font-medium">Daftar Karyawan</h3>
            <ul className="mt-2 space-y-1">
              {employees.map((e) => (
                <li key={e._id} className="text-sm flex items-center justify-between">
                  <div>{e.name} — {e.branch?.name || "-"}</div>
                  <div className="flex gap-2">
                    <button onClick={() => openEnroll(e)} className="px-2 py-1 bg-blue-500 text-white rounded text-sm">Enroll Wajah</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {enrollOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white w-11/12 md:w-2/3 lg:w-1/2 p-4 rounded shadow">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-lg font-semibold">Enroll Wajah — {selectedEmp?.name}</h2>
              <button onClick={closeEnroll} className="px-2 py-1 bg-gray-200 rounded">Tutup</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <FaceDetector onDescriptor={(d)=> setLatestDescriptor(d)} />
                <div className="mt-2 text-sm text-gray-600">Status: {msg || 'Siap'}</div>
              </div>
              <div>
                <div className="mb-2">
                  <div className="font-medium">Samples: {samples.length}</div>
                  <div className="text-xs text-gray-500">Ambil beberapa sample wajah untuk robust matching (3-6).</div>
                </div>
                <div className="flex gap-2 mb-2">
                  <button disabled={busy} onClick={captureSample} className="px-3 py-1 bg-sky-600 text-white rounded">Capture</button>
                  <button disabled={busy} onClick={()=>autoCapture(4,700)} className="px-3 py-1 bg-green-600 text-white rounded">Auto 4x</button>
                  <button disabled={busy||samples.length===0} onClick={sendTrain} className="px-3 py-1 bg-indigo-600 text-white rounded">Kirim & Simpan</button>
                </div>
                <div className="overflow-auto max-h-64 border p-2">
                  {samples.map((s, idx)=> (
                    <div key={idx} className="text-xs">#{idx+1}: {s.length} dims</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
