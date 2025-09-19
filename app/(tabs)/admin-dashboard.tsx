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

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [riders, setRiders] = useState<RiderLocation[]>([]);
  const [selectedRider, setSelectedRider] = useState<RiderLocation | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRiders: 0,
    onlineRiders: 0,
    offlineRiders: 0,
  });

  useEffect(() => {
    loadRiderLocations();
    
    // Subscribe to real-time updates
    const unsubscribe = locationService.subscribeToRiderLocations((updatedRiders) => {
      setRiders(updatedRiders);
      updateStats(updatedRiders);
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
      updateStats(riderLocations);
    } catch (error) {
      console.error('Error loading rider locations:', error);
      Alert.alert('Error', 'Failed to load rider locations');
    } finally {
      setIsLoading(false);
    }
  };

  const updateStats = (riderLocations: RiderLocation[]) => {
    const totalRiders = riderLocations.length;
    const onlineRiders = riderLocations.filter(rider => rider.isOnline).length;
    const offlineRiders = totalRiders - onlineRiders;

    setStats({
      totalRiders,
      onlineRiders,
      offlineRiders,
    });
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
        <Text style={styles.coordinates}>
          Lat: {item.location.latitude.toFixed(6)}, Lng: {item.location.longitude.toFixed(6)}
        </Text>
        {item.location.accuracy && (
          <Text style={styles.accuracy}>
            Accuracy: {item.location.accuracy.toFixed(0)}m
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderStatsCard = (title: string, value: number, color: string) => (
    <View style={[styles.statsCard, { borderLeftColor: color }]}>
      <Text style={styles.statsValue}>{value}</Text>
      <Text style={styles.statsTitle}>{title}</Text>
    </View>
  );

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Admin Dashboard</Text>
          <Text style={styles.subtitle}>Welcome, {user?.name}</Text>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          {renderStatsCard('Total Riders', stats.totalRiders, '#007AFF')}
          {renderStatsCard('Online', stats.onlineRiders, '#4CAF50')}
          {renderStatsCard('Offline', stats.offlineRiders, '#F44336')}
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
          <Text style={styles.ridersTitle}>Rider Management ({riders.length})</Text>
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
    backgroundColor: '#FF6B35',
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
  statsContainer: {
    flexDirection: 'row',
    margin: 16,
    marginTop: 0,
    justifyContent: 'space-between',
  },
  statsCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 4,
    borderLeftWidth: 4,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statsValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  statsTitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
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
    marginBottom: 2,
  },
  coordinates: {
    fontSize: 11,
    color: '#999',
    marginBottom: 2,
  },
  accuracy: {
    fontSize: 11,
    color: '#999',
  },
});
