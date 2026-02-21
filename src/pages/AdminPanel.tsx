import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Users, 
  Car, 
  DollarSign, 
  MapPin, 
  TrendingUp, 
  Clock, 
  Calendar,
  Search,
  Filter,
  Download,
  Settings,
  Shield,
  Building2,
  Activity
} from 'lucide-react';
import { AppLayout } from '@/Components/AppLayout';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { RoleRequestManager } from '@/Components/RoleRequestManager';

interface DashboardStats {
  totalUsers: number;
  totalBookings: number;
  totalRevenue: number;
  activeLocations: number;
  todayBookings: number;
  todayRevenue: number;
}

interface User {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  created_at: string;
  total_bookings: number;
  total_spent: number;
}

interface Location {
  id: string;
  name: string;
  city: string;
  type: string;
  total_car_slots: number;
  total_bike_slots: number;
  available_car_slots: number;
  available_bike_slots: number;
  total_bookings: number;
  total_revenue: number;
  owner_id: string | null;
}

interface Booking {
  id: string;
  user_id: string;
  location_id: string;
  vehicle_type: string;
  start_time: string;
  end_time: string;
  status: string;
  amount_paid: number;
  user_email: string;
  location_name: string;
  duration: string;
}

export default function AdminPanel() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalBookings: 0,
    totalRevenue: 0,
    activeLocations: 0,
    todayBookings: 0,
    todayRevenue: 0
  });
  const [users, setUsers] = useState<User[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    
    try {
      // Fetch dashboard stats
      const [{ count: userCount }, { count: bookingCount }, { count: locationCount }] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('bookings').select('*', { count: 'exact', head: true }),
        supabase.from('parking_locations').select('*', { count: 'exact', head: true })
      ]);

      // Fetch today's bookings and revenue
      const today = new Date().toISOString().split('T')[0];
      const { data: todayBookings } = await supabase
        .from('bookings')
        .select('amount_paid')
        .gte('created_at', today);

      const todayRevenue = todayBookings?.reduce((sum, booking) => sum + booking.amount_paid, 0) || 0;

      // Fetch total revenue
      const { data: allBookings } = await supabase
        .from('bookings')
        .select('amount_paid');

      const totalRevenue = allBookings?.reduce((sum, booking) => sum + booking.amount_paid, 0) || 0;

      setStats({
        totalUsers: userCount || 0,
        totalBookings: bookingCount || 0,
        totalRevenue,
        activeLocations: locationCount || 0,
        todayBookings: todayBookings?.length || 0,
        todayRevenue
      });

      // Fetch users with booking stats
      const { data: userData } = await supabase
        .from('profiles')
        .select(`
          *,
          bookings(count, amount_paid)
        `);

      const usersWithStats = userData?.map(user => ({
        ...user,
        total_bookings: user.bookings?.length || 0,
        total_spent: user.bookings?.reduce((sum: number, booking: any) => sum + booking.amount_paid, 0) || 0
      })) || [];

      setUsers(usersWithStats);

      // Fetch locations with stats
      const { data: locationData } = await supabase
        .from('parking_locations')
        .select(`
          *,
          bookings(count, amount_paid)
        `);

      const locationsWithStats = locationData?.map(location => ({
        ...location,
        total_bookings: location.bookings?.length || 0,
        total_revenue: location.bookings?.reduce((sum: number, booking: any) => sum + booking.amount_paid, 0) || 0
      })) || [];

      setLocations(locationsWithStats);

      // Fetch recent bookings with user and location info
      const { data: bookingData } = await supabase
        .from('bookings')
        .select(`
          *,
          profiles(email),
          parking_locations(name)
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      const bookingsWithDetails = bookingData?.map(booking => ({
        ...booking,
        user_email: booking.profiles?.email || 'Unknown',
        location_name: booking.parking_locations?.name || 'Unknown',
        duration: calculateDuration(booking.start_time, booking.end_time)
      })) || [];

      setBookings(bookingsWithDetails);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDuration = (startTime: string, endTime: string) => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const diff = end.getTime() - start.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const filteredUsers = users.filter(user => 
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredLocations = locations.filter(location =>
    location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredBookings = bookings.filter(booking =>
    booking.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.location_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage your parking system</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
            <Button variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">Registered users</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalBookings}</div>
              <p className="text-xs text-muted-foreground">All time bookings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">All time revenue</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Locations</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeLocations}</div>
              <p className="text-xs text-muted-foreground">Parking spots</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Bookings</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.todayBookings}</div>
              <p className="text-xs text-muted-foreground">New bookings today</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Revenue</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.todayRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Revenue today</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="users" className="space-y-4">
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="locations">Locations</TabsTrigger>
              <TabsTrigger value="bookings">Bookings</TabsTrigger>
              <TabsTrigger value="role-requests">Role Requests</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64"
              />
            </div>
          </div>

          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Users Management</CardTitle>
                <CardDescription>Manage registered users and their activities</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Total Bookings</TableHead>
                        <TableHead>Total Spent</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{user.full_name || 'No name'}</div>
                              <div className="text-sm text-muted-foreground">{user.email}</div>
                            </div>
                          </TableCell>
                          <TableCell>{user.phone || 'Not provided'}</TableCell>
                          <TableCell>{user.total_bookings}</TableCell>
                          <TableCell>₹{user.total_spent.toLocaleString()}</TableCell>
                          <TableCell>{new Date(user.created_at).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <Button variant="outline" size="sm">View Details</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="locations" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Parking Locations</CardTitle>
                <CardDescription>Manage parking locations and their performance</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Location</TableHead>
                        <TableHead>City</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Availability</TableHead>
                        <TableHead>Total Bookings</TableHead>
                        <TableHead>Revenue</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLocations.map((location) => (
                        <TableRow key={location.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{location.name}</div>
                              <div className="text-sm text-muted-foreground">{location.address}</div>
                            </div>
                          </TableCell>
                          <TableCell>{location.city}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{location.type}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>🚗 {location.available_car_slots}/{location.total_car_slots}</div>
                              <div>🏍️ {location.available_bike_slots}/{location.total_bike_slots}</div>
                            </div>
                          </TableCell>
                          <TableCell>{location.total_bookings}</TableCell>
                          <TableCell>₹{location.total_revenue.toLocaleString()}</TableCell>
                          <TableCell>
                            <Button variant="outline" size="sm">Manage</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bookings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>View and manage parking bookings</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Vehicle</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredBookings.map((booking) => (
                        <TableRow key={booking.id}>
                          <TableCell>{booking.user_email}</TableCell>
                          <TableCell>{booking.location_name}</TableCell>
                          <TableCell>
                            <Badge variant={booking.vehicle_type === 'car' ? 'default' : 'secondary'}>
                              {booking.vehicle_type === 'car' ? '🚗 Car' : '🏍️ Bike'}
                            </Badge>
                          </TableCell>
                          <TableCell>{booking.duration}</TableCell>
                          <TableCell>
                            <Badge 
                              variant={
                                booking.status === 'completed' ? 'default' :
                                booking.status === 'active' ? 'secondary' :
                                booking.status === 'cancelled' ? 'destructive' : 'outline'
                              }
                            >
                              {booking.status}
                            </Badge>
                          </TableCell>
                          <TableCell>₹{booking.amount_paid}</TableCell>
                          <TableCell>{new Date(booking.created_at).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span>Total Revenue</span>
                      <span className="font-bold">₹{stats.totalRevenue.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Today's Revenue</span>
                      <span className="font-bold text-green-600">₹{stats.todayRevenue.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Average per Booking</span>
                      <span className="font-bold">
                        ₹{stats.totalBookings > 0 ? Math.round(stats.totalRevenue / stats.totalBookings) : 0}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Top Performing Locations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {locations
                      .sort((a, b) => b.total_revenue - a.total_revenue)
                      .slice(0, 5)
                      .map((location, index) => (
                        <div key={location.id} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">#{index + 1}</span>
                            <span className="text-sm">{location.name}</span>
                          </div>
                          <span className="text-sm font-bold">₹{location.total_revenue.toLocaleString()}</span>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="role-requests" className="space-y-4">
            <RoleRequestManager onRefresh={fetchDashboardData} />
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
