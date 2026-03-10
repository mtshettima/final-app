// pages/api/admin/riders/[id]/verify.js
import { auth } from '@/auth';
import sql from '@/pages/api/utils/sql';

export default async function handler(req, res) {
  try {
    // Method check
    if (req.method !== 'PATCH') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    // Authentication
    const session = await auth(req);
    if (!session?.user?.id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const adminId = session.user.id;

    // Authorization - Check if user is admin
    const [adminRow] = await sql.query`
      SELECT role FROM auth_users WHERE id = ${adminId} LIMIT 1
    `;
    
    if (!adminRow || adminRow.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Get rider ID from query params
    const { id } = req.query;
    const { action, verificationNotes } = req.body;

    // Validate input
    if (!id || !action) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'Invalid action. Use "approve" or "reject"' });
    }

    const verificationStatus = action === 'approve' ? 'verified' : 'rejected';

    // First, check if the user exists and is a rider
    const [userCheck] = await sql.query`
      SELECT id, name, email, role, is_verified 
      FROM auth_users 
      WHERE id = ${parseInt(id)} 
      LIMIT 1
    `;

    if (!userCheck) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (userCheck.role !== 'rider') {
      return res.status(400).json({ error: 'User is not a rider' });
    }

    // Check if rider profile exists
    const [existingProfile] = await sql.query`
      SELECT user_id, verification_status 
      FROM rider_profiles 
      WHERE user_id = ${parseInt(id)} 
      LIMIT 1
    `;

    // Start transaction for atomic updates
    await sql.query`START TRANSACTION`;

    try {
      if (existingProfile) {
        // Update existing rider profile
        await sql.query`
          UPDATE rider_profiles 
          SET 
            verification_status = ${verificationStatus},
            updated_at = NOW()
          WHERE user_id = ${parseInt(id)}
        `;
      } else {
        // Create new rider profile with verification status
        // Note: This should rarely happen as profile should be created during rider registration
        await sql.query`
          INSERT INTO rider_profiles (
            user_id, 
            verification_status,
            vehicle_type,
            vehicle_model,
            vehicle_plate,
            license_number,
            years_experience,
            current_location_lat,
            current_location_lng,
            is_available,
            rating,
            total_deliveries,
            created_at,
            updated_at
          ) VALUES (
            ${parseInt(id)},
            ${verificationStatus},
            ${'unknown'},  // Default values since we don't have them
            ${'unknown'},
            ${'UNKNOWN' + Date.now()},  // Generate unique placeholder
            ${'UNKNOWN' + Date.now()},  // Generate unique placeholder
            ${0},
            ${0.00000000},
            ${0.00000000},
            ${0},
            ${0.00},
            ${0},
            NOW(),
            NOW()
          )
        `;
      }

      // Update user verification status
      const isVerified = action === 'approve' ? 1 : 0;
      await sql.query`
        UPDATE auth_users 
        SET 
          is_verified = ${isVerified},
          updated_at = NOW()
        WHERE id = ${parseInt(id)}
      `;

      // Optional: Create verification audit log
      if (process.env.LOG_VERIFICATIONS === 'true') {
        await sql.query`
          INSERT INTO verification_logs (
            rider_id,
            admin_id,
            action,
            previous_status,
            new_status,
            notes,
            created_at
          ) VALUES (
            ${parseInt(id)},
            ${adminId},
            ${action},
            ${existingProfile?.verification_status || 'pending'},
            ${verificationStatus},
            ${verificationNotes || null},
            NOW()
          )
        `;
      }

      // Commit transaction
      await sql.query`COMMIT`;

      // Return updated rider data
      const [updatedRider] = await sql.query`
        SELECT 
          u.id,
          u.name,
          u.email,
          u.phone,
          u.role,
          u.is_verified,
          u.created_at as user_created_at,
          u.updated_at as user_updated_at,
          r.verification_status,
          r.vehicle_type,
          r.vehicle_model,
          r.vehicle_plate,
          r.license_number,
          r.years_experience,
          r.current_location_lat,
          r.current_location_lng,
          r.is_available,
          r.rating,
          r.total_deliveries,
          r.created_at as profile_created_at,
          r.updated_at as profile_updated_at
        FROM auth_users u
        LEFT JOIN rider_profiles r ON u.id = r.user_id
        WHERE u.id = ${parseInt(id)}
        LIMIT 1
      `;

      return res.status(200).json({
        success: true,
        message: `Rider ${verificationStatus} successfully`,
        action: action,
        verificationStatus: verificationStatus,
        rider: updatedRider
      });

    } catch (transactionErr) {
      // Rollback on error
      await sql.query`ROLLBACK`;
      throw transactionErr;
    }

  } catch (err) {
    console.error('PATCH /api/admin/riders/[id]/verify error:', err);
    
    // Handle specific SQL errors
    if (err.code === 'ER_DUP_ENTRY') {
      if (err.message.includes('vehicle_plate')) {
        return res.status(400).json({ 
          error: 'Duplicate vehicle plate',
          details: 'The vehicle plate already exists in the system' 
        });
      }
      if (err.message.includes('license_number')) {
        return res.status(400).json({ 
          error: 'Duplicate license number',
          details: 'The license number already exists in the system' 
        });
      }
    }
    
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(404).json({ 
        error: 'User not found',
        details: 'The specified user does not exist in auth_users table' 
      });
    }

    if (err.code === 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD') {
      return res.status(400).json({ 
        error: 'Invalid data type',
        details: 'One of the provided values has an incorrect format' 
      });
    }

    return res.status(500).json({ 
      error: 'Internal Server Error',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
}