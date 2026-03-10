// lib/api/bookings.js
export async function fetchRiderDeliveries(token) {
  if (!token) return [];

  try {
    const res = await fetch('/api/bookings', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json();
      console.error('Failed to fetch deliveries:', errorData);
      return [];
    }

    const data = await res.json();

    // Ensure we return an array (empty if no bookings)
    return Array.isArray(data.bookings) ? data.bookings : [];
  } catch (err) {
    console.error('Error fetching deliveries:', err);
    return [];
  }
}


export async function updateDeliveryStatus({ id, status, token }) {
  const res = await fetch(`/api/bookings/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.error || 'Failed to update delivery');
  }

  return res.json();
}
