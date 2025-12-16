
export interface FlightInput {
  flightNumber: string;
  departureTime: string; // HH:MM
}

export interface UserPreferences {
  destination: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  outboundFlight?: FlightInput;
  inboundFlight?: FlightInput;
  travelersAges: number[]; // Array of ages
  budget: string;
  interests: string[];
  customInterest?: string;
  dietaryRestrictions: string;
  accessibility: string;
  isFirstTime?: boolean;
  attractionType?: string; // 'classic', 'hidden', 'mix'
  constraints?: string; // New field for specific user constraints
}

export interface TravelInfo {
  method: string; // "Walk", "Metro", "Taxi", "Bus"
  duration: string; // "15 min"
  distance?: string; // "1.2 km"
  description?: string; // "Take line 1"
}

export interface Activity {
  time: string;
  activityName: string;
  description: string;
  extendedDescription?: string;
  locationName: string;
  costEstimate: string;
  travelFromPrevious?: TravelInfo;
  website?: string; // New
  phoneNumber?: string; // New
  tips?: string; // New (Best time to visit, free entry, etc.)
}

export interface DayWeather {
  condition: string; // "Sunny", "Rainy", "Cloudy", etc.
  minTemp: string; // New field e.g. "12°C"
  maxTemp: string; // New field e.g. "24°C"
  icon: string; // simplified icon name
}

export interface DayPlan {
  dayNumber: number;
  date: string; // Specific date string
  theme: string;
  weather?: DayWeather;
  transportationTip?: string;
  activities: Activity[];
}

export interface EmergencyInfo {
  police: string;
  ambulance: string;
  embassy: string;
  generalTip: string;
}

export interface FoodRecommendation {
  dishName: string;
  description: string;
  recommendedPlace: string;
  website?: string; // New
  phoneNumber?: string; // New
}

export interface FlightDetails {
  direction: 'outbound' | 'inbound';
  flightNumber: string;
  airline: string;
  departureTime: string;
  arrivalTime: string;
  airport: string;
  terminal: string;
  gate?: string; // Estimated/Historical
  checkInCounter?: string;
}

export interface TripItinerary {
  id?: string;
  createdAt?: string;
  tripTitle: string;
  summary: string;
  days: DayPlan[];
  flights: FlightDetails[];
  emergencyInfo: EmergencyInfo;
  packingList: string[];
  mustTryFood: FoodRecommendation[];
}

export enum AppState {
  ONBOARDING,
  LOADING,
  RESULT,
  MY_TRIPS,
  ERROR
}
