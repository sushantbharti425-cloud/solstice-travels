# Solstice Travels

A modern, full-featured tour and travel web application built with HTML, Vanilla CSS, and Vanilla JavaScript.

## Features
- **Hero Landing Page (`/`)**: Quick-search bar, featured itineraries, interactive destination route atlas, traveler stories, and newsletter signup.
- **Tour Packages (`/package`)**: Category filters, search, sorting, wishlist saves, and day-by-day itinerary detail modals.
- **Boutique Hotels (`/hotels`)**: Star-rating filters, dynamic room-tier pricing, and side-by-side comparison modal.
- **Travel Services (`/services`)**: 8 concierge services, custom quote request form, and interactive Trip Budget Estimator.
- **Booking Checkout (`/booking`)**: Package/hotel booking flow, add-ons, live 12% GST calculation, and promo codes (`SOLSTICE10`, `WELCOME2000`, `HONEYMOON15`).
- **Payment Gateway (`/payment`)**: Simulated multi-method checkout (**UPI / QR**, **Card**, **Net Banking**, **Wallets**) with printable QR E-Ticket & Invoice.
- **AI Travel Concierge (`/chatbot`)**: **Aria** assistant (floating widget + full studio) with recommendation cards, booking lookup, visa/promo help, and packing checklist generator.
- **Admin Console (`/admin`)**: Password-protected dashboard for KPIs, bookings management, live package/hotel CRUD, inquiries inbox, promo codes, and credential settings.

## Demo Admin Login
- **Username**: `admin`
- **Password**: `solstice2026`

## Local Development
```bash
python3 server.py 8080
```
Then open `http://localhost:8080`.
