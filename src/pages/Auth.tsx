import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Car, Bike, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate("/home");
      } else {
        if (!aadhaar || aadhaar.length !== 12) {
          toast({ title: "Invalid Aadhaar", description: "Please enter a valid 12-digit Aadhaar number", variant: "destructive" });
          setLoading(false);
          return;
        }
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        // Update profile with phone and aadhaar after signup
        toast({ title: "Check your email", description: "We've sent you a verification link. Please verify to continue." });
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-primary px-6 pt-12 pb-10 rounded-b-[2rem]">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="bg-primary-foreground/20 rounded-xl p-2">
              <Car className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-3xl font-bold font-display text-primary-foreground">ParkHere</h1>
          <p className="text-primary-foreground/80 mt-1 text-sm">Smart Parking for Rajasthan</p>
        </motion.div>
      </div>

      {/* Form */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex-1 px-6 -mt-6">
        <div className="bg-card rounded-2xl shadow-lg p-6">
          {/* Toggle */}
          <div className="flex bg-muted rounded-xl p-1 mb-6">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${isLogin ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"}`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${!isLogin ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"}`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <Label htmlFor="fullName" className="text-sm">Full Name</Label>
                  <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" required />
                </div>
                <div>
                  <Label htmlFor="phone" className="text-sm">Phone Number</Label>
                  <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 XXXXX XXXXX" required />
                </div>
                <div>
                  <Label htmlFor="aadhaar" className="text-sm">Aadhaar Number *</Label>
                  <Input id="aadhaar" value={aadhaar} onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, "").slice(0, 12))} placeholder="XXXX XXXX XXXX" required maxLength={12} />
                  <p className="text-xs text-muted-foreground mt-1">Mandatory for verification</p>
                </div>
              </>
            )}

            <div>
              <Label htmlFor="email" className="text-sm">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" required />
            </div>

            <div>
              <Label htmlFor="password" className="text-sm">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" required minLength={6} />
            </div>

            <Button type="submit" className="w-full h-12 text-base font-semibold rounded-xl" disabled={loading}>
              {loading ? "Please wait..." : isLogin ? "Login" : "Create Account"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>
        </div>

        {/* Pricing info */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-6 bg-secondary/10 rounded-2xl p-4">
          <p className="text-sm font-semibold font-display text-center mb-3">Why use ParkHere?</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-card rounded-xl p-3 text-center">
              <Bike className="h-5 w-5 mx-auto text-secondary mb-1" />
              <p className="text-lg font-bold font-display">₹15</p>
              <p className="text-[10px] text-muted-foreground">Bike / 3hrs</p>
              <p className="text-[10px] text-secondary font-semibold">Save ₹5!</p>
            </div>
            <div className="bg-card rounded-xl p-3 text-center">
              <Car className="h-5 w-5 mx-auto text-secondary mb-1" />
              <p className="text-lg font-bold font-display">₹25</p>
              <p className="text-[10px] text-muted-foreground">Car / 3hrs</p>
              <p className="text-[10px] text-secondary font-semibold">Save ₹5!</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
