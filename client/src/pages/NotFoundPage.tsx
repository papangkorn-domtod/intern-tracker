import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 text-center">
      <h1 className="text-2xl font-bold">404 ไม่พบหน้านี้</h1>
      <p className="text-slate-600 mt-2">ลิงก์อาจผิด หรือหน้านี้ไม่มีอยู่จริง</p>
      <Link to="/" className="inline-block mt-4 text-blue-600 hover:underline">
      กลับหน้าแรก
      </Link>
    </div>
  );
}