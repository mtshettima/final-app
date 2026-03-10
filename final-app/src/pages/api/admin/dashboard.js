// pages/api/admin/dashboard.js
import { auth } from '@/auth';
import sql from '../utils/sql';

export default async function handler(req, res) {
  try {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const session = await auth(req);
    if (!session?.user?.id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (session.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    console.log('Admin dashboard request from user:', session.user.id);

    // ---- Stats ----
    // Check the actual structure returned by sql.query
    const usersResult = await sql.query`
      SELECT COUNT(*) as total_users FROM auth_users WHERE role = 'customer'
    `;
    console.log('Users result structure:', usersResult);
    
    // Access the data based on your SQL library's return structure
    // Common patterns: [rows, fields] or [[rows], fields] or just rows
    const totalUsers = Array.isArray(usersResult) 
      ? (usersResult[0]?.[0]?.total_users || usersResult[0]?.total_users || 0)
      : 0;

    const ridersResult = await sql.query`
      SELECT COUNT(*) as total_riders FROM auth_users WHERE role = 'rider'
    `;
    const totalRiders = Array.isArray(ridersResult)
      ? (ridersResult[0]?.[0]?.total_riders || ridersResult[0]?.total_riders || 0)
      : 0;

    const bookingsResult = await sql.query`
      SELECT 
        COUNT(*) as total_bookings,
        COALESCE(SUM(total_price_naira), 0) as total_revenue
      FROM bookings
    `;
    
    const bookingsData = Array.isArray(bookingsResult)
      ? (bookingsResult[0]?.[0] || bookingsResult[0] || {})
      : {};
    
    const totalBookings = bookingsData.total_bookings || 0;
    const totalRevenue = bookingsData.total_revenue || 0;

    console.log('Stats calculated:', { totalUsers, totalRiders, totalBookings, totalRevenue });

    // ---- Recent Bookings ----
    const bookingsQueryResult = await sql.query`
      SELECT
       booking_id,
        booking_number,
        pickup_address,
        status,
        total_price_naira,
        created_at
      FROM bookings
      ORDER BY created_at DESC
      LIMIT 5
    `;
    
    console.log('Bookings query result structure:', bookingsQueryResult);
    
    // Extract bookings array from the query result
    let recentBookingsRaw = [];
    if (Array.isArray(bookingsQueryResult)) {
      // Try different possible structures
      if (Array.isArray(bookingsQueryResult[0])) {
        recentBookingsRaw = bookingsQueryResult[0]; // [[rows], fields]
      } else if (bookingsQueryResult.length > 0 && typeof bookingsQueryResult[0] === 'object') {
        recentBookingsRaw = bookingsQueryResult; // [rows]
      } else if (bookingsQueryResult[0] && typeof bookingsQueryResult[0] === 'object') {
        recentBookingsRaw = [bookingsQueryResult[0]]; // Single row
      }
    }
    
    console.log('Recent bookings raw data:', recentBookingsRaw);

    // Transform data to match component expectations
    const recentBookings = recentBookingsRaw.map(booking => ({
      id: booking.booking_id || booking.id,
      booking_number: booking.booking_number,
      pickup_address: booking.pickup_address,
      status: booking.status,
      total_price_naira: booking.total_price_naira,
      created_at: booking.created_at
    }));

    // ---- Recent Users ----
    const usersQueryResult = await sql.query`
      SELECT
        id,
        name,
        email,
        role,
        created_at
      FROM auth_users
      ORDER BY created_at DESC
      LIMIT 5
    `;
    
    console.log('Users query result structure:', usersQueryResult);
    
    // Extract users array from the query result
    let recentUsers = [];
    if (Array.isArray(usersQueryResult)) {
      if (Array.isArray(usersQueryResult[0])) {
        recentUsers = usersQueryResult[0]; // [[rows], fields]
      } else if (usersQueryResult.length > 0 && typeof usersQueryResult[0] === 'object') {
        recentUsers = usersQueryResult; // [rows]
      } else if (usersQueryResult[0] && typeof usersQueryResult[0] === 'object') {
        recentUsers = [usersQueryResult[0]]; // Single row
      }
    }

    console.log('Recent users data:', recentUsers);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalRiders,
        totalBookings,
        totalRevenue,
      },
      recentBookings,
      recentUsers,
    });
  } catch (err) {
    console.error('GET /api/admin/dashboard error:', err);
    console.error('Error details:', {
      message: err.message,
      stack: err.stack,
      sqlError: err.sqlMessage
    });
    
    return res.status(500).json({ 
      success: false,
      error: 'Internal Server Error',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
}