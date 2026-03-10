export async function fetchAdminUsers({ token, search, role }) {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (role) params.append("role", role);

  const res = await fetch(`/api/admin/users?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to load users");
  }

  return res.json();
}
