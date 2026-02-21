
# 🅿️ ParkHere - Smart Parking App for Rajasthan

## Overview
A native mobile parking management app covering Rajasthan's smart cities — malls, offices, theaters, supermarkets, and dedicated parking areas. Users discover, book, and pay for parking at discounted rates through the app.

---

## 🔐 1. User Authentication
- **Registration & Login** with email, phone number, and Aadhaar card (mandatory)
- Aadhaar verification input during signup
- Profile page showing user details, vehicle info (bike/car), and booking history
- Secure authentication via Supabase Auth

## 🗺️ 2. Parking Discovery & Maps
- **Interactive OpenStreetMap** showing all parking locations across Rajasthan
- Pin markers for each parking location with type icons (mall, office, theater, etc.)
- User's current location detection
- **Navigation assistance** — directions to the parking spot
- Tap a marker to see details, availability, and pricing

## 🏙️ 3. City-wise Browsing & Filtering
- Browse by Rajasthan cities (Jaipur, Jodhpur, Udaipur, Kota, Ajmer, etc.)
- Filter by location type: Malls, Offices, Theaters, Supermarkets, Parking Places
- Search by parking name or area
- Sort by distance, price, or availability

## 📊 4. Real-time Slot Availability
- Live count of available bike and car slots per location
- Visual slot grid showing occupied vs. available
- Color-coded availability indicators (green = available, red = full)
- Auto-refresh to keep data current

## 🎫 5. Booking Management
- **Pre-booking** — reserve a slot in advance
- **Instant booking** — book for immediate use
- Select vehicle type (Bike or Car)
- Choose duration (3-hour blocks)
- View active, upcoming, and past bookings
- Cancel bookings with cancellation policy
- Digital parking ticket/QR code

## 💰 6. Pricing System (App Discount Model)
| Vehicle | App Price (3hrs) | Without App (3hrs) |
|---------|-----------------|-------------------|
| Bike    | ₹15             | ₹20               |
| Car     | ₹25             | ₹30               |

- Clear savings displayed to encourage app usage
- Pricing shown on booking screen with "You save ₹5!" badge

## 💳 7. Payment Integration (Stripe)
- Real payment processing via Stripe
- Support for Cards and digital wallets
- Payment history and receipts
- Refund processing for cancellations

## 🤖 8. AI Chatbot (Powered by Google Gemini)
- **Conversational AI assistant** accessible from any screen
- Capabilities:
  - Help users find parking near a destination
  - Guide users to their booked parking slot
  - Check real-time availability via conversation
  - Help book parking slots through chat
  - Answer FAQs about pricing, cancellation, etc.
  - Provide directions and navigation tips
- Floating chat button on all screens
- Streaming responses for fast interaction

## 👨‍💼 9. Admin Panel (Parking Owners)
- **Dashboard** with revenue, bookings, and occupancy stats
- Add/edit/remove parking locations
- Manage slot counts (bike & car)
- Update real-time availability
- View all bookings for their location
- Revenue reports and analytics

## 📱 10. Native Mobile App (Capacitor)
- Built as a native app via Capacitor for Android & iOS
- App Store / Play Store ready
- Native features: GPS location, push notifications
- Mobile-first responsive design throughout

---

## App Screens Summary
1. **Splash / Onboarding** — App intro with key features
2. **Login / Register** — Email, phone, Aadhaar input
3. **Home** — Map view + nearby parking + city selector
4. **Search & Filter** — Browse all locations with filters
5. **Parking Detail** — Slot availability, pricing, book button
6. **Booking Flow** — Vehicle type → Duration → Payment
7. **My Bookings** — Active, upcoming, past bookings with QR tickets
8. **AI Chatbot** — Full-screen chat interface
9. **Profile** — User info, vehicles, payment methods
10. **Admin Dashboard** — Location management, analytics

---

## Backend (Supabase + Lovable Cloud)
- Database for users, parking locations, slots, bookings, payments
- Real-time subscriptions for slot availability updates
- Edge functions for AI chatbot and payment processing
- Row-level security for data protection

