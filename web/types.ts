// ============================================================
// Gomovo Shared Types — used by API, Mobile, and Web apps
// ============================================================

// ---------- User ----------
export type UserRole = 'customer' | 'rider' | 'both';

export interface User {
  id: string;
  firebaseUid: string;
  phone: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  role: UserRole;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---------- Rider Profile ----------
export type VehicleType = 'bike' | 'car' | 'auto';

export interface RiderProfile {
  id: string;
  userId: string;
  vehicleType: VehicleType;
  vehicleNumber: string;
  licenseNumber: string;
  helmetPhotoUrl?: string;
  helmetVerified: boolean;
  rating: number;
  totalRides: number;
  isActive: boolean;
}

// ---------- Route ----------
export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Route {
  id: string;
  riderId: string;
  name?: string;
  origin: LatLng;
  destination: LatLng;
  originLabel?: string;
  destLabel?: string;
  departureTime: string; // HH:mm
  daysActive: DayOfWeek[];
  seatsAvailable: number;
  pricePerSeat: number; // paise
  isActive: boolean;
  createdAt: string;
}

// ---------- Stop ----------
export type StopType = 'bus_stop' | 'metro' | 'college_gate' | 'landmark';

export interface Stop {
  id: string;
  name: string;
  location: LatLng;
  type: StopType;
  city: string;
  isActive: boolean;
}

export interface RouteStop {
  id: string;
  routeId: string;
  stopId: string;
  stop?: Stop;
  stopOrder: number;
  etaOffsetMin: number;
}

// ---------- Booking ----------
export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface Booking {
  id: string;
  customerId: string;
  routeId: string;
  pickupStopId: string;
  dropoffStopId: string;
  rideDate: string; // YYYY-MM-DD
  status: BookingStatus;
  amount: number; // paise
  platformFee: number; // paise
  paymentId?: string;
  rated: boolean;
  createdAt: string;
}

// ---------- Buddy ----------
export type BuddyStatus = 'pending' | 'active' | 'paused';

export interface Buddy {
  id: string;
  riderId: string;
  customerId: string;
  routeId: string;
  autoBook: boolean;
  status: BuddyStatus;
  createdAt: string;
}

// ---------- Subscription ----------
export type SubscriptionPlan = 'weekly' | 'monthly';
export type SubscriptionStatus = 'created' | 'active' | 'paused' | 'cancelled';

export interface Subscription {
  id: string;
  customerId: string;
  routeId: string;
  planType: SubscriptionPlan;
  pickupStopId: string;
  dropoffStopId: string;
  razorpaySubId?: string;
  status: SubscriptionStatus;
  startsAt: string;
  endsAt: string;
  createdAt: string;
}

// ---------- Rating ----------
export interface Rating {
  id: string;
  bookingId: string;
  fromUserId: string;
  toUserId: string;
  score: number; // 1-5
  comment?: string;
  createdAt: string;
}

// ---------- API Request/Response Types ----------

export interface SearchRoutesRequest {
  pickup: LatLng;
  dropoff: LatLng;
  time: string; // HH:mm
  date: string; // YYYY-MM-DD
  radiusM?: number; // default 500
}

export interface RouteSearchResult {
  id: string;
  rider: {
    name: string;
    rating: number;
    totalRides: number;
    vehicle: string;
    avatarUrl?: string;
  };
  originLabel?: string;
  destLabel?: string;
  departureTime: string;
  pickupStop: {
    id: string;
    name: string;
    eta: string;
  };
  dropoffStop: {
    id: string;
    name: string;
    eta: string;
  };
  price: number;
  seatsLeft: number;
}

export interface SearchRoutesResponse {
  routes: RouteSearchResult[];
}

export interface CreateBookingRequest {
  routeId: string;
  pickupStopId: string;
  dropoffStopId: string;
  rideDate: string;
}

export interface CreateRouteRequest {
  name?: string;
  origin: LatLng;
  destination: LatLng;
  originLabel?: string;
  destLabel?: string;
  departureTime: string;
  daysActive: DayOfWeek[];
  seatsAvailable: number;
  pricePerSeat: number;
  stopIds?: string[];
}

// ---------- Socket Events ----------

export interface LocationUpdate {
  lat: number;
  lng: number;
  bearing: number;
  routeId: string;
  timestamp: number;
}

export interface RideStatusUpdate {
  bookingId: string;
  status: BookingStatus;
  timestamp: number;
}

export interface RideLocationBroadcast {
  lat: number;
  lng: number;
  bearing: number;
  eta: number; // minutes
}

// ---------- Constants ----------

export const PLATFORM_FEE_PERCENT = 0.15; // 15%
export const MIN_RATING_THRESHOLD = 3.5;
export const MAX_SEARCH_RADIUS_M = 2000;
export const DEFAULT_SEARCH_RADIUS_M = 500;
export const OTP_LENGTH = 4;

export const BANGALORE_CENTER: LatLng = {
  lat: 12.9716,
  lng: 77.5946,
};

export const BANGALORE_CORRIDORS = [
  { name: 'Koramangala → Electronic City', key: 'krmg_ec' },
  { name: 'HSR Layout → Whitefield', key: 'hsr_wf' },
  { name: 'Jayanagar → Christ University', key: 'jngr_christ' },
  { name: 'Rajajinagar → PES University', key: 'rjn_pes' },
  { name: 'Majestic → RV College', key: 'mjstc_rv' },
] as const;
