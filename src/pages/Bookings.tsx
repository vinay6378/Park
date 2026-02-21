import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Ticket, Clock, MapPin, QrCode } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { QRCodeSVG } from "qrcode.react";

export default function BookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [tab, setTab] = useState<"active" | "upcoming" | "completed" | "cancelled">("active");
  const [showQR, setShowQR] = useState<string | null>(null);

  useEffect(() => {
    if (user) fetchBookings();
  }, [user, tab]);

  const fetchBookings = async () => {
    const { data } = await supabase
      .from("bookings")
      .select("*, parking_locations(name, address, city)")
      .eq("user_id", user!.id)
      .eq("status", tab)
      .order("created_at", { ascending: false });
    setBookings(data || []);
  };

  const cancelBooking = async (id: string) => {
    const { error } = await supabase.from("bookings").update({ status: "cancelled" }).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Cancelled", description: "Your booking has been cancelled" });
      fetchBookings();
    }
  };

  const statusColors: Record<string, string> = {
    active: "bg-success text-success-foreground",
    upcoming: "bg-primary text-primary-foreground",
    completed: "bg-muted text-muted-foreground",
    cancelled: "bg-destructive text-destructive-foreground",
  };

  return (
    <AppLayout>
      <div className="px-5 pt-12">
        <h1 className="text-2xl font-bold font-display mb-4">My Bookings</h1>

        {/* Tabs */}
        <div className="flex gap-1 bg-muted rounded-xl p-1 mb-4 overflow-x-auto">
          {(["active", "upcoming", "completed", "cancelled"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-lg text-xs font-medium capitalize whitespace-nowrap transition-all ${tab === t ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"}`}>
              {t}
            </button>
          ))}
        </div>

        {bookings.length === 0 ? (
          <div className="bg-muted rounded-2xl p-8 text-center mt-8">
            <Ticket className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">No {tab} bookings</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div key={b.id} className="bg-card rounded-2xl p-4 border border-border">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-sm">{b.parking_locations?.name}</h3>
                    <div className="flex items-center gap-1 text-muted-foreground mt-0.5">
                      <MapPin className="h-3 w-3" />
                      <p className="text-xs">{b.parking_locations?.city}</p>
                    </div>
                  </div>
                  <Badge className={statusColors[b.status]}>{b.status}</Badge>
                </div>

                <div className="flex items-center gap-4 text-xs text-muted-foreground mt-3">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(b.start_time).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                  </div>
                  <span className="capitalize">{b.vehicle_type}</span>
                  <span className="font-semibold text-foreground">₹{b.amount_paid}</span>
                </div>

                <div className="flex gap-2 mt-3">
                  {b.qr_code && (
                    <Button size="sm" variant="outline" className="rounded-lg text-xs" onClick={() => setShowQR(showQR === b.id ? null : b.id)}>
                      <QrCode className="h-3.5 w-3.5 mr-1" /> QR
                    </Button>
                  )}
                  {(b.status === "active" || b.status === "upcoming") && (
                    <Button size="sm" variant="destructive" className="rounded-lg text-xs" onClick={() => cancelBooking(b.id)}>
                      Cancel
                    </Button>
                  )}
                </div>

                {showQR === b.id && b.qr_code && (
                  <div className="mt-3 flex justify-center bg-muted rounded-xl p-4">
                    <QRCodeSVG value={b.qr_code} size={150} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
