import { useState, useEffect } from "react";
import { Link } from "react-router";

type User = {
  id: number;
  email: string;
  role: "user" | "admin";
};

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([]);
   const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadUsers() {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("/api/admin/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setUsers(data);
      } catch (err) {
        if (err instanceof Error) setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadUsers();
  }, []);
  
   if (loading) return <p className="p-6">กำลังโหลด...</p>
  if (error) return <p className="p-6 text-red-600">{error}</p>;

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">จัดการผู้ใช้</h1>
        <Link to="/" className="text-blue-600 hover:underline">กลับหน้าใบสมัคร</Link>
      </div>
      <ul className="space-y-2">
        {users.map((user) => (
          <li key={user.id} className="p-3 border rounded flex justify-between">
            <span>{user.email}</span>
            <span className="text-sm text-slate-600">{user.role}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}