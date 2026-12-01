export async function apiFetch(url: string) {
  const token = localStorage.getItem("token");
  const res = await fetch(url, {
    headers: {Authorization: `Bearer ${token}` },
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/login";
    throw new Error("กรุณาเข้าสู่ระบบใหม่");
  }

  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง");
  }
  
  if (!res.ok) throw new Error(data.error);
  return data;
}