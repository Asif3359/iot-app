export interface Location {
  latitude: number;
  longitude: number;
  timestamp: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
}

export interface RiderLocation {
  riderId: string;
  riderName: string;
  location: Location;
  isOnline: boolean;
  lastSeen: number;
}

export interface LocationUpdate {
  userId: string;
  location: Location;
  timestamp: number;
}
