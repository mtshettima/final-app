// pages/api/admin/bookings.js
import { auth } from "@/auth";
import sql from "../utils/sql";

export default async function handler(req, res) {
  try {
    if (req.method !== "GET") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    /* -----------------------------
       AUTH CHECK
    ----------------------------- */
    const session = await auth(req);
    if (!session?.user?.id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Admin check
    if (session.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }

    const { search = "", status = "all" } = req.query;

    /* -----------------------------
       FETCH BOOKINGS
    ----------------------------- */
    const bookings = await sql.query`
      SELECT
        b.booking_id            AS id,
        b.booking_number,
        b.status,
        b.pickup_address,
        b.delivery_address,
        b.distance_km,
        b.total_price_naira,
        b.payment_status,
        b.payment_method,
        b.created_at,

        -- customer info
        cu.name                 AS customer_name,
        cu.phone                AS customer_phone,

        -- rider info
        ru.name                 AS rider_name,
        ru.phone                AS rider_phone

      FROM bookings b
      LEFT JOIN auth_users cu ON cu.id = b.customer_id
      LEFT JOIN auth_users ru ON ru.id = b.rider_id
      WHERE (${search} = ""
        OR b.booking_number LIKE ${"%" + search + "%"}
        OR b.pickup_address LIKE ${"%" + search + "%"}
        OR b.delivery_address LIKE ${"%" + search + "%"})
        AND (${status} = "all" OR b.status = ${status})
      ORDER BY b.created_at DESC
    `;

    /* -----------------------------
       RESPONSE
    ----------------------------- */
    return res.status(200).json(Array.isArray(bookings) ? bookings : []);
  } catch (err) {
    console.error("/api/admin/bookings error:", err);
    return res.status(500).json({
      error: "Internal Server Error",
      details: err.message,
    });
  }
}
