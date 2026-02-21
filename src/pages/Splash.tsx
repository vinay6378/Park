import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Car, MapPin, CreditCard, Shield } from "lucide-react";

const slides = [
  {
    icon: Car,
    title: "Find Parking Instantly",
    description: "Discover available parking spots across all Rajasthan smart cities",
    color: "text-primary",
  },
  {
    icon: MapPin,
    title: "Navigate Easily",
    description: "Get directions to your parking spot with interactive maps",
    color: "text-accent",
  },
  {
    icon: CreditCard,
    title: "Save Money",
    description: "Pay ₹15 for bikes & ₹25 for cars — save ₹5 on every booking!",
    color: "text-secondary",
  },
  {
    icon: Shield,
    title: "Secure & Verified",
    description: "Aadhaar-verified accounts for safe and trusted parking",
    color: "text-primary",
  },
];

export default function Splash() {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-lg mx-auto px-6">
      {/* Logo */}
      <div className="pt-16 pb-8 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div className="inline-flex items-center gap-2 bg-primary rounded-2xl px-4 py-2.5">
            <Car className="h-7 w-7 text-primary-foreground" />
            <span className="text-2xl font-bold font-display text-primary-foreground">ParkHere</span>
          </div>
          <p className="text-muted-foreground text-sm mt-3">Smart Parking for Rajasthan</p>
        </motion.div>
      </div>

      {/* Slide */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="text-center"
          >
            <div className="w-24 h-24 rounded-3xl bg-muted flex items-center justify-center mx-auto mb-6">
              {(() => {
                const Icon = slides[current].icon;
                return <Icon className={`h-12 w-12 ${slides[current].color}`} />;
              })()}
            </div>
            <h2 className="text-2xl font-bold font-display mb-3">{slides[current].title}</h2>
            <p className="text-muted-foreground text-sm max-w-xs mx-auto">{slides[current].description}</p>
          </motion.div>
        </AnimatePresence>

        {/* Dots */}
        <div className="flex gap-2 mt-10">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all ${i === current ? "w-8 bg-primary" : "w-2 bg-muted-foreground/30"}`}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="pb-10 space-y-3">
        {current < slides.length - 1 ? (
          <>
            <Button onClick={() => setCurrent(current + 1)} className="w-full h-12 rounded-xl text-base font-semibold">
              Next
            </Button>
            <Button variant="ghost" onClick={() => navigate("/auth")} className="w-full text-muted-foreground">
              Skip
            </Button>
          </>
        ) : (
          <Button onClick={() => navigate("/auth")} className="w-full h-12 rounded-xl text-base font-semibold">
            Get Started
          </Button>
        )}
      </div>
    </div>
  );
}
