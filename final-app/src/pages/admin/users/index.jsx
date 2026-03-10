'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import useAuth from '@/utils/useAuth';
import { fetchAdminUsers } from '@/lib/api/adminUsers';
import {
  Users,
  Search,
  Filter,
  MoreVertical,
  Mail,
  Phone,
  Calendar,
  UserPlus,
  Ban,
  CheckCircle,
  Trash2,
} from 'lucide-react';

export default function AdminUsers() {
  const { token } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users', searchQuery, roleFilter],
    queryFn: () =>
      fetchAdminUsers({
        token,
        search: searchQuery,
        role: roleFilter,
      }),
    enabled: !!token,
  });

  const handleAction = (action, userName) => {
    toast.success(`${action} action performed for ${userName}`);
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">User Management</h1>
              <p className="text-muted-foreground">{users.length} total users</p>
            </div>
            <Button variant="hero">
              <UserPlus className="w-4 h-4" />
              Add User
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-card rounded-2xl border border-border p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              {['all', 'customer', 'rider', 'admin'].map((role) => (
                <Button
                  key={role}
                  variant={roleFilter === role ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setRoleFilter(role)}
                  className="capitalize"
                >
                  {role}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase">User</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase">Contact</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase">Role</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase">Joined</th>
                  <th className="px-6 py-4 text-right text-xs font-medium text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-primary font-semibold">
                            {user.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{user.name}</p>
                          <p className="text-sm text-muted-foreground">ID: {user.id}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Mail className="w-4 h-4" />
                          {user.email}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Phone className="w-4 h-4" />
                          {user.phone || 'Not provided'}
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex px-3 py-1 rounded-full text-xs font-medium capitalize bg-secondary text-muted-foreground">
                        {user.role}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-success" />
                        <span className="text-sm text-success">Active</span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        {new Date(user.created_at).toLocaleDateString()}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => handleAction('Ban', user.name)}
                      >
                        <Ban className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {isLoading && (
              <div className="p-6 text-muted-foreground">Loading users…</div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}


// import { useState } from 'react';
// import { DashboardLayout } from '@/components/layout/DashboardLayout';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { mockUsers } from '@/data/mockData';
// import { toast } from 'sonner';
// import {
//   Users,
//   Search,
//   Filter,
//   MoreVertical,
//   Mail,
//   Phone,
//   Calendar,
//   UserPlus,
//   Ban,
//   CheckCircle,
//   Trash2,
// } from 'lucide-react';

// export default function AdminUsers() {
//   const [searchQuery, setSearchQuery] = useState('');
//   const [roleFilter, setRoleFilter] = useState('all');

//   const filteredUsers = mockUsers.filter((user) => {
//     const matchesSearch =
//       user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       user.email.toLowerCase().includes(searchQuery.toLowerCase());
//     const matchesRole = roleFilter === 'all' || user.role === roleFilter;
//     return matchesSearch && matchesRole;
//   });

//   const handleAction = (action, userName) => {
//     toast.success(`${action} action performed for ${userName}`);
//   };

//   return (
//     <DashboardLayout>
//       {/* Header */}
//       <div className="bg-card border-b border-border">
//         <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//             <div>
//               <h1 className="text-2xl font-bold text-foreground">User Management</h1>
//               <p className="text-muted-foreground">{mockUsers.length} total users</p>
//             </div>
//             <Button variant="hero">
//               <UserPlus className="w-4 h-4" />
//               Add User
//             </Button>
//           </div>
//         </div>
//       </div>

//       <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
//         {/* Filters */}
//         <div className="bg-card rounded-2xl border border-border p-4 mb-6">
//           <div className="flex flex-col sm:flex-row gap-4">
//             <div className="flex-1 relative">
//               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
//               <Input
//                 placeholder="Search users..."
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 className="pl-10"
//               />
//             </div>
//             <div className="flex gap-2">
//               {['all', 'customer', 'rider', 'admin'].map((role) => (
//                 <Button
//                   key={role}
//                   variant={roleFilter === role ? 'default' : 'outline'}
//                   size="sm"
//                   onClick={() => setRoleFilter(role)}
//                   className="capitalize"
//                 >
//                   {role}
//                 </Button>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Users Table */}
//         <div className="bg-card rounded-2xl border border-border overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-secondary/50">
//                 <tr>
//                   <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
//                     User
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
//                     Contact
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
//                     Role
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
//                     Status
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
//                     Joined
//                   </th>
//                   <th className="px-6 py-4 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
//                     Actions
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-border">
//                 {filteredUsers.map((user) => (
//                   <tr key={user.id} className="hover:bg-secondary/30 transition-colors">
//                     <td className="px-6 py-4">
//                       <div className="flex items-center gap-3">
//                         <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
//                           <span className="text-primary font-semibold">
//                             {user.name.charAt(0)}
//                           </span>
//                         </div>
//                         <div>
//                           <p className="font-medium text-foreground">{user.name}</p>
//                           <p className="text-sm text-muted-foreground">ID: {user.id}</p>
//                         </div>
//                       </div>
//                     </td>
//                     <td className="px-6 py-4">
//                       <div className="space-y-1">
//                         <div className="flex items-center gap-2 text-sm text-muted-foreground">
//                           <Mail className="w-4 h-4" />
//                           {user.email}
//                         </div>
//                         <div className="flex items-center gap-2 text-sm text-muted-foreground">
//                           <Phone className="w-4 h-4" />
//                           {user.phone || 'Not provided'}
//                         </div>
//                       </div>
//                     </td>
//                     <td className="px-6 py-4">
//                       <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium capitalize ${
//                         user.role === 'rider'
//                           ? 'bg-status-active-bg text-warning'
//                           : user.role === 'admin'
//                           ? 'bg-status-pending-bg text-primary'
//                           : 'bg-secondary text-muted-foreground'
//                       }`}>
//                         {user.role}
//                       </span>
//                     </td>
//                     <td className="px-6 py-4">
//                       <div className="flex items-center gap-2">
//                         <CheckCircle className="w-4 h-4 text-success" />
//                         <span className="text-sm text-success">Active</span>
//                       </div>
//                     </td>
//                     <td className="px-6 py-4">
//                       <div className="flex items-center gap-2 text-sm text-muted-foreground">
//                         <Calendar className="w-4 h-4" />
//                         {new Date(user.created_at).toLocaleDateString()}
//                       </div>
//                     </td>
//                     <td className="px-6 py-4">
//                       <div className="flex items-center justify-end gap-2">
//                         <Button
//                           variant="ghost"
//                           size="sm"
//                           onClick={() => handleAction('Edit', user.name)}
//                         >
//                           Edit
//                         </Button>
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           className="text-destructive hover:text-destructive"
//                           onClick={() => handleAction('Ban', user.name)}
//                         >
//                           <Ban className="w-4 h-4" />
//                         </Button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </div>
//     </DashboardLayout>
//   );
// }
