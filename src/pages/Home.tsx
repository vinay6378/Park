import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MapPin, Search, Bell, Bike, Car, Building2, Film, ShoppingBag, ParkingSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";

const cities = ["All", "Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Bikaner", "Alwar"];
const typeIcons: Record<string, any> = {
  mall: ShoppingBag,
  office: Building2,
  theater: Film,
  supermarket: ShoppingBag,
  parking: ParkingSquare,
};

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedCity, setSelectedCity] = useState("All");
  const [locations, setLocations] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchLocations();
  }, [selectedCity]);

  const fetchLocations = async () => {
    let query = supabase.from("parking_locations").select("*");
    if (selectedCity !== "All") {
      query = query.eq("city", selectedCity);
    }
    const { data } = await query.order("created_at", { ascending: false });
    setLocations(data || []);
  };

  const filtered = locations.filter((l) =>
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppLayout>
      {/* Header */}
      <div className="bg-primary px-5 pt-12 pb-6 rounded-b-3xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-primary-foreground/70 text-sm">Welcome back 👋</p>
            <h1 className="text-xl font-bold font-display text-primary-foreground">
              {user?.user_metadata?.full_name || "User"}
            </h1>
          </div>
          <button className="bg-primary-foreground/20 rounded-full p-2.5">
            <Bell className="h-5 w-5 text-primary-foreground" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search parking location..."
            className="pl-10 bg-primary-foreground rounded-xl border-0 h-11"
          />
        </div>
      </div>

      {/* City Selector */}
      <div className="px-5 mt-4">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {cities.map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                selectedCity === city
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="px-5 mt-4 grid grid-cols-2 gap-3">
        <div className="bg-card rounded-2xl p-4 border border-border">
          <div className="flex items-center gap-2">
            <Bike className="h-5 w-5 text-secondary" />
            <span className="text-sm font-medium">Bike</span>
          </div>
          <p className="text-2xl font-bold font-display mt-1">₹15<span className="text-sm font-normal text-muted-foreground">/3hrs</span></p>
          <Badge variant="secondary" className="mt-1 text-[10px]">Save ₹5</Badge>
        </div>
        <div className="bg-card rounded-2xl p-4 border border-border">
          <div className="flex items-center gap-2">
            <Car className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium">Car</span>
          </div>
          <p className="text-2xl font-bold font-display mt-1">₹25<span className="text-sm font-normal text-muted-foreground">/3hrs</span></p>
          <Badge variant="secondary" className="mt-1 text-[10px]">Save ₹5</Badge>
        </div>
      </div>

      {/* Nearby Locations */}
      <div className="px-5 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold font-display">Nearby Parking</h2>
          <button onClick={() => navigate("/search")} className="text-sm text-primary font-medium">View All</button>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-muted rounded-2xl p-8 text-center">
            <ParkingSquare className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">No parking locations found</p>
            <p className="text-xs text-muted-foreground mt-1">Locations will appear once added by admins</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((loc) => {
              const TypeIcon = typeIcons[loc.type] || ParkingSquare;
              return (
                <button
                  key={loc.id}
                  onClick={() => navigate(`/parking/${loc.id}`)}
                  className="w-full bg-card rounded-2xl p-4 border border-border text-left hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-3">
                    <div className="bg-primary/10 rounded-xl p-2.5 shrink-0">
                      <TypeIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm truncate">{loc.name}</h3>
                      <div className="flex items-center gap-1 text-muted-foreground mt-0.5">
                        <MapPin className="h-3 w-3" />
                        <p className="text-xs truncate">{loc.address}, {loc.city}</p>
                      </div>
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center gap-1">
                          <Bike className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className={`text-xs font-medium ${loc.available_bike_slots > 0 ? "text-success" : "text-destructive"}`}>
                            {loc.available_bike_slots} slots
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Car className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className={`text-xs font-medium ${loc.available_car_slots > 0 ? "text-success" : "text-destructive"}`}>
                            {loc.available_car_slots} slots
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
