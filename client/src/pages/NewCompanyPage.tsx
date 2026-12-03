import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { apiFetch } from "../api";

export default function NewCompanyPage() {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch("/api/companies", {
        method: "POST",
        body: JSON.stringify({ name }),
      });
      navigate("/applications/new");
    } catch (err) {
      if (err instanceof Error) setError(err.message);
    }
  }

  return (
    <div className="max-w-sm mx-auto mt-10 p-6 border rounded">
      <h1 className="text-2xl font-bold mb-4">เพิ่มบริษัท</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          placeholder="ชื่อบริษัท เช่น LINE MAN"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full p-2 border rounded"
          required
        />
        {error && <p className="text-red-600">{error}</p>}
        <button type="submit" className="w-full p-2 bg-slate-800 text-white rounded">
          บันทึก
        </button>
      </form>
      <Link to="/" className="block mt-4 text-sm text-center text-blue-600 hover:underline">
        ยกเลิก
      </Link>
    </div>
  );
}