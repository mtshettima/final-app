// pages/api/admin/users.js
import sql from "../utils/sql";
import { auth } from "../../../auth";

export default async function handler(req, res) {
  try {
    const session = await auth(req);
    if (!session?.user?.id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const userId = session.user.id;

    // Ensure admin
    const [adminRow] = await sql.query`
      SELECT role FROM auth_users WHERE id = ${userId} LIMIT 1
    `;
    if (!adminRow || adminRow.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }

    const { search = "", role = "all" } = req.query;

    const users = await sql.query`
      SELECT
        u.id,
        u.name,
        u.email,
        u.phone,
        u.role,
        u.created_at,
        u.is_verified
      FROM auth_users u
      WHERE
        (${search} = "" 
          OR u.name LIKE ${"%" + search + "%"}
          OR u.email LIKE ${"%" + search + "%"})
        AND (${role} = "all" OR u.role = ${role})
      ORDER BY u.created_at DESC
    `;

    return res.status(200).json(users);
  } catch (err) {
    console.error("GET /api/admin/users error:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}
