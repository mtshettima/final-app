// lib/api/earnings.js
export async function fetchEarnings(token) {
  const res = await fetch(`/api/earnings`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.error || "Failed to fetch earnings");
  }

  return res.json();
}
