import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { locationService } from '@/services/locationService';
import { RiderLocation } from '@/types/location';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const [riders, setRiders] = useState<RiderLocation[]>([]);
  const [selectedRider, setSelectedRider] = useState<RiderLocation | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadRiderLocations();
    
    // Subscribe to real-time updates
    const unsubscribe = locationService.subscribeToRiderLocations((updatedRiders) => {
      setRiders(updatedRiders);
      setIsLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const loadRiderLocations = async () => {
    try {
      const riderLocations = await locationService.getRiderLocations();
      setRiders(riderLocations);
    } catch (error) {
      console.error('Error loading rider locations:', error);
      Alert.alert('Error', 'Failed to load rider locations');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRiderLocations();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await logout();
          }
        }
      ]
    );
  };

  const renderRiderItem = ({ item }: { item: RiderLocation }) => (
    <TouchableOpacity
      style={[
        styles.riderItem,
        selectedRider?.riderId === item.riderId && styles.selectedRiderItem
      ]}
      onPress={() => setSelectedRider(item)}
    >
      <View style={styles.riderInfo}>
        <Text style={styles.riderName}>{item.riderName}</Text>
        <View style={styles.statusContainer}>
          <View style={[
            styles.statusDot,
            { backgroundColor: item.isOnline ? '#4CAF50' : '#F44336' }
          ]} />
          <Text style={styles.statusText}>
            {item.isOnline ? 'Online' : 'Offline'}
          </Text>
        </View>
        <Text style={styles.lastSeen}>
          Last seen: {new Date(item.lastSeen).toLocaleTimeString()}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ProtectedRoute allowedRoles={['user']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>User Dashboard</Text>
          <Text style={styles.subtitle}>Welcome, {user?.name}</Text>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.mapContainer}>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            initialRegion={{
              latitude: 23.8127075,
              longitude: 90.36896,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            }}
            showsUserLocation={true}
            showsMyLocationButton={true}
          >
            {riders.map((rider) => (
              <Marker
                key={rider.riderId}
                coordinate={{
                  latitude: rider.location.latitude,
                  longitude: rider.location.longitude,
                }}
                title={rider.riderName}
                description={`Status: ${rider.isOnline ? 'Online' : 'Offline'}`}
                pinColor={rider.isOnline ? '#4CAF50' : '#F44336'}
                onPress={() => setSelectedRider(rider)}
              />
            ))}
          </MapView>
        </View>

        <View style={styles.ridersListContainer}>
          <Text style={styles.ridersTitle}>Available Riders ({riders.length})</Text>
          <FlatList
            data={riders}
            renderItem={renderRiderItem}
            keyExtractor={(item) => item.riderId}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            style={styles.ridersList}
            showsVerticalScrollIndicator={false}
          />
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
    backgroundColor: '#007AFF',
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
  mapContainer: {
    flex: 1,
    margin: 16,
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
  ridersListContainer: {
    height: 200,
    backgroundColor: 'white',
    margin: 16,
    marginTop: 0,
    borderRadius: 12,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  ridersTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  ridersList: {
    flex: 1,
  },
  riderItem: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  selectedRiderItem: {
    backgroundColor: '#e3f2fd',
    borderColor: '#007AFF',
    borderWidth: 2,
  },
  riderInfo: {
    flex: 1,
  },
  riderName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 14,
    color: '#666',
  },
  lastSeen: {
    fontSize: 12,
    color: '#999',
  },
});
