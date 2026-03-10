import { auth } from '@/auth';
import sql from '../../utils/sql';

export default async function handler(req, res) {
  try {
    const session = await auth(req);
    if (!session?.user?.id) return res.status(401).json({ error: 'Unauthorized' });
    if (session.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });

    const { search = '', status = 'all' } = req.query;

    let query = `
      SELECT
        u.id,
        u.name,
        u.email,
        u.phone,
        r.vehicle_type,
        r.vehicle_model,
        r.vehicle_plate,
        r.license_number,
        r.years_experience,
        r.current_location_lat,
        r.current_location_lng,
        r.is_available,
        r.verification_status,
        r.rating,
        r.total_deliveries,
        r.created_at,
        r.updated_at
      FROM auth_users u
      LEFT JOIN rider_profiles r ON r.user_id = u.id
      WHERE u.role = 'rider'
    `;

    const params = [];

    if (search) {
      query += ' AND (u.name LIKE ? OR u.email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (status !== 'all') {
      query += ' AND r.verification_status = ?';
      params.push(status);
    }

    query += ' ORDER BY r.created_at DESC';

    const riders = await sql.query(query, params);

    return res.status(200).json(Array.isArray(riders) ? riders : []);
  } catch (err) {
    console.error('GET /api/admin/riders error:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
}
