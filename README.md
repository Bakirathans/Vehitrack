# 🚗 VehiTrack – Smart Vehicle Tracking System

## Overview
VehiTrack is a real-time GPS vehicle tracking web app powered by ESP32, 
Firebase Realtime Database, and Leaflet.js maps.

---

## 📁 Project Structure
\`\`\`
VehiTrack/
├── index.html          ← Main web app
├── style.css           ← Light-themed colorful UI
├── app.js              ← Firebase + map logic + ETA engine
├── VehiTrack_ESP32.ino ← Arduino/ESP32 firmware
└── README.md
\`\`\`

---

## 🔧 ESP32 Setup
1. Install Arduino IDE + ESP32 board support
2. Install libraries:
   - TinyGPS++ (by Mikal Hart)
   - Firebase ESP Client (by Mobizt)
3. Edit VehiTrack_ESP32.ino:
   - Set WIFI_SSID / WIFI_PASSWORD
   - Set FIREBASE_SECRET from Firebase Console
     → Project Settings → Service Accounts → Database secrets
4. Upload to ESP32

## 🌐 Web App Setup
1. Open index.html in a browser (or serve via VS Code Live Server)
2. App auto-connects to your Firebase database
3. Enter your stop's coordinates + avg speed
4. Click "Set Destination" to see ETA

## 🗄️ Firebase Structure
\`\`\`
vehitrack-5bddd-default-rtdb/
└── vehicle/
    └── location/
        ├── latitude
        ├── longitude
        ├── speed_kmh
        ├── satellites
        ├── hdop
        └── timestamp
\`\`\`

## 📡 Hardware
- ESP32 Dev Module
- NEO-6M / NEO-8M GPS Module
  - TX → ESP32 GPIO 16
  - RX → ESP32 GPIO 17
  - VCC → 3.3V/5V
  - GND → GND
`
};
