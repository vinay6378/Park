import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MapPin, Bike, Car, Clock, Navigation } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function ParkingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [location, setLocation] = useState<any>(null);
  const [vehicleType, setVehicleType] = useState<"bike" | "car">("car");
  const [duration, setDuration] = useState(3);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    if (id) {
      supabase.from("parking_locations").select("*").eq("id", id).maybeSingle().then(({ data }) => setLocation(data));
    }
  }, [id]);

  const price = vehicleType === "bike" ? (location?.bike_price_app || 15) : (location?.car_price_app || 25);
  const regularPrice = vehicleType === "bike" ? (location?.bike_price_regular || 20) : (location?.car_price_regular || 30);
  const totalBlocks = Math.ceil(duration / 3);
  const totalPrice = price * totalBlocks;
  const totalRegular = regularPrice * totalBlocks;

  const handleBook = async () => {
    if (!user) { navigate("/auth"); return; }
    setBooking(true);
    try {
      const start = new Date();
      const end = new Date(start.getTime() + duration * 60 * 60 * 1000);
      const qr = `PH-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

      const { error } = await supabase.from("bookings").insert({
        user_id: user.id,
        location_id: id,
        vehicle_type: vehicleType,
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        amount_paid: totalPrice,
        status: "active",
        qr_code: qr,
      });
      if (error) throw error;
      toast({ title: "Booked! 🎉", description: `Your ${vehicleType} slot is confirmed` });
      navigate("/bookings");
    } catch (e: any) {
      toast({ title: "Booking failed", description: e.message, variant: "destructive" });
    } finally {
      setBooking(false);
    }
  };

  if (!location) return (
    <div className="min-h-screen flex items-center justify-center max-w-lg mx-auto">
      <p className="text-muted-foreground">Loading...</p>
    </div>
  );

  const availableSlots = vehicleType === "bike" ? location.available_bike_slots : location.available_car_slots;

  return (
    <div className="min-h-screen bg-background max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-primary px-5 pt-12 pb-6 rounded-b-3xl">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-primary-foreground mb-4">
          <ArrowLeft className="h-5 w-5" /> Back
        </button>
        <h1 className="text-xl font-bold font-display text-primary-foreground">{location.name}</h1>
        <div className="flex items-center gap-1 text-primary-foreground/70 mt-1">
          <MapPin className="h-3.5 w-3.5" />
          <p className="text-sm">{location.address}, {location.city}</p>
        </div>
      </div>

      <div className="px-5 -mt-4 space-y-4">
        {/* Availability Card */}
        <div className="bg-card rounded-2xl p-4 border border-border shadow-sm">
          <h3 className="font-semibold text-sm mb-3">Available Slots</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-muted rounded-xl p-3 text-center">
              <Bike className="h-5 w-5 mx-auto text-secondary mb-1" />
              <p className={`text-2xl font-bold font-display ${location.available_bike_slots > 0 ? "text-success" : "text-destructive"}`}>
                {location.available_bike_slots}
              </p>
              <p className="text-xs text-muted-foreground">of {location.total_bike_slots}</p>
            </div>
            <div className="bg-muted rounded-xl p-3 text-center">
              <Car className="h-5 w-5 mx-auto text-primary mb-1" />
              <p className={`text-2xl font-bold font-display ${location.available_car_slots > 0 ? "text-success" : "text-destructive"}`}>
                {location.available_car_slots}
              </p>
              <p className="text-xs text-muted-foreground">of {location.total_car_slots}</p>
            </div>
          </div>
        </div>

        {/* Vehicle Type Selection */}
        <div className="bg-card rounded-2xl p-4 border border-border">
          <h3 className="font-semibold text-sm mb-3">Select Vehicle</h3>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => setVehicleType("bike")}
              className={`rounded-xl p-3 text-center border-2 transition-all ${vehicleType === "bike" ? "border-primary bg-primary/5" : "border-border"}`}>
              <Bike className="h-6 w-6 mx-auto mb-1" />
              <p className="text-sm font-medium">Bike</p>
              <p className="text-xs text-muted-foreground">₹{location.bike_price_app}/3hrs</p>
            </button>
            <button onClick={() => setVehicleType("car")}
              className={`rounded-xl p-3 text-center border-2 transition-all ${vehicleType === "car" ? "border-primary bg-primary/5" : "border-border"}`}>
              <Car className="h-6 w-6 mx-auto mb-1" />
              <p className="text-sm font-medium">Car</p>
              <p className="text-xs text-muted-foreground">₹{location.car_price_app}/3hrs</p>
            </button>
          </div>
        </div>

        {/* Duration */}
        <div className="bg-card rounded-2xl p-4 border border-border">
          <h3 className="font-semibold text-sm mb-3">Duration</h3>
          <div className="flex gap-2">
            {[3, 6, 9, 12].map((h) => (
              <button key={h} onClick={() => setDuration(h)}
                className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition-all ${duration === h ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                {h}h
              </button>
            ))}
          </div>
        </div>

        {/* Price Summary */}
        <div className="bg-secondary/10 rounded-2xl p-4">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-muted-foreground">App Price</span>
            <span className="text-xl font-bold font-display">₹{totalPrice}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Without app</span>
            <span className="text-sm text-muted-foreground line-through">₹{totalRegular}</span>
          </div>
          <Badge className="mt-2 bg-secondary text-secondary-foreground">You save ₹{totalRegular - totalPrice}!</Badge>
        </div>

        {/* Book Button */}
        <Button onClick={handleBook} disabled={booking || availableSlots === 0}
          className="w-full h-12 rounded-xl text-base font-semibold mb-6"
          variant={availableSlots === 0 ? "secondary" : "default"}>
          {availableSlots === 0 ? "No Slots Available" : booking ? "Booking..." : `Book Now — ₹${totalPrice}`}
        </Button>
      </div>
    </div>
  );
}
