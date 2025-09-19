# Location Tracker App

A React Native application for real-time location tracking with role-based access control. The app allows riders to share their location and users to view rider locations in real-time.

## Features

### 🔐 Authentication System
- User registration and login
- Role-based access control (User, Rider, Admin)
- Protected routes based on user roles
- Static authentication for demo purposes

### 📍 Location Tracking
- Real-time location tracking for riders
- Live location streaming to users
- Background location tracking
- Location accuracy and speed information

### 🗺️ Interactive Maps
- Google Maps integration
- Real-time marker updates
- User location display
- Rider location visualization

### 👥 Role-Based Dashboards

#### User Dashboard
- View all available riders on map
- Real-time location updates
- Rider status (online/offline)
- Rider information display

#### Rider Dashboard
- Start/stop location sharing
- Real-time location tracking
- Current location display
- Online/offline status toggle

#### Admin Dashboard
- Monitor all riders
- View rider statistics
- Real-time location tracking
- Comprehensive rider management

## Tech Stack

- **React Native** with Expo
- **TypeScript** for type safety
- **Firebase Realtime Database** for real-time data
- **React Native Maps** for map visualization
- **Expo Location** for location services
- **AsyncStorage** for local data persistence

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd iotapp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Firebase Setup**
   - Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Realtime Database
   - Copy your Firebase configuration
   - Update `config/firebase.ts` with your Firebase config

4. **Start the development server**
   ```bash
   npm start
   ```

## Firebase Configuration

Update the Firebase configuration in `config/firebase.ts`:

```typescript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project-default-rtdb.firebaseio.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

## Demo Accounts

The app includes static demo accounts for testing:

- **User Account**: `user@example.com` / `password123`
- **Rider Account**: `rider@example.com` / `password123`
- **Admin Account**: `admin@example.com` / `password123`

## Project Structure

```
iotapp/
├── app/
│   ├── auth/                 # Authentication screens
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── _layout.tsx
│   ├── (tabs)/              # Main app screens
│   │   ├── user-dashboard.tsx
│   │   ├── rider-dashboard.tsx
│   │   ├── admin-dashboard.tsx
│   │   ├── index.tsx
│   │   └── _layout.tsx
│   └── _layout.tsx          # Root layout
├── components/
│   └── ProtectedRoute.tsx   # Route protection component
├── config/
│   └── firebase.ts          # Firebase configuration
├── contexts/
│   └── AuthContext.tsx      # Authentication context
├── services/
│   └── locationService.ts   # Location tracking service
├── types/
│   ├── auth.ts              # Authentication types
│   └── location.ts          # Location types
└── ...
```

## Key Features Implementation

### Authentication Flow
1. User registers/logs in with role selection
2. Authentication state is managed via React Context
3. Routes are protected based on user roles
4. Automatic redirection to appropriate dashboard

### Location Tracking
1. Riders request location permissions
2. Real-time location updates sent to Firebase
3. Users subscribe to rider location updates
4. Maps display real-time rider positions

### Role-Based Access
- **Users**: Can view rider locations and track them
- **Riders**: Can share their location and manage tracking status
- **Admins**: Can monitor all riders and view comprehensive statistics

## Permissions

The app requires the following permissions:

### Android
- `ACCESS_FINE_LOCATION`
- `ACCESS_COARSE_LOCATION`
- `ACCESS_BACKGROUND_LOCATION`

### iOS
- Location when in use
- Location always (for background tracking)

## Development

### Running on Device
1. Install Expo Go app on your device
2. Scan the QR code from the terminal
3. The app will load on your device

### Running on Simulator
```bash
# For iOS
npm run ios

# For Android
npm run android
```

## Database Structure

The Firebase Realtime Database structure:

```
{
  "locations": {
    "userId": {
      "latitude": number,
      "longitude": number,
      "timestamp": timestamp,
      "accuracy": number,
      "speed": number,
      "heading": number,
      "userRole": string,
      "isOnline": boolean
    }
  },
  "users": {
    "userId": {
      "status": {
        "isOnline": boolean,
        "lastSeen": timestamp
      }
    }
  }
}
```

## Future Enhancements

- [ ] Push notifications for location updates
- [ ] Route history and analytics
- [ ] Geofencing capabilities
- [ ] Real Firebase Authentication
- [ ] User profile management
- [ ] Chat functionality between users and riders
- [ ] Trip booking and scheduling
- [ ] Payment integration

## Troubleshooting

### Common Issues

1. **Location permissions not granted**
   - Check device settings
   - Ensure permissions are properly configured in app.json

2. **Firebase connection issues**
   - Verify Firebase configuration
   - Check database rules and permissions

3. **Maps not displaying**
   - Ensure Google Maps API key is configured
   - Check network connectivity

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.