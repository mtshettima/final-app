"use client";

import useAuth from "@/utils/useAuth";
import { useEffect, useState } from "react";
import { 
  Package, 
  PlusCircle, 
  ArrowLeft,
  Clock,
  CheckCircle,
  Truck,
  DollarSign,
  Calendar,
  MapPin,
  ChevronRight,
  Filter
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function MyBookingsPage() {
  const router = useRouter();
  const { token, user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    if (!token) return;

    fetch("/api/bookings", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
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
          </div>
        </div>
      </div>
    );
  }

  if (!data?.success) {
    return (
      <div className="min-h-screen bg-[#FCFDFF] flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <Package className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Failed to load bookings</h3>
            <p className="text-muted-foreground mb-4">Please try again later</p>
            <Button onClick={() => router.push('/dashboard')}>
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { stats, bookings } = data;

  // Filter bookings based on active tab
  const filteredBookings = bookings.filter(booking => {
    if (activeTab === "all") return true;
    if (activeTab === "active") return booking.status === 'pending' || booking.status === 'in_transit';
    if (activeTab === "completed") return booking.status === 'completed';
    if (activeTab === "cancelled") return booking.status === 'cancelled';
    return true;
  });

  // User stats
  const userStats = stats?.as_customer || {
    total_bookings: 0,
    total_spent: 0,
    pending_count: 0,
    completed_count: 0,
    cancelled_count: 0
  };

  return (
    <div className="min-h-screen bg-[#FCFDFF]">
      {/* Header with Navigation */}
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
              <h1 className="text-3xl font-bold text-foreground">My Shipments</h1>
              <p className="text-muted-foreground">Manage and track all your shipments</p>
            </div>

            <Button 
              asChild 
              variant="hero" 
              size="lg"
              className="shadow-lg shadow-blue-500/20"
            >
              <Link href="/book">
                <PlusCircle className="w-5 h-5 mr-2" />
                New Shipment
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Shipments"
            value={userStats.total_bookings}
            subtitle="All time"
            icon={Package}
            variant="primary"
          />
          <StatCard
            title="Total Spent"
            value={`₦${userStats.total_spent?.toLocaleString() || "0"}`}
            subtitle="All shipments"
            icon={DollarSign}
            variant="success"
          />
          <StatCard
            title="Active"
            value={userStats.pending_count || 0}
            subtitle="In progress"
            icon={Clock}
            variant="warning"
          />
          <StatCard
            title="Completed"
            value={userStats.completed_count || 0}
            subtitle="Successful deliveries"
            icon={CheckCircle}
            variant="default"
          />
        </div>

        {/* Tabs and Content */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
              <TabsList className="grid grid-cols-4 sm:w-auto">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
                <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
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

          {/* Bookings List */}
          {filteredBookings.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="pt-12 pb-12 text-center">
                <div className="w-20 h-20 mx-auto mb-6 bg-secondary/50 rounded-2xl flex items-center justify-center">
                  <Package className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No shipments found</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  {activeTab === "all" 
                    ? "You haven't created any shipments yet. Create your first shipment to get started."
                    : `You don't have any ${activeTab} shipments.`
                  }
                </p>
                <Button asChild variant="hero" size="lg">
                  <Link href="/book">
                    <PlusCircle className="w-5 h-5 mr-2" />
                    Create Your First Shipment
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions Footer */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold mb-1">Need help with your shipments?</h3>
              <p className="text-sm text-muted-foreground">
                Contact our support team for assistance
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" asChild>
                <Link href="/help">Get Help</Link>
              </Button>
              <Button asChild>
                <Link href="/book">
                  <PlusCircle className="w-4 h-4 mr-2" />
                  New Shipment
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= COMPONENTS ================= */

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

function BookingCard({ booking }) {
  const router = useRouter();
  
  const statusColors = {
    pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
    in_transit: "bg-blue-100 text-blue-800 border-blue-200",
    completed: "bg-green-100 text-green-800 border-green-200",
    cancelled: "bg-red-100 text-red-800 border-red-200"
  };

  const statusLabels = {
    pending: "Pending",
    in_transit: "In Transit",
    completed: "Completed",
    cancelled: "Cancelled"
  };

  return (
    <Card 
      className="hover:shadow-lg transition-shadow cursor-pointer border"
      onClick={() => router.push(`/bookings/${booking.id}`)}
    >
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Left Section */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <Badge className={`${statusColors[booking.status]} border capitalize`}>
                {statusLabels[booking.status] || booking.status}
              </Badge>
              <span className="font-mono text-sm font-medium text-muted-foreground">
                #{booking.booking_number}
              </span>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mt-1">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Route</h4>
                  <p className="text-sm text-muted-foreground">
                    {booking.pickup_location} → {booking.delivery_location}
                  </p>
                </div>
              </div>

              {booking.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {booking.description}
                </p>
              )}
            </div>
          </div>

          {/* Right Section */}
          <div className="md:text-right space-y-4">
            <div>
              <p className="text-2xl font-bold text-foreground">
                ₦{Number(booking.total_price_naira).toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">
                {booking.payment_status === 'paid' ? 'Paid' : 'Payment Pending'}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">
                Created: {new Date(booking.created_at).toLocaleDateString()}
              </p>
              {booking.updated_at !== booking.created_at && (
                <p className="text-xs text-muted-foreground">
                  Updated: {new Date(booking.updated_at).toLocaleDateString()}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button variant="ghost" size="sm" className="text-muted-foreground">
                View Details
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>

        {/* Divider and Footer */}
        <div className="mt-6 pt-6 border-t border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {booking.package_type || 'Standard'}
                </span>
              </div>
              {booking.estimated_delivery && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Est: {new Date(booking.estimated_delivery).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
            
            <span className="text-xs text-muted-foreground">
              Click to view full details
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}