import { database } from '@/config/firebase';
import { Location as LocationType, RiderLocation } from '@/types/location';
import * as Location from 'expo-location';
import { off, onValue, ref, serverTimestamp, set } from 'firebase/database';

class LocationService {
  private watchId: Location.LocationSubscription | null = null;
  private isTracking = false;

  async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Permission to access location was denied');
        return false;
      }

      const backgroundStatus = await Location.requestBackgroundPermissionsAsync();
      if (backgroundStatus.status !== 'granted') {
        console.log('Permission to access background location was denied');
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      return false;
    }
  }

  async getCurrentLocation(): Promise<LocationType | null> {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: location.timestamp,
        accuracy: location.coords.accuracy ?? undefined,
        speed: location.coords.speed ?? undefined,
        heading: location.coords.heading ?? undefined,
      };
    } catch (error) {
      console.error('Error getting current location:', error);
      return null;
    }
  }

  async startLocationTracking(userId: string, userRole: string) {
    if (this.isTracking) {
      return;
    }

    this.isTracking = true;
    
    this.watchId = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000, // Update every 5 seconds
        distanceInterval: 10, // Update every 10 meters
      },
      async (location) => {
        const locationData: LocationType = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          timestamp: location.timestamp,
          accuracy: location.coords.accuracy ?? undefined,
          speed: location.coords.speed ?? undefined,
          heading: location.coords.heading ?? undefined,
        };

        this.updateLocationInDatabase(userId, locationData, userRole);
      }
    );
  }

  stopLocationTracking() {
    if (this.watchId) {
      this.watchId.remove();
      this.watchId = null;
    }
    this.isTracking = false;
  }

  private async updateLocationInDatabase(
    userId: string,
    location: LocationType,
    userRole: string
  ) {
    try {
      const locationRef = ref(database, `locations/${userId}`);
      await set(locationRef, {
        ...location,
        timestamp: serverTimestamp(),
        userRole,
        isOnline: true,
      });

      // Update user's online status
      const userStatusRef = ref(database, `users/${userId}/status`);
      await set(userStatusRef, {
        isOnline: true,
        lastSeen: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error updating location in database:', error);
    }
  }

  async getRiderLocations(): Promise<RiderLocation[]> {
    return new Promise((resolve, reject) => {
      const ridersRef = ref(database, 'locations');
      
      onValue(ridersRef, (snapshot) => {
        const data = snapshot.val();
        const riderLocations: RiderLocation[] = [];

        if (data) {
          Object.keys(data).forEach((userId) => {
            const locationData = data[userId];
            if (locationData.userRole === 'rider' && locationData.isOnline) {
              riderLocations.push({
                riderId: userId,
                riderName: `Rider ${userId}`, // You can fetch actual name from users collection
                location: {
                  latitude: locationData.latitude,
                  longitude: locationData.longitude,
                  timestamp: locationData.timestamp,
                  accuracy: locationData.accuracy,
                  speed: locationData.speed,
                  heading: locationData.heading,
                },
                isOnline: locationData.isOnline,
                lastSeen: locationData.timestamp,
              });
            }
          });
        }

        resolve(riderLocations);
      }, (error) => {
        reject(error);
      });
    });
  }

  subscribeToRiderLocations(callback: (riders: RiderLocation[]) => void) {
    const ridersRef = ref(database, 'locations');
    
    onValue(ridersRef, (snapshot) => {
      const data = snapshot.val();
      const riderLocations: RiderLocation[] = [];

      if (data) {
        Object.keys(data).forEach((userId) => {
          const locationData = data[userId];
          if (locationData.userRole === 'rider' && locationData.isOnline) {
            riderLocations.push({
              riderId: userId,
              riderName: `Rider ${userId}`,
              location: {
                latitude: locationData.latitude,
                longitude: locationData.longitude,
                timestamp: locationData.timestamp,
                accuracy: locationData.accuracy,
                speed: locationData.speed,
                heading: locationData.heading,
              },
              isOnline: locationData.isOnline,
              lastSeen: locationData.timestamp,
            });
          }
        });
      }

      callback(riderLocations);
    });

    return () => {
      off(ridersRef);
    };
  }

  async setUserOffline(userId: string) {
    try {
      const userStatusRef = ref(database, `users/${userId}/status`);
      await set(userStatusRef, {
        isOnline: false,
        lastSeen: serverTimestamp(),
      });

      const locationRef = ref(database, `locations/${userId}/isOnline`);
      await set(locationRef, false);
    } catch (error) {
      console.error('Error setting user offline:', error);
    }
  }
}

export const locationService = new LocationService();
