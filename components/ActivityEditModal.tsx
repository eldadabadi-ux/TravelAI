import React, { useState } from 'react';
import { Activity } from '../types';
import { Button } from './Button';
import { X, RefreshCw, Trash2, Edit3, MapPin, Clock } from 'lucide-react';
import { modifySingleActivity } from '../services/geminiService';

interface ActivityEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  activity: Activity;
  onSave: (updatedActivity: Activity | null) => void;
}

export const ActivityEditModal: React.FC<ActivityEditModalProps> = ({ 
  isOpen, 
  onClose, 
  activity, 
  onSave 
}) => {
  const [instruction, setInstruction] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSmartUpdate = async () => {
    if (!instruction.trim()) return;
    
    setIsLoading(true);
    try {
      // Get location if possible
      let location: { lat: number, lng: number } | undefined;
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4000 });
        });
        location = { lat: position.coords.latitude, lng: position.coords.longitude };
      } catch (e) {
        // Ignore location error
      }

      const updated = await modifySingleActivity(activity, instruction, location);
      onSave(updated);
      onClose();
    } catch (error) {
      console.error(error);
      alert('אירעה שגיאה בעדכון הפעילות');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = () => {
    if (confirm('האם אתה בטוח שברצונך להסיר פעילות זו מהמסלול?')) {
      onSave(null);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative">
        
        <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Edit3 size={18} className="text-teal-600" />
            עריכת פעילות
          </h3>
          <button onClick={onClose} className="hover:bg-slate-200 p-1 rounded-full transition"><X size={20} /></button>
        </div>

        <div className="p-6">
          {/* Current Activity Preview */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6">
            <div className="flex items-center gap-2 text-teal-700 text-sm font-bold mb-1">
              <Clock size={14} /> {activity.time}
            </div>
            <h4 className="font-bold text-slate-800">{activity.activityName}</h4>
            <p className="text-slate-500 text-sm line-clamp-2">{activity.description}</p>
          </div>

          {isLoading ? (
            <div className="py-8 text-center">
              <RefreshCw className="animate-spin text-teal-600 mx-auto mb-3" size={32} />
              <p className="text-slate-600 font-medium">מעדכן את הפעילות...</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">מה תרצה לשנות?</label>
                <textarea
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none resize-none text-slate-800 min-h-[100px]"
                  placeholder="דוגמה: 'שנה את השעה ל-11:00', 'חפש מסעדה איטלקית במקום', 'קצר את הפעילות לשעה'..."
                  value={instruction}
                  onChange={(e) => setInstruction(e.target.value)}
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button 
                  onClick={handleSmartUpdate} 
                  disabled={!instruction.trim()} 
                  fullWidth
                >
                  <RefreshCw size={18} /> עדכן
                </Button>
                
                <button 
                  onClick={handleDelete}
                  className="px-4 py-3 bg-red-50 text-red-600 rounded-xl font-bold hover:bg-red-100 transition-colors flex items-center justify-center shrink-0"
                  title="מחק פעילות"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};