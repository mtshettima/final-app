'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/shared/StatsCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import useAuth from '@/utils/useAuth';
import {
  Users,
  Truck,
  Package,
  DollarSign,
  ArrowRight,
  ArrowUpRight,
  Activity,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const fetchAdminDashboard = async (token) => {
  if (!token) throw new Error('No authentication token');
  
  const response = await fetch('/api/admin/dashboard', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Failed to fetch dashboard data');
  }
  
  const data = await response.json();
  
  // Log the response for debugging
  console.log('Dashboard API Response:', data);
  
  // Ensure data has expected structure
  if (!data.success) {
    throw new Error(data.error || 'Invalid data format');
  }
  
  return data;
};

export default function AdminDashboard() {
  const { token, user } = useAuth();
  
  const {
    data,
    error,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => fetchAdminDashboard(token),
    enabled: !!token && user?.role === 'admin',
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  // Log the data for debugging
  console.log('Dashboard Component Data:', data);

  // Loading State
  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-secondary animate-pulse"></div>
              <div className="space-y-2">
                <div className="h-6 w-48 bg-secondary animate-pulse rounded"></div>
                <div className="h-4 w-64 bg-secondary/50 animate-pulse rounded"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          {/* Stats Grid Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-secondary/50 rounded-2xl animate-pulse"></div>
            ))}
          </div>

          {/* Charts Row Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <div className="h-64 bg-secondary/50 rounded-2xl animate-pulse"></div>
            <div className="h-64 bg-secondary/50 rounded-2xl animate-pulse"></div>
          </div>

          {/* Tables Row Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-80 bg-secondary/50 rounded-2xl animate-pulse"></div>
            <div className="h-80 bg-secondary/50 rounded-2xl animate-pulse"></div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Error State
  if (isError) {
    return (
      <DashboardLayout>
        <div className="bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-destructive" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
                  <p className="text-muted-foreground">Platform overview and management</p>
                </div>
              </div>
              <Button onClick={() => refetch()} variant="outline" size="sm">
                <Loader2 className="w-4 h-4 mr-2" />
                Retry
              </Button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          <Card className="border-destructive/20">
            <CardContent className="pt-6 text-center">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Failed to load dashboard</h3>
              <p className="text-muted-foreground mb-4">
                {error?.message || 'Unable to fetch dashboard data'}
              </p>
              <Button onClick={() => refetch()}>
                Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  // Check if user is admin
  if (user?.role !== 'admin') {
    return (
      <DashboardLayout>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          <Card className="border-warning/20">
            <CardContent className="pt-6 text-center">
              <AlertCircle className="w-12 h-12 text-warning mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Access Restricted</h3>
              <p className="text-muted-foreground mb-4">
                You don't have permission to access the admin dashboard.
              </p>
              <Button asChild>
                <Link href="/dashboard">Go to User Dashboard</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  // Extract data from API response
  const { stats, recentBookings = [], recentUsers = [] } = data || {};

  // Debug log
  console.log('Extracted Data:', {
    stats,
    recentBookings,
    recentUsers,
    statsKeys: stats ? Object.keys(stats) : 'No stats',
    bookingKeys: recentBookings[0] ? Object.keys(recentBookings[0]) : 'No bookings',
    userKeys: recentUsers[0] ? Object.keys(recentUsers[0]) : 'No users'
  });

  // Calculate totals from API data
  const totalUsers = stats?.totalUsers || stats?.total_users || 0;
  const totalRiders = stats?.totalRiders || stats?.total_riders || 0;
  const totalBookings = stats?.totalBookings || stats?.total_bookings || 0;
  const totalRevenue = stats?.totalRevenue || stats?.total_revenue || 0;

  // Use API data for recent bookings and users
  const recentBookingsData = recentBookings || [];
  const recentUsersData = recentUsers || [];

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
                <Activity className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
                <p className="text-muted-foreground">Platform overview and management</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => refetch()}
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        {/* Stats Grid - Show actual values */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Users"
            value={totalUsers.toLocaleString()}
            subtitle="+12% this month"
            icon={Users}
            variant="primary"
          />
          <StatsCard
            title="Active Riders"
            value={totalRiders.toLocaleString()}
            subtitle="+5 this week"
            icon={Truck}
            variant="success"
          />
          <StatsCard
            title="Total Bookings"
            value={totalBookings.toLocaleString()}
            subtitle="All time"
            icon={Package}
            variant="warning"
          />
          <StatsCard
            title="Revenue"
            value={`₦${parseFloat(totalRevenue).toLocaleString()}`}
            subtitle="+18% this month"
            icon={DollarSign}
            variant="success"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Revenue Chart */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">Revenue Overview</h3>
              <div className="flex items-center gap-2 text-sm text-success">
                <ArrowUpRight className="w-4 h-4" />
                <span>+18%</span>
              </div>
            </div>
            <div className="h-48 flex items-end justify-between gap-2">
              {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((month, i) => {
                const height = [60, 75, 45, 90, 80, 95][i];
                return (
                  <div key={month} className="flex-1 flex flex-col items-center gap-2">
                    <div
                      className="w-full gradient-primary rounded-t-lg transition-all duration-500"
                      style={{ height: `${height}%` }}
                    />
                    <span className="text-xs text-muted-foreground">{month}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bookings Status */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <h3 className="text-lg font-semibold text-foreground mb-6">Booking Status</h3>
            <div className="space-y-4">
              {[
                { label: 'Completed', count: totalBookings > 0 ? Math.round(totalBookings * 0.88) : 0, percentage: 88, color: 'bg-success' },
                { label: 'In Transit', count: totalBookings > 0 ? Math.round(totalBookings * 0.07) : 0, percentage: 7, color: 'bg-warning' },
                { label: 'Pending', count: totalBookings > 0 ? Math.round(totalBookings * 0.04) : 0, percentage: 4, color: 'bg-primary' },
                { label: 'Cancelled', count: totalBookings > 0 ? Math.round(totalBookings * 0.01) : 0, percentage: 1, color: 'bg-destructive' },
              ].map((item) => (
                <div key={item.label} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground font-medium">{item.label}</span>
                    <span className="text-muted-foreground">{item.count} ({item.percentage}%)</span>
                  </div>
                  <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all duration-500`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tables Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Bookings */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">Recent Bookings</h3>
              <Link
                href="/admin/bookings"
                className="text-primary text-sm font-medium hover:underline flex items-center gap-1"
              >
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="space-y-4">
              {recentBookingsData.length > 0 ? (
                recentBookingsData.map((booking) => (
                  <div
                    key={booking.id || booking.booking_id}
                    className="flex items-center justify-between p-4 bg-secondary/30 rounded-xl"
                  >
                    <div>
                      <p className="font-medium text-foreground">#{booking.booking_number}</p>
                      <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                        {booking.pickup_address}
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={booking.status} />
                      <p className="text-sm font-medium text-foreground mt-1">
                        ₦{parseFloat(booking.total_price_naira || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                  <p className="text-muted-foreground">No bookings yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Users */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">Recent Users</h3>
              <Link
                href="/admin/users"
                className="text-primary text-sm font-medium hover:underline flex items-center gap-1"
              >
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="space-y-4">
              {recentUsersData.length > 0 ? (
                recentUsersData.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-4 bg-secondary/30 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-primary font-semibold">
                          {user.name?.charAt(0) || 'U'}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{user.name || 'Unknown User'}</p>
                        <p className="text-sm text-muted-foreground">{user.email || 'No email'}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${
                      user.role === 'rider' 
                        ? 'bg-status-active-bg text-warning' 
                        : user.role === 'admin'
                        ? 'bg-status-pending-bg text-primary'
                        : 'bg-secondary text-muted-foreground'
                    }`}>
                      {user.role || 'customer'}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                  <p className="text-muted-foreground">No users yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}



// import { DashboardLayout } from '@/components/layout/DashboardLayout';
// import { StatsCard } from '@/components/shared/StatsCard';
// import { StatusBadge } from '@/components/shared/StatusBadge';
// import { mockBookings, mockUsers } from '@/data/mockData';
// import Link from 'next/link';


// import {
//   Users,
//   Truck,
//   Package,
//   DollarSign,
//   TrendingUp,
//   ArrowRight,
//   ArrowUpRight,
//   ArrowDownRight,
//   Activity,
// } from 'lucide-react';

// export default function AdminDashboard() {
//   const totalUsers = mockUsers.filter((u) => u.role === 'customer').length;
//   const totalRiders = mockUsers.filter((u) => u.role === 'rider').length;
//   const totalBookings = mockBookings.length;
//   const totalRevenue = mockBookings.reduce((sum, b) => sum + b.total_price_naira, 0);

//   const recentBookings = mockBookings.slice(0, 5);
//   const recentUsers = mockUsers.slice(0, 5);

//   return (
//     <DashboardLayout>
//       {/* Header */}
//       <div className="bg-card border-b border-border">
//         <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
//           <div className="flex items-center gap-4">
//             <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
//               <Activity className="w-6 h-6 text-primary-foreground" />
//             </div>
//             <div>
//               <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
//               <p className="text-muted-foreground">Platform overview and management</p>
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
//         {/* Stats Grid */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
//           <StatsCard
//             title="Total Users"
//             value={totalUsers.toLocaleString()}
//             subtitle="+12% this month"
//             icon={Users}
//             variant="primary"
//           />
//           <StatsCard
//             title="Active Riders"
//             value={totalRiders.toLocaleString()}
//             subtitle="+5 this week"
//             icon={Truck}
//             variant="success"
//           />
//           <StatsCard
//             title="Total Bookings"
//             value={totalBookings.toLocaleString()}
//             subtitle="All time"
//             icon={Package}
//             variant="warning"
//           />
//           <StatsCard
//             title="Revenue"
//             value={`₦${totalRevenue.toLocaleString()}`}
//             subtitle="+18% this month"
//             icon={DollarSign}
//             variant="success"
//           />
//         </div>

//         {/* Charts Row */}
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
//           {/* Revenue Chart */}
//           <div className="bg-card rounded-2xl border border-border p-6">
//             <div className="flex items-center justify-between mb-6">
//               <h3 className="text-lg font-semibold text-foreground">Revenue Overview</h3>
//               <div className="flex items-center gap-2 text-sm text-success">
//                 <ArrowUpRight className="w-4 h-4" />
//                 <span>+18%</span>
//               </div>
//             </div>
//             <div className="h-48 flex items-end justify-between gap-2">
//               {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((month, i) => {
//                 const height = [60, 75, 45, 90, 80, 95][i];
//                 return (
//                   <div key={month} className="flex-1 flex flex-col items-center gap-2">
//                     <div
//                       className="w-full gradient-primary rounded-t-lg transition-all duration-500"
//                       style={{ height: `${height}%` }}
//                     />
//                     <span className="text-xs text-muted-foreground">{month}</span>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>

//           {/* Bookings Status */}
//           <div className="bg-card rounded-2xl border border-border p-6">
//             <h3 className="text-lg font-semibold text-foreground mb-6">Booking Status</h3>
//             <div className="space-y-4">
//               {[
//                 { label: 'Completed', count: 1100, percentage: 88, color: 'bg-success' },
//                 { label: 'In Transit', count: 85, percentage: 7, color: 'bg-warning' },
//                 { label: 'Pending', count: 45, percentage: 4, color: 'bg-primary' },
//                 { label: 'Cancelled', count: 20, percentage: 1, color: 'bg-destructive' },
//               ].map((item) => (
//                 <div key={item.label} className="space-y-2">
//                   <div className="flex items-center justify-between text-sm">
//                     <span className="text-foreground font-medium">{item.label}</span>
//                     <span className="text-muted-foreground">{item.count} ({item.percentage}%)</span>
//                   </div>
//                   <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
//                     <div
//                       className={`h-full ${item.color} rounded-full transition-all duration-500`}
//                       style={{ width: `${item.percentage}%` }}
//                     />
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Tables Row */}
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
//           {/* Recent Bookings */}
//           <div className="bg-card rounded-2xl border border-border p-6">
//             <div className="flex items-center justify-between mb-6">
//               <h3 className="text-lg font-semibold text-foreground">Recent Bookings</h3>
//               <Link
//                 href="/admin/bookings"
//                 className="text-primary text-sm font-medium hover:underline flex items-center gap-1"
//               >
//                 View All <ArrowRight className="w-4 h-4" />
//               </Link>
//             </div>
//             <div className="space-y-4">
//               {recentBookings.map((booking) => (
//                 <div
//                   key={booking.id}
//                   className="flex items-center justify-between p-4 bg-secondary/30 rounded-xl"
//                 >
//                   <div>
//                     <p className="font-medium text-foreground">{booking.booking_number}</p>
//                     <p className="text-sm text-muted-foreground truncate max-w-[200px]">
//                       {booking.pickup_address}
//                     </p>
//                   </div>
//                   <div className="text-right">
//                     <StatusBadge status={booking.status} />
//                     <p className="text-sm font-medium text-foreground mt-1">
//                       ₦{booking.total_price_naira.toLocaleString()}
//                     </p>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Recent Users */}
//           <div className="bg-card rounded-2xl border border-border p-6">
//             <div className="flex items-center justify-between mb-6">
//               <h3 className="text-lg font-semibold text-foreground">Recent Users</h3>
//               <Link
//                 href="/admin/users"
//                 className="text-primary text-sm font-medium hover:underline flex items-center gap-1"
//               >
//                 View All <ArrowRight className="w-4 h-4" />
//               </Link>
//             </div>
//             <div className="space-y-4">
//               {recentUsers.map((user) => (
//                 <div
//                   key={user.id}
//                   className="flex items-center justify-between p-4 bg-secondary/30 rounded-xl"
//                 >
//                   <div className="flex items-center gap-3">
//                     <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
//                       <span className="text-primary font-semibold">
//                         {user.name.charAt(0)}
//                       </span>
//                     </div>
//                     <div>
//                       <p className="font-medium text-foreground">{user.name}</p>
//                       <p className="text-sm text-muted-foreground">{user.email}</p>
//                     </div>
//                   </div>
//                   <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${
//                     user.role === 'rider' 
//                       ? 'bg-status-active-bg text-warning' 
//                       : user.role === 'admin'
//                       ? 'bg-status-pending-bg text-primary'
//                       : 'bg-secondary text-muted-foreground'
//                   }`}>
//                     {user.role}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>
//     </DashboardLayout>
//   );
// }
