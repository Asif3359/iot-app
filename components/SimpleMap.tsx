import { Location } from '@/types/location';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface SimpleMapProps {
  locations: {
    id: string;
    name: string;
    location: Location;
    isOnline: boolean;
  }[];
  onLocationPress?: (location: any) => void;
}

export const SimpleMap: React.FC<SimpleMapProps> = ({ locations, onLocationPress }) => {
  return (
    <View style={styles.container}>
      <View style={styles.mapPlaceholder}>
        <Text style={styles.mapTitle}>Location Tracker</Text>
        <Text style={styles.mapSubtitle}>Real-time Location Display</Text>
        
        <View style={styles.locationsList}>
          {locations.map((item) => (
            <View key={item.id} style={styles.locationItem}>
              <View style={[
                styles.statusDot,
                { backgroundColor: item.isOnline ? '#4CAF50' : '#F44336' }
              ]} />
              <View style={styles.locationInfo}>
                <Text style={styles.locationName}>{item.name}</Text>
                <Text style={styles.locationCoords}>
                  {item.location.latitude.toFixed(6)}, {item.location.longitude.toFixed(6)}
                </Text>
                <Text style={styles.locationTime}>
                  {new Date(item.location.timestamp).toLocaleTimeString()}
                </Text>
              </View>
            </View>
          ))}
        </View>
        
        {locations.length === 0 && (
          <Text style={styles.noLocations}>No locations available</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#e8f5e8',
    borderRadius: 12,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4CAF50',
    borderStyle: 'dashed',
  },
  mapTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 8,
  },
  mapSubtitle: {
    fontSize: 16,
    color: '#4CAF50',
    marginBottom: 30,
  },
  locationsList: {
    width: '100%',
    maxHeight: 300,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  locationInfo: {
    flex: 1,
  },
  locationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  locationCoords: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  locationTime: {
    fontSize: 11,
    color: '#999',
  },
  noLocations: {
    fontSize: 16,
    color: '#999',
    fontStyle: 'italic',
  },
});
