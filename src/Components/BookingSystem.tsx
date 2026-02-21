import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { QrCode, Clock, MapPin, Car, Bike, DollarSign, Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface BookingSystemProps {
  locationId: string;
  locationName: string;
  onBookingComplete?: (booking: any) => void;
}

interface LocationDetails {
  id: string;
  name: string;
  address: string;
  city: string;
  type: string;
  total_car_slots: number;
  total_bike_slots: number;
  available_car_slots: number;
  available_bike_slots: number;
  car_price_app: number;
  car_price_regular: number;
  bike_price_app: number;
  bike_price_regular: number;
  latitude: number;
  longitude: number;
}

export function BookingSystem({ locationId, locationName, onBookingComplete }: BookingSystemProps) {
  const { user } = useAuth();
  const [location, setLocation] = useState<LocationDetails | null>(null);
  const [vehicleType, setVehicleType] = useState<'car' | 'bike'>('car');
  const [duration, setDuration] = useState(1);
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [startTime, setStartTime] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState<any>(null);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    fetchLocationDetails();
    // Set default start time to current time
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    setStartTime(now.toISOString().slice(0, 16));
  }, [locationId]);

  const fetchLocationDetails = async () => {
    try {
      const { data } = await supabase
        .from('parking_locations')
        .select('*')
        .eq('id', locationId)
        .single();

      if (data) {
        setLocation(data);
      }
    } catch (error) {
      console.error('Error fetching location details:', error);
    }
  };

  const calculatePrice = () => {
    if (!location) return 0;
    
    const price = vehicleType === 'car' 
      ? location.car_price_app 
      : location.bike_price_app;
    
    return price * duration;
  };

  const calculateEndTime = () => {
    if (!startTime) return '';
    
    const start = new Date(startTime);
    const end = new Date(start.getTime() + duration * 60 * 60 * 1000);
    return end.toISOString();
  };

  const checkAvailability = () => {
    if (!location) return false;
    
    return vehicleType === 'car' 
      ? location.available_car_slots > 0
      : location.available_bike_slots > 0;
  };

  const handleBooking = async () => {
    if (!user || !location || !vehicleNumber.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    if (!checkAvailability()) {
      alert('No available slots for this vehicle type');
      return;
    }

    setLoading(true);

    try {
      const bookingData = {
        user_id: user.id,
        location_id: locationId,
        vehicle_type: vehicleType,
        start_time: startTime,
        end_time: calculateEndTime(),
        status: 'upcoming',
        amount_paid: calculatePrice(),
        vehicle_number: vehicleNumber.toUpperCase(),
        notes: notes || null
      };

      const { data: newBooking, error } = await supabase
        .from('bookings')
        .insert([bookingData])
        .select()
        .single();

      if (error) throw error;

      // Update available slots
      const updateData = vehicleType === 'car'
        ? { available_car_slots: location.available_car_slots - 1 }
        : { available_bike_slots: location.available_bike_slots - 1 };

      await supabase
        .from('parking_locations')
        .update(updateData)
        .eq('id', locationId);

      // Generate QR code data
      const qrData = {
        booking_id: newBooking.id,
        location_name: location.name,
        vehicle_type: vehicleType,
        vehicle_number: vehicleNumber.toUpperCase(),
        start_time: startTime,
        duration: duration,
        amount_paid: calculatePrice(),
        qr_code: `PK${newBooking.id.slice(-8).toUpperCase()}`
      };

      // Update booking with QR code
      const { data: updatedBooking } = await supabase
        .from('bookings')
        .update({ qr_code: qrData.qr_code })
        .eq('id', newBooking.id)
        .select()
        .single();

      setBooking({ ...updatedBooking, ...qrData });
      setShowQR(true);
      
      if (onBookingComplete) {
        onBookingComplete(updatedBooking);
      }

    } catch (error) {
      console.error('Error creating booking:', error);
      alert('Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const generateQRCodeURL = (data: string) => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(data)}`;
  };

  if (showQR && booking) {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <CheckCircle className="h-6 w-6 text-green-500" />
            Booking Confirmed!
          </CardTitle>
          <CardDescription>Your parking slot has been reserved</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <img 
              src={generateQRCodeURL(booking.qr_code)}
              alt="Booking QR Code"
              className="mx-auto border-2 border-gray-200 rounded-lg"
            />
            <p className="text-sm text-muted-foreground mt-2">
              Show this QR code at the parking entrance
            </p>
          </div>
          
          <div className="space-y-2 border-t pt-4">
            <div className="flex justify-between">
              <span className="text-sm font-medium">Booking ID:</span>
              <span className="text-sm font-mono">{booking.qr_code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Location:</span>
              <span className="text-sm">{booking.location_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Vehicle:</span>
              <span className="text-sm">{booking.vehicle_number} ({booking.vehicle_type})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Duration:</span>
              <span className="text-sm">{booking.duration} hour(s)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Amount Paid:</span>
              <span className="text-sm font-bold">₹{booking.amount_paid}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => window.print()}
            >
              Print QR Code
            </Button>
            <Button 
              className="flex-1"
              onClick={() => setShowQR(false)}
            >
              New Booking
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Book Parking Slot</CardTitle>
        <CardDescription>{locationName}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {location && (
          <div className="space-y-4">
            {/* Location Info */}
            <div className="bg-muted/50 p-3 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{location.name}</span>
              </div>
              <p className="text-sm text-muted-foreground">{location.address}</p>
              <div className="flex items-center gap-4 mt-2">
                <Badge variant={location.available_car_slots > 0 ? "default" : "destructive"}>
                  <Car className="h-3 w-3 mr-1" />
                  {location.available_car_slots} cars
                </Badge>
                <Badge variant={location.available_bike_slots > 0 ? "default" : "destructive"}>
                  <Bike className="h-3 w-3 mr-1" />
                  {location.available_bike_slots} bikes
                </Badge>
              </div>
            </div>

            {/* Vehicle Type */}
            <div className="space-y-2">
              <Label>Vehicle Type</Label>
              <Select value={vehicleType} onValueChange={(value: 'car' | 'bike') => setVehicleType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="car">
                    <div className="flex items-center gap-2">
                      <Car className="h-4 w-4" />
                      Car - ₹{location.car_price_app}/hour
                    </div>
                  </SelectItem>
                  <SelectItem value="bike">
                    <div className="flex items-center gap-2">
                      <Bike className="h-4 w-4" />
                      Bike - ₹{location.bike_price_app}/hour
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Vehicle Number */}
            <div className="space-y-2">
              <Label>Vehicle Number *</Label>
              <Input
                placeholder="e.g., RJ14-AB-1234"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                maxLength={12}
              />
            </div>

            {/* Start Time */}
            <div className="space-y-2">
              <Label>Start Time</Label>
              <Input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <Label>Duration (hours)</Label>
              <Select value={duration.toString()} onValueChange={(value) => setDuration(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 hour</SelectItem>
                  <SelectItem value="2">2 hours</SelectItem>
                  <SelectItem value="3">3 hours</SelectItem>
                  <SelectItem value="4">4 hours</SelectItem>
                  <SelectItem value="6">6 hours</SelectItem>
                  <SelectItem value="8">8 hours</SelectItem>
                  <SelectItem value="12">12 hours</SelectItem>
                  <SelectItem value="24">24 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label>Notes (Optional)</Label>
              <Textarea
                placeholder="Any special requirements..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
              />
            </div>

            {/* Price Summary */}
            <div className="border-t pt-4">
              <div className="flex justify-between items-center">
                <span className="font-medium">Total Amount:</span>
                <div className="text-right">
                  <div className="text-2xl font-bold text-primary">₹{calculatePrice()}</div>
                  <div className="text-xs text-muted-foreground">
                    ₹{vehicleType === 'car' ? location.car_price_app : location.bike_price_app} × {duration} hour(s)
                  </div>
                </div>
              </div>
            </div>

            {/* Availability Warning */}
            {!checkAvailability() && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm text-red-700">
                  No available slots for {vehicleType}s at this location
                </span>
              </div>
            )}

            {/* Book Button */}
            <Button 
              className="w-full" 
              onClick={handleBooking}
              disabled={loading || !checkAvailability() || !vehicleNumber.trim()}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Processing...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <QrCode className="h-4 w-4" />
                  Book & Generate QR Code
                </div>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
