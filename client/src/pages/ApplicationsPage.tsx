import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { getRole } from "../auth";

type Application = {
  id: number;
  company_name: string;
  position: string;
  status: "applied" | "interview" | "offer" | "rejected";
  followup_date: string | null;
};

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  useEffect(() => {
    async function loadApplications() {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("/api/applications", {
          headers: {Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setApplications(data);
      } catch (err) {
        if (err instanceof Error) setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadApplications();
  }, []);

  if (loading) return <p className="p-6">กำลังโหลด...</p>
  if (error) return <p className="p-6 text-red-600">{error}</p>;

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">ใบสมัครของฉัน</h1>
          <p className="text-sm text-slate-600">บทบาท: {getRole()}</p>
          {getRole() === "admin" && (
            <Link to="/admin" className="text-sm text-blue-600 hover:underline">จัดการผู้ใช้ →</Link>
          )}
        </div>
        <button onClick={handleLogout} className="px-3 py-1 border rounded hover:bg-slate-100">
          ออกจากระบบ
        </button>
      </div>
      {applications.length === 0 && (
        <p className="text-slate-500">ยังไม่มีใบสมัคร</p>
      )}
      <ul className="space-y-2">
        {applications.map((application) => (
          <li key={application.id} className="p-3 border rounded">
            <p className="font-semibold">{application.company_name}</p>
            <p>{application.position}</p>
            <p className="text-sm text-slate-600">สถานะ: {application.status}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}