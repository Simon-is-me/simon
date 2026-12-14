export type PageId = 'home' | 'book' | 'bookings' | 'driver' | 'help';

export type LanguageMode = 'both' | 'ne' | 'en';

export type VehicleType = 'auto' | 'jeep' | 'other';

export type AccountRole = 'passenger' | 'driver';

export type BookingStatus = 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';

export interface UserAccount {
  uid: string;
  displayName: string;
  activeRole: AccountRole;
}

export interface DriverProfile {
  driverId: string;
  displayName: string;
  vehicleType: VehicleType;
  vehiclePlate: string;
  phone: string;
  isOnline: boolean;
}

export interface Booking {
  id: string;
  bookingCode: string;
  passengerId: string;
  passengerName: string;
  passengerPhone: string;
  pickup: string;
  destination: string;
  vehicleType: VehicleType;
  passengers: number;
  fare: number;
  status: BookingStatus;
  driverId: string | null;
  driverName: string | null;
  driverPhone: string | null;
  driverVehicle: string | null;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface SupportReport {
  id: string;
  userId: string;
  phone: string;
  description: string;
  createdAtMs: number;
}
