import { useState, type FormEvent } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: {"Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error);
      return;
    }
    setToken(data.token);
    localStorage.setItem("token", data.token);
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
          <button type="submit" className="w-full p-2 bg-slate-800 text-white rounded">
            เข้าสู่ระบบ
          </button>
      </form>
      {token && <p className="mt-4 text-sm break-all">token: {token}</p>}
    </div>
  );
}