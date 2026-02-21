import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Car, 
  DollarSign, 
  Users, 
  Clock, 
  MapPin, 
  TrendingUp, 
  Activity,
  QrCode,
  Download,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  XCircle,
  Calendar,
  Settings
} from 'lucide-react';
import { AppLayout } from '@/Components/AppLayout';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface ParkingStats {
  totalBookings: number;
  activeBookings: number;
  todayRevenue: number;
  totalRevenue: number;
  occupancyRate: number;
  averageDuration: number;
}

interface Slot {
  id: string;
  slot_number: string;
  vehicle_type: 'car' | 'bike';
  is_available: boolean;
  current_booking_id?: string;
  last_updated: string;
}

interface Booking {
  id: string;
  user_id: string;
  vehicle_type: string;
  start_time: string;
  end_time: string;
  status: string;
  amount_paid: number;
  duration: string;
  user_email?: string;
  vehicle_number?: string;
}

interface Location {
  id: string;
  name: string;
  city: string;
  address: string;
  total_car_slots: number;
  total_bike_slots: number;
  available_car_slots: number;
  available_bike_slots: number;
  car_price_app: number;
  car_price_regular: number;
  bike_price_app: number;
  bike_price_regular: number;
}

export default function ParkingPanel() {
  const { user } = useAuth();
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [stats, setStats] = useState<ParkingStats>({
    totalBookings: 0,
    activeBookings: 0,
    todayRevenue: 0,
    totalRevenue: 0,
    occupancyRate: 0,
    averageDuration: 0
  });
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchParkingData();
  }, []);

  const fetchParkingData = async () => {
    setLoading(true);
    
    try {
      // Fetch locations owned by this user
      const { data: userLocations } = await supabase
        .from('parking_locations')
        .select('*')
        .eq('owner_id', user?.id);

      if (userLocations && userLocations.length > 0) {
        setLocations(userLocations);
        setSelectedLocation(userLocations[0]);
        await fetchLocationDetails(userLocations[0].id);
      }
    } catch (error) {
      console.error('Error fetching parking data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLocationDetails = async (locationId: string) => {
    try {
      // Fetch bookings for this location
      const { data: locationBookings } = await supabase
        .from('bookings')
        .select(`
          *,
          profiles(email)
        `)
        .eq('location_id', locationId)
        .order('created_at', { ascending: false });

      const bookingsWithDetails = locationBookings?.map(booking => ({
        ...booking,
        user_email: booking.profiles?.email || 'Unknown',
        duration: calculateDuration(booking.start_time, booking.end_time)
      })) || [];

      setBookings(bookingsWithDetails);

      // Calculate stats
      const today = new Date().toISOString().split('T')[0];
      const todayBookings = bookingsWithDetails.filter(b => 
        b.created_at.startsWith(today)
      );
      
      const activeBookings = bookingsWithDetails.filter(b => b.status === 'active');
      const totalRevenue = bookingsWithDetails.reduce((sum, b) => sum + b.amount_paid, 0);
      const todayRevenue = todayBookings.reduce((sum, b) => sum + b.amount_paid, 0);

      const location = locations.find(l => l.id === locationId);
      if (location) {
        const totalSlots = location.total_car_slots + location.total_bike_slots;
        const occupiedSlots = (location.total_car_slots - location.available_car_slots) + 
                            (location.total_bike_slots - location.available_bike_slots);
        const occupancyRate = totalSlots > 0 ? (occupiedSlots / totalSlots) * 100 : 0;

        const avgDuration = bookingsWithDetails.length > 0 
          ? bookingsWithDetails.reduce((sum, b) => {
              const duration = new Date(b.end_time).getTime() - new Date(b.start_time).getTime();
              return sum + duration;
            }, 0) / bookingsWithDetails.length / (1000 * 60 * 60)
          : 0;

        setStats({
          totalBookings: bookingsWithDetails.length,
          activeBookings: activeBookings.length,
          todayRevenue,
          totalRevenue,
          occupancyRate,
          averageDuration: Math.round(avgDuration * 10) / 10
        });
      }

      // Generate mock slots data (in real app, this would come from database)
      const generatedSlots: Slot[] = [];
      for (let i = 1; i <= location?.total_car_slots || 0; i++) {
        generatedSlots.push({
          id: `car-${i}`,
          slot_number: `C${i.toString().padStart(3, '0')}`,
          vehicle_type: 'car',
          is_available: i <= location?.available_car_slots || 0,
          last_updated: new Date().toISOString()
        });
      }
      for (let i = 1; i <= location?.total_bike_slots || 0; i++) {
        generatedSlots.push({
          id: `bike-${i}`,
          slot_number: `B${i.toString().padStart(3, '0')}`,
          vehicle_type: 'bike',
          is_available: i <= location?.available_bike_slots || 0,
          last_updated: new Date().toISOString()
        });
      }
      setSlots(generatedSlots);

    } catch (error) {
      console.error('Error fetching location details:', error);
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

  const handleLocationChange = (locationId: string) => {
    const location = locations.find(l => l.id === locationId);
    if (location) {
      setSelectedLocation(location);
      fetchLocationDetails(locationId);
    }
  };

  const handleRefresh = () => {
    if (selectedLocation) {
      fetchLocationDetails(selectedLocation.id);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <Activity className="h-4 w-4 text-green-500" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AppLayout>
    );
  }

  if (locations.length === 0) {
    return (
      <AppLayout>
        <div className="p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center h-64">
              <MapPin className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Parking Locations</h3>
              <p className="text-muted-foreground text-center mb-4">
                You don't have any parking locations assigned to your account.
              </p>
              <Button>Contact Admin</Button>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Parking Management</h1>
            <p className="text-muted-foreground">Manage your parking locations and bookings</p>
          </div>
          <div className="flex items-center gap-4">
            <select
              value={selectedLocation?.id}
              onChange={(e) => handleLocationChange(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name} - {location.city}
                </option>
              ))}
            </select>
            <Button variant="outline" onClick={handleRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        {/* Location Info */}
        {selectedLocation && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                {selectedLocation.name}
              </CardTitle>
              <CardDescription>{selectedLocation.address}, {selectedLocation.city}</CardDescription>
            </CardHeader>
          </Card>
        )}

        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalBookings}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Now</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.activeBookings}</div>
              <p className="text-xs text-muted-foreground">Currently parked</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">₹{stats.todayRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Today</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.occupancyRate.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">Current</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averageDuration}h</div>
              <p className="text-xs text-muted-foreground">Per booking</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="slots" className="space-y-4">
          <TabsList>
            <TabsTrigger value="slots">Slot Management</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="slots" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Car Slots</CardTitle>
                  <CardDescription>
                    {selectedLocation?.available_car_slots} of {selectedLocation?.total_car_slots} available
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-4 gap-2">
                    {slots.filter(s => s.vehicle_type === 'car').map((slot) => (
                      <div
                        key={slot.id}
                        className={`p-3 rounded-lg border text-center ${
                          slot.is_available 
                            ? 'bg-green-50 border-green-200 text-green-800' 
                            : 'bg-red-50 border-red-200 text-red-800'
                        }`}
                      >
                        <div className="font-semibold text-sm">{slot.slot_number}</div>
                        <div className="text-xs">
                          {slot.is_available ? 'Available' : 'Occupied'}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Bike Slots</CardTitle>
                  <CardDescription>
                    {selectedLocation?.available_bike_slots} of {selectedLocation?.total_bike_slots} available
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-4 gap-2">
                    {slots.filter(s => s.vehicle_type === 'bike').map((slot) => (
                      <div
                        key={slot.id}
                        className={`p-3 rounded-lg border text-center ${
                          slot.is_available 
                            ? 'bg-green-50 border-green-200 text-green-800' 
                            : 'bg-red-50 border-red-200 text-red-800'
                        }`}
                      >
                        <div className="font-semibold text-sm">{slot.slot_number}</div>
                        <div className="text-xs">
                          {slot.is_available ? 'Available' : 'Occupied'}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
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
                        <TableHead>Vehicle</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookings.map((booking) => (
                        <TableRow key={booking.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{booking.user_email}</div>
                              <div className="text-sm text-muted-foreground">
                                {booking.vehicle_number || 'N/A'}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={booking.vehicle_type === 'car' ? 'default' : 'secondary'}>
                              {booking.vehicle_type === 'car' ? '🚗 Car' : '🏍️ Bike'}
                            </Badge>
                          </TableCell>
                          <TableCell>{booking.duration}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(booking.status)}
                              <Badge className={getStatusColor(booking.status)}>
                                {booking.status}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>₹{booking.amount_paid}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{new Date(booking.start_time).toLocaleTimeString()}</div>
                              <div className="text-muted-foreground">
                                {new Date(booking.start_time).toLocaleDateString()}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button variant="outline" size="sm">
                                <QrCode className="h-3 w-3" />
                              </Button>
                              <Button variant="outline" size="sm">
                                <Download className="h-3 w-3" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="revenue" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Pricing Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-semibold mb-2">Car Parking</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span>App Price:</span>
                            <span className="font-bold">₹{selectedLocation?.car_price_app}/hr</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Regular Price:</span>
                            <span className="font-bold">₹{selectedLocation?.car_price_regular}/hr</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Bike Parking</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span>App Price:</span>
                            <span className="font-bold">₹{selectedLocation?.bike_price_app}/hr</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Regular Price:</span>
                            <span className="font-bold">₹{selectedLocation?.bike_price_regular}/hr</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Revenue Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Total Revenue:</span>
                      <span className="font-bold text-lg">₹{stats.totalRevenue.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Today's Revenue:</span>
                      <span className="font-bold text-green-600">₹{stats.todayRevenue.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Average per Booking:</span>
                      <span className="font-bold">
                        ₹{stats.totalBookings > 0 ? Math.round(stats.totalRevenue / stats.totalBookings) : 0}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Occupancy Rate:</span>
                      <span className="font-bold">{stats.occupancyRate.toFixed(1)}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Location Settings</CardTitle>
                <CardDescription>Update your parking location details</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Location Name</label>
                      <Input value={selectedLocation?.name} readOnly />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Address</label>
                      <Input value={selectedLocation?.address} readOnly />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">City</label>
                      <Input value={selectedLocation?.city} readOnly />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Type</label>
                      <Input value={selectedLocation?.type} readOnly />
                    </div>
                  </div>
                  <div className="pt-4">
                    <Button>Contact Admin to Update Settings</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
