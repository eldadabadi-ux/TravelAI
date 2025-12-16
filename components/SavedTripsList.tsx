import React, { useEffect, useState } from 'react';
import { TripItinerary } from '../types';
import { getSavedTrips, deleteTrip } from '../services/storageService';
import { MapPin, Calendar, ArrowLeft, Trash2, Clock } from 'lucide-react';
import { Button } from './Button';

interface SavedTripsListProps {
  onSelectTrip: (trip: TripItinerary) => void;
  onNewTrip: () => void;
}

export const SavedTripsList: React.FC<SavedTripsListProps> = ({ onSelectTrip, onNewTrip }) => {
  const [trips, setTrips] = useState<TripItinerary[]>([]);

  useEffect(() => {
    setTrips(getSavedTrips());
  }, []);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('האם אתה בטוח שברצונך למחוק את הטיול הזה?')) {
      deleteTrip(id);
      setTrips(prev => prev.filter(t => t.id !== id));
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('he-IL');
  };

  return (
    <div className="max-w-4xl mx-auto p-6 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800">הטיולים שלי</h2>
        <Button onClick={onNewTrip} variant="primary">
          + תכנן טיול חדש
        </Button>
      </div>

      {trips.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-slate-100">
          <MapPin size={48} className="mx-auto text-slate-300 mb-4" />
          <h3 className="text-xl font-bold text-slate-700 mb-2">אין לך טיולים שמורים עדיין</h3>
          <p className="text-slate-500 mb-6">זה הזמן לתכנן את החופשה הבאה שלך!</p>
          <Button onClick={onNewTrip} variant="outline">
            בוא נתחיל
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map(trip => (
            <div 
              key={trip.id} 
              onClick={() => onSelectTrip(trip)}
              className="bg-white rounded-xl shadow-sm hover:shadow-md border border-slate-100 overflow-hidden cursor-pointer transition-all group relative"
            >
              <div className="h-32 bg-teal-600 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                <div className="absolute bottom-4 right-4 text-white">
                  <h3 className="font-bold text-lg leading-tight mb-1">{trip.tripTitle}</h3>
                  <div className="flex items-center gap-1 text-xs opacity-90">
                    <Calendar size={12} />
                    <span>נוצר ב-{formatDate(trip.createdAt)}</span>
                  </div>
                </div>
              </div>
              
              <div className="p-4">
                <p className="text-slate-600 text-sm line-clamp-3 mb-4 h-[60px]">
                  {trip.summary}
                </p>
                <div className="flex justify-between items-center border-t border-slate-50 pt-3 mt-auto">
                  <span className="text-teal-600 text-sm font-bold group-hover:underline flex items-center gap-1">
                    צפה במסלול <ArrowLeft size={14} />
                  </span>
                  <button 
                    onClick={(e) => handleDelete(e, trip.id!)}
                    className="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50"
                    title="מחק טיול"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
