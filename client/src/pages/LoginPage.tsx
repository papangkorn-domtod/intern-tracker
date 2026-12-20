import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const timer = setTimeout(() => setSlow(true), 3000);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        return;
      }
      localStorage.setItem("token", data.token);
      navigate("/");
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง");
    } finally {
      setLoading(false);
      clearTimeout(timer);
      setSlow(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto mt-20 p-6 border rounded">
      <h1 className="text-2xl font-bold mb-4">เข้าสู่ระบบ</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input 
        type="email"
        placeholder="อีเมล"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full p-2 border rounded"
         />
         <input 
         type="password"
         placeholder="รหัสผ่าน"
         value={password}
         onChange={(e) => setPassword(e.target.value)}
         className="w-full p-2 border rounded"
          />
          {error && <p className="text-red-600">{error}</p>}
          {slow && (
            <p className="text-sm text-slate-600">
              กำลังปลุกเซิร์ฟเวอร์... ครั้งแรกอาจใช้เวลาถึง 1 นาที
            </p>
          )}
          <button type="submit" disabled={loading} className="w-full p-2 bg-slate-800 text-white rounded disabled:opacity-50">
            {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
          </button>
      </form>
      <p className="mt-4 text-sm text-center">
        ยังไม่มีบัญชี? <Link to="/register" className="text-blue-600 hover:underline">สมัครสมาชิก</Link>
      </p>
    </div>
  );
}