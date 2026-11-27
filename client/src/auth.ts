export function getRole(): string | null {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const payload = token.split(".")[1];
  const data = JSON.parse(atob(payload));
  return data.role;
}