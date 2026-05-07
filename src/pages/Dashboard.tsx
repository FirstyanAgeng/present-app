import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Dashboard: React.FC = () => {
  const [branches, setBranches] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);

  useEffect(()=>{
    axios.get('/api/branches').then(r=>setBranches(r.data)).catch(()=>{});
    axios.get('/api/employees').then(r=>setEmployees(r.data)).catch(()=>{});
    axios.get('/api/attendance/report').then(r=>setReports(r.data)).catch(()=>{});
  },[]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="mt-4 grid grid-cols-2 gap-6">
        <div className="p-4 border rounded">
          <h3 className="font-semibold">Cabang</h3>
          <ul>
            {branches.map(b=> <li key={b._id}>{b.name} - {b.address}</li>)}
          </ul>
        </div>
        <div className="p-4 border rounded">
          <h3 className="font-semibold">Karyawan</h3>
          <ul>
            {employees.map(e=> <li key={e._id}>{e.name} - {e.branch?.name || '—'}</li>)}
          </ul>
        </div>
      </div>

      <div className="mt-6 p-4 border rounded">
        <h3 className="font-semibold">Laporan Presensi (recent)</h3>
        <ul>
          {reports.map(r=> (
            <li key={r._id}>{r.employee?.name || '—'} — masuk: {r.masuk ? new Date(r.masuk).toLocaleString() : '-'} — pulang: {r.pulang ? new Date(r.pulang).toLocaleString() : '-'}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;
