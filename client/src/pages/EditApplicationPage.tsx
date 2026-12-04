import { useState, useEffect, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { apiFetch } from "../api";

type Company = {
  id: number;
  name: string;
};

export default function EditApplicationPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyId, setCompanyId] = useState("");
  const [position, setPosition] = useState("");
  const [followupDate, setFollowupDate] = useState("");
  const [status, setStatus] = useState("applied");
  const [appliedDate, setAppliedDate] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    async function loadCompanies() {
      try {
        const data = await apiFetch("/api/companies");
        setCompanies(data);
        const app = await apiFetch(`/api/applications/${id}`);
        setCompanyId(String(app.company_id));
        setPosition(app.position);
        setStatus(app.status);
        setFollowupDate(app.followup_date);
        setAppliedDate(app.applied_date ?? "");
        setNotes(app.notes ?? "");
      } catch (err) {
        if (err instanceof Error) setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadCompanies();
  }, [id]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch(`/api/applications/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          company_id: Number(companyId),
          position,
          status,
          followup_date: followupDate,
          applied_date: appliedDate || undefined,
          notes: notes || undefined,
        }),
      });
      navigate("/");
    } catch (err) {
      if (err instanceof Error) setError(err.message);
    }
  }

  return (
    <div className="max-w-sm mx-auto mt-10 p-6 border rounded">
      <h1 className="text-2xl font-bold mb-4">แก้ไขใบสมัคร</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        {loading ? (
          <p className="text-sm text-slate-600">กำลังโหลด</p>
        ) : companies.length === 0 ? (
          <p className="text-sm text-slate-600">
            ยังไม่มีบริษัท <Link to="/companies/new" className="text-blue-600 hover:underline">เพิ่มบริษัทก่อน</Link>
          </p>
        ) : (
        <select
          value={companyId}
          onChange={(e) => setCompanyId(e.target.value)}
          className="w-full p-2 border rounded"
          required
        >
          <option value="">-- เลือกบริษัท --</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
        )}
        <input
          placeholder="ตำแหน่ง เช่น Frontend Intern"
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          className="w-full p-2 border rounded"
          required
        />
        <select 
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="w-full p-2 border rounded"
        >

          <option value="applied">สมัครแล้ว</option>
          <option value="interview">ได้นัดสัมภาษณ์</option>
          <option value="offer">ได้รับข้อเสนอ</option>
          <option value="rejected">ไม่ผ่าน</option>
        </select>

        <label className="block text-sm text-slate-600">
          วันที่จะ follow up
          <input
            type="date"
            value={followupDate}
            onChange={(e) => setFollowupDate(e.target.value)}
            className="w-full p-2 border rounded mt-1 text-black"
            required
          />
        </label>

         <label className="block text-sm text-slate-600">
          วันที่สมัคร
          <input
            type="date"
            value={appliedDate}
            onChange={(e) => setAppliedDate(e.target.value)}
            className="w-full p-2 border rounded mt-1 text-black"
          />
        </label>
        <textarea 
        placeholder="โน้ต (ไม่บังคับ)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className="w-full p-2 border rounded"
        rows={3}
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