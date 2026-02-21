import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon, MapPin, Bike, Car, Filter, Building2, Film, ShoppingBag, ParkingSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";

const cities = ["All", "Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Bikaner", "Alwar"];
const types = [
  { value: "all", label: "All", icon: ParkingSquare },
  { value: "mall", label: "Mall", icon: ShoppingBag },
  { value: "office", label: "Office", icon: Building2 },
  { value: "theater", label: "Theater", icon: Film },
  { value: "supermarket", label: "Market", icon: ShoppingBag },
  { value: "parking", label: "Parking", icon: ParkingSquare },
];

const typeIcons: Record<string, any> = {
  mall: ShoppingBag,
  office: Building2,
  theater: Film,
  supermarket: ShoppingBag,
  parking: ParkingSquare,
};

export default function SearchPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("All");
  const [selectedType, setSelectedType] = useState("all");
  const [locations, setLocations] = useState<any[]>([]);

  useEffect(() => {
    fetchLocations();
  }, [selectedCity, selectedType]);

  const fetchLocations = async () => {
    let q = supabase.from("parking_locations").select("*");
    if (selectedCity !== "All") q = q.eq("city", selectedCity);
    if (selectedType !== "all") q = q.eq("type", selectedType as any);
    const { data } = await q.order("name");
    setLocations(data || []);
  };

  const filtered = locations.filter(
    (l) =>
      l.name.toLowerCase().includes(query.toLowerCase()) ||
      l.address.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="px-5 pt-12 pb-4">
        <h1 className="text-2xl font-bold font-display mb-4">Find Parking</h1>

        <div className="relative mb-4">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or area..." className="pl-10 rounded-xl h-11" />
        </div>

        {/* City */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
          {cities.map((city) => (
            <button key={city} onClick={() => setSelectedCity(city)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${selectedCity === city ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {city}
            </button>
          ))}
        </div>

        {/* Type */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {types.map((t) => (
            <button key={t.value} onClick={() => setSelectedType(t.value)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${selectedType === t.value ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"}`}>
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-muted-foreground mb-3">{filtered.length} locations found</p>

        <div className="space-y-3">
          {filtered.map((loc) => {
            const TypeIcon = typeIcons[loc.type] || ParkingSquare;
            return (
              <button key={loc.id} onClick={() => navigate(`/parking/${loc.id}`)}
                className="w-full bg-card rounded-2xl p-4 border border-border text-left hover:shadow-md transition-shadow">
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
                          {loc.available_bike_slots}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Car className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className={`text-xs font-medium ${loc.available_car_slots > 0 ? "text-success" : "text-destructive"}`}>
                          {loc.available_car_slots}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground capitalize ml-auto">{loc.type}</span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
