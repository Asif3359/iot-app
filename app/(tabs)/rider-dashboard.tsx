import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { locationService } from '@/services/locationService';
import { Location } from '@/types/location';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

export default function RiderDashboard() {
  const { user, logout } = useAuth();
  const [isTracking, setIsTracking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    requestPermissions();
    // Automatically get current location when component loads
    getCurrentLocation();
    return () => {
      // Stop tracking when component unmounts
      if (isTracking) {
        locationService.stopLocationTracking();
        if (user) {
          locationService.setUserOffline(user.id);
        }
      }
    };
  }, []);

  const requestPermissions = async () => {
    const hasPermission = await locationService.requestPermissions();
    if (!hasPermission) {
      Alert.alert(
        'Location Permission Required',
        'This app needs location permission to track your position. Please enable it in settings.',
        [{ text: 'OK' }]
      );
    }
  };

  const toggleTracking = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      if (isTracking) {
        // Stop tracking
        locationService.stopLocationTracking();
        await locationService.setUserOffline(user.id);
        setIsTracking(false);
        Alert.alert('Tracking Stopped', 'Your location is no longer being shared');
      } else {
        // Start tracking
        const hasPermission = await locationService.requestPermissions();
        if (!hasPermission) {
          Alert.alert(
            'Permission Required',
            'Location permission is required to start tracking'
          );
          setIsLoading(false);
          return;
        }

        locationService.startLocationTracking(user.id, user.role);
        setIsTracking(true);
        Alert.alert('Tracking Started', 'Your location is now being shared with users');
      }
    } catch (error) {
      console.error('Error toggling tracking:', error);
      Alert.alert('Error', 'Failed to update tracking status');
    } finally {
      setIsLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    setIsLoading(true);
    try {
      const location = await locationService.getCurrentLocation();
      if (location) {
        setCurrentLocation(location);
      } else {
        Alert.alert('Error', 'Unable to get current location');
      }
    } catch (error) {
      console.error('Error getting current location:', error);
      Alert.alert('Error', 'Failed to get current location');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout? This will stop location tracking.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            if (isTracking) {
              locationService.stopLocationTracking();
              if (user) {
                await locationService.setUserOffline(user.id);
              }
            }
            await logout();
          }
        }
      ]
    );
  };

  return (
    <ProtectedRoute allowedRoles={['rider']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Rider Dashboard</Text>
          <Text style={styles.subtitle}>Welcome, {user?.name}</Text>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statusContainer}>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Location Tracking:</Text>
            <Switch
              value={isTracking}
              onValueChange={toggleTracking}
              disabled={isLoading}
              trackColor={{ false: '#767577', true: '#4CAF50' }}
              thumbColor={isTracking ? '#fff' : '#f4f3f4'}
            />
          </View>
          <Text style={[
            styles.statusText,
            { color: isTracking ? '#4CAF50' : '#F44336' }
          ]}>
            {isTracking ? 'ONLINE - Sharing location' : 'OFFLINE - Not sharing location'}
          </Text>
        </View>

        <View style={styles.mapContainer}>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            initialRegion={{
              latitude: currentLocation?.latitude || 23.8127075,
              longitude: currentLocation?.longitude || 90.36896,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            }}
            showsUserLocation={true}
            showsMyLocationButton={true}
            followsUserLocation={isTracking}
          >
            {currentLocation && (
              <Marker
                coordinate={{
                  latitude: currentLocation.latitude,
                  longitude: currentLocation.longitude,
                }}
                title="Your Location"
                description={`Accuracy: ${currentLocation.accuracy?.toFixed(0)}m`}
                pinColor="#007AFF"
              />
            )}
          </MapView>
        </View>

        <View style={styles.controlsContainer}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={getCurrentLocation}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>Get Current Location</Text>
          </TouchableOpacity>

          <View style={styles.infoContainer}>
            <Text style={styles.infoTitle}>Rider Information</Text>
            <Text style={styles.infoText}>Name: {user?.name}</Text>
            <Text style={styles.infoText}>Phone: {user?.phone || 'Not provided'}</Text>
            <Text style={styles.infoText}>
              Status: {isTracking ? 'Active' : 'Inactive'}
            </Text>
            {currentLocation && (
              <>
                <Text style={styles.infoText}>
                  Last Location: {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
                </Text>
                <Text style={styles.infoText}>
                  Accuracy: {currentLocation.accuracy?.toFixed(0)}m
                </Text>
              </>
            )}
          </View>
        </View>
      </View>
    </ProtectedRoute>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 20,
    paddingTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  subtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
  },
  logoutButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  logoutText: {
    color: 'white',
    fontWeight: '600',
  },
  statusContainer: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  mapContainer: {
    flex: 1,
    margin: 16,
    marginTop: 0,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  map: {
    flex: 1,
  },
  controlsContainer: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  infoContainer: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 16,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
});
