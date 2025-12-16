import { TripItinerary } from '../types';

const STORAGE_KEY = 'travelai_trips';

export const getSavedTrips = (): TripItinerary[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to load trips', e);
    return [];
  }
};

export const saveTrip = (trip: TripItinerary) => {
  try {
    const trips = getSavedTrips();
    const existingIndex = trips.findIndex(t => t.id === trip.id);
    
    if (existingIndex >= 0) {
      trips[existingIndex] = trip;
    } else {
      trips.unshift(trip);
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  } catch (e) {
    console.error('Failed to save trip', e);
  }
};

export const deleteTrip = (id: string) => {
  try {
    const trips = getSavedTrips().filter(t => t.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  } catch (e) {
    console.error('Failed to delete trip', e);
  }
};
