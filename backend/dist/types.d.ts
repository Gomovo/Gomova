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
    departureTime: string;
    daysActive: DayOfWeek[];
    seatsAvailable: number;
    pricePerSeat: number;
    isActive: boolean;
    createdAt: string;
}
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
export type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
export interface Booking {
    id: string;
    customerId: string;
    routeId: string;
    pickupStopId: string;
    dropoffStopId: string;
    rideDate: string;
    status: BookingStatus;
    amount: number;
    platformFee: number;
    paymentId?: string;
    rated: boolean;
    createdAt: string;
}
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
export interface Rating {
    id: string;
    bookingId: string;
    fromUserId: string;
    toUserId: string;
    score: number;
    comment?: string;
    createdAt: string;
}
export interface SearchRoutesRequest {
    pickup: LatLng;
    dropoff: LatLng;
    time: string;
    date: string;
    radiusM?: number;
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
    eta: number;
}
export declare const PLATFORM_FEE_PERCENT = 0.15;
export declare const MIN_RATING_THRESHOLD = 3.5;
export declare const MAX_SEARCH_RADIUS_M = 2000;
export declare const DEFAULT_SEARCH_RADIUS_M = 500;
export declare const OTP_LENGTH = 4;
export declare const BANGALORE_CENTER: LatLng;
export declare const BANGALORE_CORRIDORS: readonly [{
    readonly name: "Koramangala → Electronic City";
    readonly key: "krmg_ec";
}, {
    readonly name: "HSR Layout → Whitefield";
    readonly key: "hsr_wf";
}, {
    readonly name: "Jayanagar → Christ University";
    readonly key: "jngr_christ";
}, {
    readonly name: "Rajajinagar → PES University";
    readonly key: "rjn_pes";
}, {
    readonly name: "Majestic → RV College";
    readonly key: "mjstc_rv";
}];
