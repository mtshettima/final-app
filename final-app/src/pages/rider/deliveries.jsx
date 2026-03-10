'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Clock, 
  CheckCircle, 
  Truck, 
  Package, 
  MapPin, 
  ArrowRight, 
  DollarSign,
  User,
  Phone,
  Calendar,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Filter,
  Shield,
  BadgePercent
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import useAuth from '@/utils/useAuth';
import { fetchRiderDeliveries, updateDeliveryStatus } from '@/lib/api/bookings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from 'next/link';

const confirmPayment = async (id, token) => {
  const res = await fetch(`/api/bookings/${id}/payment`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error || 'Failed to confirm payment');
  }
  return res.json();
};

const DeliveryCard = ({ delivery, loading, onUpdate, onConfirmPayment, completed }) => {
  const router = useRouter();
  const {
    id,
    booking_number,
    status,
    payment_status,
    payment_method,
    pickup_address,
    delivery_address,
    customer_name,
    customer_phone,
    package_description,
    package_weight,
    package_type,
    total_price_naira,
    created_at,
    estimated_delivery
  } = delivery;

  const statusColors = {
    pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
    accepted: "bg-blue-100 text-blue-800 border-blue-200",
    in_transit: "bg-purple-100 text-purple-800 border-purple-200",
    delivered: payment_status === 'paid' ? "bg-green-100 text-green-800 border-green-200" : "bg-orange-100 text-orange-800 border-orange-200",
    cancelled: "bg-red-100 text-red-800 border-red-200",
    rejected: "bg-gray-100 text-gray-800 border-gray-200"
  };

  const statusLabels = {
    pending: "Pending",
    accepted: "Accepted",
    in_transit: "In Transit",
    delivered: payment_status === 'paid' ? "Delivered & Paid" : "Delivered - Awaiting Payment",
    cancelled: "Cancelled",
    rejected: "Rejected"
  };

  const isPaymentNeeded = status === 'delivered' && payment_method === 'cash' && payment_status !== 'paid';

  return (
    <Card 
      className="hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => router.push(`/bookings/${id}`)}
    >
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          {/* Left Section */}
          <div className="flex-1 space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Badge className={`${statusColors[status] || 'bg-secondary'} border capitalize`}>
                    {statusLabels[status] || status}
                  </Badge>
                  <span className="font-mono text-sm font-medium text-muted-foreground">
                    #{booking_number || id}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  {package_description || 'Package Delivery'}
                </h3>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-foreground">
                  ₦{Number(total_price_naira).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground capitalize">
                  {payment_method?.replace('_', ' ') || 'Payment'}
                </p>
              </div>
            </div>

            {/* Route */}
            <div className="bg-secondary/30 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-sm mb-1">Delivery Route</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-success"></div>
                      <p className="text-sm">{pickup_address}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <ArrowRight className="w-4 h-4 text-muted-foreground ml-0.5" />
                      <div className="flex-1 border-l-2 border-dashed border-muted pl-4 ml-1">
                        <div className="w-2 h-2 rounded-full bg-primary ml-[-7px]"></div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                      <p className="text-sm">{delivery_address}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer & Package Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Customer</span>
                </div>
                <p className="text-foreground font-medium">{customer_name}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="w-3 h-3" />
                  {customer_phone}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Package Details</span>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="capitalize">
                    {package_type || 'Standard'}
                  </Badge>
                  {package_weight && (
                    <span className="text-sm text-muted-foreground">
                      {package_weight}kg
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Section - Actions */}
          {!completed && (
            <div className="md:w-48 space-y-3">
              <div className="space-y-2">
                {status === 'accepted' && (
                  <>
                    <Button
                      className="w-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdate(id, 'in_transit');
                      }}
                      disabled={loading}
                    >
                      <Truck className="w-4 h-4 mr-2" />
                      Start Delivery
                    </Button>
                    <Button
                      variant="destructive"
                      className="w-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdate(id, 'rejected');
                      }}
                      disabled={loading}
                    >
                      Reject Delivery
                    </Button>
                  </>
                )}
                {status === 'in_transit' && (
                  <Button
                    className="w-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdate(id, 'delivered');
                    }}
                    disabled={loading}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark as Delivered
                  </Button>
                )}
                {isPaymentNeeded && onConfirmPayment && (
                  <Button
                    variant="success"
                    className="w-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      onConfirmPayment(id);
                    }}
                    disabled={loading}
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Confirm Payment
                  </Button>
                )}
              </div>

              {/* Timeline */}
              <div className="pt-4 border-t border-border">
                <p className="text-xs text-muted-foreground mb-2">Timeline</p>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Accepted</span>
                    <span>{new Date(created_at).toLocaleDateString()}</span>
                  </div>
                  {estimated_delivery && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Est. Delivery</span>
                      <span>{new Date(estimated_delivery).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Completed Delivery Footer */}
        {completed && (
          <div className="mt-6 pt-6 border-t border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Completed: {new Date(delivery.updated_at || delivery.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <BadgePercent className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Payment: {payment_status === 'paid' ? 'Confirmed' : 'Pending'}
                  </span>
                </div>
              </div>
              <Button variant="ghost" size="sm">
                View Details
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default function RiderDeliveriesPage() {
  const router = useRouter();
  const { token, user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('active');

  // Fetch deliveries
  const {
    data: deliveries = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['rider-deliveries'],
    queryFn: () => fetchRiderDeliveries(token),
    enabled: !!token,
    retry: 1,
  });


  console.log('Deliveries:', deliveries);
  // Update delivery status
  const updateMutation = useMutation({
    mutationFn: ({ id, status }) => updateDeliveryStatus({ id, status, token }),
    onSuccess: () => {
      toast.success('Delivery status updated successfully');
      queryClient.invalidateQueries(['rider-deliveries']);
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to update delivery status');
    },
  });

  // Confirm payment
  const confirmMutation = useMutation({
    mutationFn: ({ id }) => confirmPayment(id, token),
    onSuccess: () => {
      toast.success('Payment confirmed successfully');
      queryClient.invalidateQueries(['rider-deliveries']);
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to confirm payment');
    },
  });

  // Derived states
  const isCompleted = (d) =>
    d.status === 'delivered' &&
    (d?.payment_status === 'paid' || d.payment_method === 'bank_transfer');

  const pending = deliveries?.filter((d) => !isCompleted(d));
  const completed = deliveries?.filter(isCompleted);

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FCFDFF]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-secondary/50 rounded w-48"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1,2,3,4].map(i => (
                <div key={i} className="h-32 bg-secondary/50 rounded-2xl"></div>
              ))}
            </div>
            <div className="h-64 bg-secondary/50 rounded-2xl"></div>
            <div className="h-64 bg-secondary/50 rounded-2xl"></div>
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (isError) {
    return (
      <div className="min-h-screen bg-[#FCFDFF] flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Failed to load deliveries</h3>
            <p className="text-muted-foreground mb-4">{error.message || 'Please try again later'}</p>
            <Button onClick={() => router.push('/dashboard')}>
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Empty State
  if (deliveries?.length === 0) {
    return (
      <div className="min-h-screen bg-[#FCFDFF]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="bg-card border-b border-border mb-8">
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => router.push('/dashboard')}
                      className="hover:bg-secondary"
                    >
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Back to Dashboard
                    </Button>
                  </div>
                  <h1 className="text-3xl font-bold text-foreground">My Deliveries</h1>
                  <p className="text-muted-foreground">Manage and track all your delivery assignments</p>
                </div>

                <Button 
                  asChild 
                  variant="outline" 
                  size="lg"
                >
                  <Link href="/rider/jobs">
                    <Truck className="w-5 h-5 mr-2" />
                    Find Available Jobs
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Empty State */}
          <Card className="border-dashed max-w-2xl mx-auto">
            <CardContent className="pt-12 pb-12 text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-secondary/50 rounded-2xl flex items-center justify-center">
                <Truck className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No deliveries yet</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                You haven't been assigned any deliveries yet. Accept available jobs from the jobs board to get started.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button asChild variant="hero" size="lg">
                  <Link href="/rider/jobs">
                    <Truck className="w-5 h-5 mr-2" />
                    Browse Available Jobs
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/dashboard">
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Return to Dashboard
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // MAIN RENDER
  return (
    <div className="min-h-screen bg-[#FCFDFF]">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push('/dashboard')}
                  className="hover:bg-secondary"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </div>
              <h1 className="text-3xl font-bold text-foreground">My Deliveries</h1>
              <p className="text-muted-foreground">Manage and track all your delivery assignments</p>
            </div>

            <div className="flex items-center gap-3">
              <Button 
                asChild 
                variant="outline" 
                size="lg"
              >
                <Link href="/rider/jobs">
                  <Truck className="w-5 h-5 mr-2" />
                  Find More Jobs
                </Link>
              </Button>
              <Button 
                variant="hero" 
                size="lg"
                className="shadow-lg shadow-blue-500/20"
                disabled={updateMutation.isPending || confirmMutation.isPending}
              >
                {updateMutation.isPending || confirmMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Shield className="w-5 h-5 mr-2" />
                    {user?.verification_status === 'verified' ? 'Verified Rider' : 'Get Verified'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Deliveries"
            value={deliveries.length}
            subtitle="All time"
            icon={Truck}
            variant="primary"
          />
          <StatCard
            title="Active Now"
            value={pending.length}
            subtitle="In progress"
            icon={Clock}
            variant="warning"
          />
          <StatCard
            title="Completed"
            value={completed.length}
            subtitle="Successfully delivered"
            icon={CheckCircle}
            variant="success"
          />
          <StatCard
            title="Earnings"
            value={`₦${completed.reduce((sum, d) => sum + (Number(d.total_price_naira) || 0), 0).toLocaleString()}`}
            subtitle="From completed deliveries"
            icon={DollarSign}
            variant="default"
          />
        </div>

        {/* Tabs */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
              <TabsList className="grid grid-cols-2 sm:w-auto">
                <TabsTrigger value="active">
                  <Clock className="w-4 h-4 mr-2" />
                  Active ({pending.length})
                </TabsTrigger>
                <TabsTrigger value="completed">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Completed ({completed.length})
                </TabsTrigger>
              </TabsList>
            </Tabs>
            
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Calendar className="w-4 h-4 mr-2" />
                Sort by Date
              </Button>
            </div>
          </div>

          {/* Deliveries List */}
          {activeTab === 'active' ? (
            <div className="space-y-6">
              {pending.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="pt-12 pb-12 text-center">
                    <div className="w-16 h-16 mx-auto mb-6 bg-success/10 rounded-2xl flex items-center justify-center">
                      <CheckCircle className="w-8 h-8 text-success" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No active deliveries</h3>
                    <p className="text-muted-foreground mb-6">
                      All your deliveries are completed! Check for new available jobs.
                    </p>
                    <Button asChild variant="hero" size="lg">
                      <Link href="/rider/jobs">
                        <Truck className="w-5 h-5 mr-2" />
                        Find Available Jobs
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                pending.map((delivery) => (
                  <DeliveryCard
                    key={delivery?.id}
                    delivery={delivery}
                    loading={updateMutation.isPending || confirmMutation.isPending}
                    onUpdate={(id, status) => updateMutation.mutate({ id, status })}
                    onConfirmPayment={(id) => confirmMutation.mutate({ id })}
                  />
                ))
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {completed.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="pt-12 pb-12 text-center">
                    <div className="w-16 h-16 mx-auto mb-6 bg-warning/10 rounded-2xl flex items-center justify-center">
                      <Clock className="w-8 h-8 text-warning" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No completed deliveries yet</h3>
                    <p className="text-muted-foreground mb-6">
                      Complete your first delivery to see it here.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                completed.map((delivery) => (
                  <DeliveryCard 
                    key={delivery?.id} 
                    delivery={delivery} 
                    completed 
                  />
                ))
              )}
            </div>
          )}
        </div>

        {/* Quick Stats Footer */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex-1">
              <h3 className="font-semibold mb-2">Delivery Performance</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-secondary/30 rounded-xl">
                  <p className="text-2xl font-bold">{completed.length}</p>
                  <p className="text-xs text-muted-foreground">Completed</p>
                </div>
                <div className="text-center p-3 bg-secondary/30 rounded-xl">
                  <p className="text-2xl font-bold">{
                    deliveries.length > 0 
                      ? Math.round((completed.length / deliveries.length) * 100) 
                      : 0
                  }%</p>
                  <p className="text-xs text-muted-foreground">Completion Rate</p>
                </div>
                <div className="text-center p-3 bg-secondary/30 rounded-xl">
                  <p className="text-2xl font-bold">₦{deliveries.reduce((sum, d) => sum + (Number(d.total_price_naira) || 0), 0).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Total Earnings</p>
                </div>
                <div className="text-center p-3 bg-secondary/30 rounded-xl">
                  <p className="text-2xl font-bold">{pending.length}</p>
                  <p className="text-xs text-muted-foreground">In Progress</p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Button asChild variant="outline">
                <Link href="/rider/earnings">View Earnings Details</Link>
              </Button>
              <Button asChild>
                <Link href="/rider/jobs">
                  <Truck className="w-4 h-4 mr-2" />
                  Find More Deliveries
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= STATS CARD COMPONENT ================= */

function StatCard({ title, value, subtitle, icon: Icon, variant = "default" }) {
  const variantClasses = {
    primary: "bg-primary/10 text-primary border-primary/20",
    success: "bg-success/10 text-success border-success/20",
    warning: "bg-warning/10 text-warning border-warning/20",
    default: "bg-secondary/50 text-foreground border-border"
  };

  return (
    <Card className={`border ${variantClasses[variant]}`}>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium mb-1">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${variantClasses[variant]}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
