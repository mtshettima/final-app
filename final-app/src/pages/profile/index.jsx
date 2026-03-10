'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  Bell,
  Save,
  Edit,
  Camera,
  Package,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Upload
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import useAuth from '@/utils/useAuth';
import { Badge } from '@/components/ui/badge';

export default function ProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user: auth_user, token } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: auth_user?.role,
    profileImage: '',
    dateOfBirth: '',
    gender: '',
    bio: '',
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelationship: '',
    preferredLanguage: 'en',
    notificationPreferences: {
      email: true,
      sms: true,
      push: true,
      marketing: false
    }
  });

  // Fetch profile data
  // const { data: profile, isLoading, error } = useQuery({
  //   queryKey: ['profile'],
  //   queryFn: async () => {
  //     const res = await fetch('/api/profile');
  //     if (!res.ok) throw new Error('Failed to fetch profile');
  //     return res.json();
  //   }
  // });

  const { data: profile, isLoading, error } = useQuery({
  queryKey: ['profile'],
  queryFn: async () => {
    const res = await fetch('/api/profile', 
      {
        headers: { Authorization: `Bearer ${token}` },
      } 
    );
    if (!res.ok) throw new Error('Failed to fetch profile');

    const json = await res.json();
    const user = json.user || {};

    return {
      user: {
        ...user,

        // Normalize dates
        user_created_at: user.created_at,
        profile_updated_at: user.updated_at,

        // Ensure notification prefs are always an object
        notification_preferences:
          typeof user.notification_preferences === 'string'
            ? JSON.parse(user.notification_preferences)
            : user.notification_preferences || {
                email: true,
                sms: true,
                push: true,
                marketing: false
              },

        // Safe fallbacks for UI-only stats
        total_shipments: user.total_shipments ?? 0,
        total_spent: user.total_spent ?? 0
      }
    };
  }
});


  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (data) => {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' ,
           Authorization: `Bearer ${token}` ,
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update profile');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['profile']);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update profile');
    }
  });

  // Initialize form data when profile loads
  useEffect(() => {
  if (!profile?.user) return;

  const u = profile.user;

  setFormData({
    name: u.name || '',
    email: u.email || '',
    phone: u.phone || '',
    role: u.role || '',
    profileImage: u.profile_image || '',
    dateOfBirth: u.date_of_birth || '',
    gender: u.gender || '',
    bio: u.bio || '',
    address: u.address || '',
    city: u.city || 'Maiduguri',
    state: u.state || 'Borno',
    country: u.country || 'Nigeria',
    postalCode: u.postal_code || '',
    emergencyContactName: u.emergency_contact_name || '',
    emergencyContactPhone: u.emergency_contact_phone || '',
    emergencyContactRelationship: u.emergency_contact_relationship || '',
    preferredLanguage: u.preferred_language || 'en',
    notificationPreferences: u.notification_preferences
  });
}, [profile]);

  // useEffect(() => {
  //   if (profile?.user) {
  //     setFormData({
  //       name: profile.user.name || '',
  //       email: profile.user.email || '',
  //       phone: profile.user.phone || '',
  //       profileImage: profile.user.profile_image || '',
  //       dateOfBirth: profile.user.date_of_birth || '',
  //       gender: profile.user.gender || '',
  //       bio: profile.user.bio || '',
  //       address: profile.user.address || '',
  //       city: profile.user.city || 'Maiduguri',
  //       state: profile.user.state || 'Borno',
  //       country: profile.user.country || 'Nigeria',
  //       postalCode: profile.user.postal_code || '',
  //       emergencyContactName: profile.user.emergency_contact_name || '',
  //       emergencyContactPhone: profile.user.emergency_contact_phone || '',
  //       emergencyContactRelationship: profile.user.emergency_contact_relationship || '',
  //       preferredLanguage: profile.user.preferred_language || 'en',
  //       notificationPreferences: profile.user.notification_preferences || {
  //         email: true,
  //         sms: true,
  //         push: true,
  //         marketing: false
  //       }
  //     });
  //   }
  // }, [profile]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNotificationChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      notificationPreferences: {
        ...prev.notificationPreferences,
        [key]: value
      }
    }));
  };

  // const handleSubmit = (e) => {
  //   e.preventDefault();
  //   updateMutation.mutate(formData);
  // };

  const handleSubmit = (e) => {
  e.preventDefault();

  updateMutation.mutate({
    name: formData.name,
    phone: formData.phone,
    role: formData.role,
    profileImage: formData.profileImage,

    dateOfBirth: formData.dateOfBirth || null,
    gender: formData.gender || null,
    bio: formData.bio || null,
    address: formData.address || null,
    city: formData.city,
    state: formData.state,
    country: formData.country,
    postalCode: formData.postalCode || null,

    emergencyContactName: formData.emergencyContactName || null,
    emergencyContactPhone: formData.emergencyContactPhone || null,
    emergencyContactRelationship: formData.emergencyContactRelationship || null,

    preferredLanguage: formData.preferredLanguage,
    notificationPreferences: formData.notificationPreferences
  });
};


  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // In a real app, you would upload to cloud storage
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, profileImage: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-secondary/50 rounded w-48"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <div className="h-64 bg-secondary/50 rounded-2xl"></div>
              </div>
              <div className="space-y-4">
                <div className="h-32 bg-secondary/50 rounded-2xl"></div>
                <div className="h-32 bg-secondary/50 rounded-2xl"></div>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Failed to load profile</h3>
            <p className="text-muted-foreground mb-4">{error.message}</p>
            <Button onClick={() => router.refresh()}>Retry</Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const user = profile?.user || {};
  const isVerified = user.is_id_verified || user.is_verified;

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Profile</h1>
            <p className="text-muted-foreground">Manage your personal information and preferences</p>
          </div>
          <div className="flex items-center gap-3">
            {!isEditing ? (
              <Button onClick={() => setIsEditing(true)} variant="outline">
                <Edit className="w-4 h-4 mr-2" /> Edit Profile
              </Button>
            ) : (
              <Button onClick={() => setIsEditing(false)} variant="outline">
                Cancel
              </Button>
            )}
            {isEditing && (
              <Button onClick={handleSubmit} disabled={updateMutation.isLoading}>
                {updateMutation.isLoading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                Save Changes
              </Button>
            )}
          </div>
        </div>

        <Tabs defaultValue="personal" className="space-y-6">
          <TabsList className="grid grid-cols-4 max-w-md">
            <TabsTrigger value="personal">Personal</TabsTrigger>
            <TabsTrigger value="contact">Contact</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
            <TabsTrigger value="statistics">Statistics</TabsTrigger>
          </TabsList>

          {/* Personal Information Tab */}
          <TabsContent value="personal">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>
                      Update your personal details and identification
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Profile Image */}
                    <div className="flex items-center gap-6">
                      <div className="relative">
                        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center overflow-hidden">
                          {formData.profileImage ? (
                            <img 
                              src={formData.profileImage} 
                              alt="Profile" 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="w-12 h-12 text-primary" />
                          )}
                        </div>
                        {isEditing && (
                          <label className="absolute bottom-0 right-0 p-2 bg-primary text-primary-foreground rounded-full cursor-pointer hover:bg-primary/90 transition-colors">
                            <Camera className="w-4 h-4" />
                            <input 
                              type="file" 
                              className="hidden" 
                              accept="image/*"
                              onChange={handleImageUpload}
                            />
                          </label>
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{user.name}</h3>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant={isVerified ? "success" : "warning"}>
                            {isVerified ? "Verified" : "Unverified"}
                          </Badge>
                          <Badge variant="outline" className="capitalize">
                            {user.role}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Form Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          placeholder="Enter your full name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          placeholder="Enter your email"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          placeholder="08012345678"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="dateOfBirth">Date of Birth</Label>
                        <Input
                          id="dateOfBirth"
                          name="dateOfBirth"
                          type="date"
                          value={formData.dateOfBirth}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="gender">Gender</Label>
                        <Select 
                          value={formData.gender} 
                          onValueChange={(value) => setFormData(prev => ({ ...prev, gender: value }))}
                          disabled={!isEditing}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                            <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="preferredLanguage">Preferred Language</Label>
                        <Select 
                          value={formData.preferredLanguage} 
                          onValueChange={(value) => setFormData(prev => ({ ...prev, preferredLanguage: value }))}
                          disabled={!isEditing}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select language" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="en">English</SelectItem>
                            <SelectItem value="ha">Hausa</SelectItem>
                            <SelectItem value="yo">Yoruba</SelectItem>
                            <SelectItem value="ig">Igbo</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="Tell us about yourself..."
                        rows={3}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Verification Status Card */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="w-5 h-5" />
                      Verification Status
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className={`flex items-center justify-between p-4 rounded-xl ${isVerified ? 'bg-success/10' : 'bg-warning/10'}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isVerified ? 'bg-success' : 'bg-warning'}`}>
                          {isVerified ? (
                            <CheckCircle className="w-5 h-5 text-success-foreground" />
                          ) : (
                            <AlertCircle className="w-5 h-5 text-warning-foreground" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">Identity</p>
                          <p className="text-sm text-muted-foreground">
                            {isVerified ? 'Verified' : 'Not Verified'}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {!isVerified && (
                      <Button className="w-full" variant="outline">
                        <Upload className="w-4 h-4 mr-2" />
                        Upload ID Document
                      </Button>
                    )}
                  </CardContent>
                </Card>

                {/* Membership Card */}
                <Card>
                  <CardHeader>
                    <CardTitle>Membership</CardTitle>
                    <CardDescription>Your current plan</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="p-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold">Standard</span>
                        <Badge variant="outline">Free</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Basic shipping features included
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Contact Information Tab */}
          <TabsContent value="contact">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Address Information
                  </CardTitle>
                  <CardDescription>
                    Your primary delivery address
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="address">Street Address</Label>
                    <Input
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="Enter your street address"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="Maiduguri"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State</Label>
                      <Input
                        id="state"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="Borno"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="country">Country</Label>
                      <Input
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="Nigeria"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="postalCode">Postal Code</Label>
                      <Input
                        id="postalCode"
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="600101"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Phone className="w-5 h-5" />
                    Emergency Contact
                  </CardTitle>
                  <CardDescription>
                    Someone to contact in case of emergency
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="emergencyContactName">Contact Name</Label>
                    <Input
                      id="emergencyContactName"
                      name="emergencyContactName"
                      value={formData.emergencyContactName}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="Enter contact name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emergencyContactPhone">Contact Phone</Label>
                    <Input
                      id="emergencyContactPhone"
                      name="emergencyContactPhone"
                      value={formData.emergencyContactPhone}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="08012345678"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emergencyContactRelationship">Relationship</Label>
                    <Input
                      id="emergencyContactRelationship"
                      name="emergencyContactRelationship"
                      value={formData.emergencyContactRelationship}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="e.g., Spouse, Parent, Sibling"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Notification Preferences
                </CardTitle>
                <CardDescription>
                  Choose how you want to receive notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Email Notifications</p>
                      <p className="text-sm text-muted-foreground">
                        Receive updates about your shipments via email
                      </p>
                    </div>
                    <Switch
                      checked={formData?.notificationPreferences?.email}
                      onCheckedChange={(checked) => 
                        handleNotificationChange('email', checked)
                      }
                      disabled={!isEditing}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">SMS Notifications</p>
                      <p className="text-sm text-muted-foreground">
                        Get text messages for important updates
                      </p>
                    </div>
                    <Switch
                      checked={formData.notificationPreferences.sms}
                      onCheckedChange={(checked) => 
                        handleNotificationChange('sms', checked)
                      }
                      disabled={!isEditing}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Push Notifications</p>
                      <p className="text-sm text-muted-foreground">
                        Receive in-app notifications
                      </p>
                    </div>
                    <Switch
                      checked={formData.notificationPreferences.push}
                      onCheckedChange={(checked) => 
                        handleNotificationChange('push', checked)
                      }
                      disabled={!isEditing}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Marketing Communications</p>
                      <p className="text-sm text-muted-foreground">
                        Receive promotions and news about our services
                      </p>
                    </div>
                    <Switch
                      checked={formData.notificationPreferences.marketing}
                      onCheckedChange={(checked) => 
                        handleNotificationChange('marketing', checked)
                      }
                      disabled={!isEditing}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Statistics Tab */}
          <TabsContent value="statistics">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Deliveries</p>
                      <p className="text-3xl font-bold">{user.total_shipments || 0}</p>
                    </div>
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                      <Package className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Spent</p>
                      <p className="text-3xl font-bold">₦{(user.total_spent || 0).toLocaleString()}</p>
                    </div>
                    <div className="w-12 h-12 bg-success/10 rounded-xl flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-success" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Member Since</p>
                      <p className="text-2xl font-bold">
                        {new Date(user.user_created_at || user.created_at).getFullYear()}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-secondary" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Account Activity</CardTitle>
                <CardDescription>
                  Recent profile changes and updates
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-border rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">Profile Created</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(user.user_created_at || user.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline">Completed</Badge>
                  </div>
                  
                  {user.profile_updated_at && (
                    <div className="flex items-center justify-between p-4 border border-border rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
                          <Edit className="w-5 h-5 text-success" />
                        </div>
                        <div>
                          <p className="font-medium">Last Updated</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(user.profile_updated_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline">Updated</Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}