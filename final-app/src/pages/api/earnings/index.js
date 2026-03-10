// pages/api/earnings/index.js
import sql from "../utils/sql";
import { auth } from "@/auth";

export default async function handler(req, res) {
  try {
    const session = await auth(req);
    if (!session?.user?.id) return res.status(401).json({ error: "Unauthorized" });
    const userId = session.user.id;

    // Get rider role
    const [userRow] = await sql.query`
      SELECT role FROM auth_users WHERE id = ${userId} LIMIT 1
    `;
    if (!userRow) return res.status(404).json({ error: "User not found" });
    if (userRow.role !== "rider") return res.status(403).json({ error: "Forbidden" });

    // Fetch all bookings for this rider
    const bookings = await sql.query`
      SELECT 
        b.booking_id,
        b.total_price_naira AS amount,
        b.payment_status,
        b.payment_method,
        b.status,
        b.created_at AS date,
        c.name AS customer_name,
        c.phone AS customer_phone
      FROM bookings b
      LEFT JOIN auth_users c ON b.customer_id = c.id
      WHERE b.rider_id = ${userId}
      ORDER BY b.created_at DESC
    `;

    return res.status(200).json(bookings);
  } catch (err) {
    console.error("/api/earnings error:", err);
    return res.status(500).json({ error: "Internal Server Error", details: err.message });
  }
}
