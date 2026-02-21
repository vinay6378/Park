import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { User, LogOut, Car, Shield, Edit2, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [aadhaar, setAadhaar] = useState("");

  useEffect(() => {
    if (user) fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    const { data } = await supabase.from("profiles").select("*").eq("user_id", user!.id).maybeSingle();
    if (data) {
      setProfile(data);
      setFullName(data.full_name || "");
      setPhone(data.phone || "");
      setAadhaar(data.aadhaar_number || "");
    }
  };

  const saveProfile = async () => {
    const { error } = await supabase.from("profiles").update({
      full_name: fullName,
      phone,
      aadhaar_number: aadhaar,
    }).eq("user_id", user!.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Saved ✓" });
      setEditing(false);
      fetchProfile();
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <AppLayout>
      <div className="px-5 pt-12">
        <h1 className="text-2xl font-bold font-display mb-6">Profile</h1>

        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold font-display">{profile?.full_name || "User"}</h2>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        {/* Profile Info */}
        <div className="bg-card rounded-2xl p-5 border border-border space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Personal Info</h3>
            <Button size="sm" variant="ghost" onClick={() => editing ? saveProfile() : setEditing(true)} className="text-xs">
              {editing ? <><Check className="h-3.5 w-3.5 mr-1" /> Save</> : <><Edit2 className="h-3.5 w-3.5 mr-1" /> Edit</>}
            </Button>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground">Full Name</Label>
            {editing ? (
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1" />
            ) : (
              <p className="text-sm mt-0.5">{profile?.full_name || "—"}</p>
            )}
          </div>

          <div>
            <Label className="text-xs text-muted-foreground">Phone</Label>
            {editing ? (
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" />
            ) : (
              <p className="text-sm mt-0.5">{profile?.phone || "—"}</p>
            )}
          </div>

          <div>
            <Label className="text-xs text-muted-foreground">Aadhaar Number</Label>
            {editing ? (
              <Input value={aadhaar} onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, "").slice(0, 12))} className="mt-1" />
            ) : (
              <div className="flex items-center gap-2 mt-0.5">
                <Shield className="h-3.5 w-3.5 text-success" />
                <p className="text-sm">{profile?.aadhaar_number ? `XXXX XXXX ${profile.aadhaar_number.slice(-4)}` : "—"}</p>
              </div>
            )}
          </div>
        </div>

        {/* Logout */}
        <Button variant="destructive" className="w-full mt-6 h-12 rounded-xl" onClick={handleLogout}>
          <LogOut className="h-4 w-4 mr-2" /> Logout
        </Button>
      </div>
    </AppLayout>
  );
}
