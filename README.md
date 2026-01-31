# CityPulse (Trinetra) 🌆  
### Real-Time Urban Issue Reporting & Visualization System

CityPulse (codename: **Trinetra**) is a mobile-based urban intelligence system that enables citizens to **report city issues in real time**, attach images with location data, and visualize incidents on an interactive map.  
The system is built for **fast demos, real-time updates, and civic monitoring use cases**.

---

## 🚀 Key Features

### 🔐 Authentication
- Email + Password login (auto sign-up for demo)
- Anonymous login for quick access
- Firebase Authentication integration

### 📝 Report Submission
- Text-based issue reporting
- Image upload from gallery
- EXIF GPS extraction (if available)
- Manual or current location selection
- Firebase Firestore + Storage integration

### 🗺️ Live Map View
- Interactive map centered on Hyderabad
- Color-coded markers by source:
  - **Blue** → User reports  
  - **Green** → Scraped data  
  - **Red** → Traffic reports
- Marker callouts showing:
  - Source
  - Summary / description
  - Time since report

### 📋 Reports Feed
- Real-time feed of submitted reports
- Filters: All / Pending / Resolved
- Image preview support
- Firestore real-time listeners

### 🎨 UI Enhancements
- Custom background image for login screen
- Unified background image for all main tabs
- Clean, card-based layout for demo clarity

---

## 🛠️ Tech Stack

### Frontend
- **React Native**
- **Expo (Expo Go for demo)**
- **Expo Router**
- **react-native-maps**

### Backend / Cloud
- **Firebase Authentication**
- **Firebase Firestore**
- **Firebase Storage**

### APIs & SDKs
- Expo Image Picker
- Expo Location
- Firebase Web SDK

---

## 📁 Project Structure
CityPulse/
├── frontend/
│ ├── app/
│ │ ├── _layout.tsx
│ │ ├── index.tsx # Home screen
│ │ ├── login.tsx # Login screen
│ │ ├── report.tsx # Submit report
│ │ ├── feed.tsx # Reports feed
│ │ └── map.tsx # Live map view
│ ├── assets/
│ │ └── images/
│ │ ├── login_bg.png
│ │ └── app_bg.png
│ ├── src/
│ │ └── firebase.ts
│ ├── app.json
│ └── package.json


---

## ▶️ Running the Project (Expo Go Demo)

### Prerequisites
- Node.js (LTS)
- Expo Go app installed on phone
- Firebase project configured

### Steps
```bash
cd frontend
npm install
npx expo start
