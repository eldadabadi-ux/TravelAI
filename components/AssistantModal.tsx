import React, { useState } from 'react';
import { Button } from './Button';
import { MessageSquare, RefreshCw, X, MapPin, History, ArrowUpRight } from 'lucide-react';
import { TripItinerary } from '../types';
import { updateItinerary } from '../services/geminiService';

interface AssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTrip: TripItinerary;
  onUpdateTrip: (newTrip: TripItinerary) => void;
  history: string[];
  onAddToHistory: (request: string) => void;
}

export const AssistantModal: React.FC<AssistantModalProps> = ({ 
  isOpen, 
  onClose, 
  currentTrip, 
  onUpdateTrip,
  history,
  onAddToHistory
}) => {
  const [request, setRequest] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<string>('');

  if (!isOpen) return null;

  const handleUpdate = async (customRequest?: string) => {
    const finalRequest = customRequest || request;
    if (!finalRequest) return;

    setIsLoading(true);
    setStatus('מאתר את המיקום שלך...');

    try {
      // Get location
      let location: { lat: number, lng: number } | undefined;
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setStatus('מיקום אותר. מעדכן מסלול...');
      } catch (e) {
        console.warn("Location access denied or failed", e);
        setStatus('לא ניתן לאתר מיקום. מעדכן מסלול באופן כללי...');
      }

      // Call AI Service
      const updatedTrip = await updateItinerary(currentTrip, finalRequest, location);
      
      onUpdateTrip(updatedTrip);
      onAddToHistory(finalRequest);
      
      onClose();
      setRequest('');
    } catch (error) {
      console.error(error);
      setStatus('אירעה שגיאה בעדכון המסלול. נסה שוב.');
    } finally {
      setIsLoading(false);
    }
  };

  const quickOptions = [
    { label: '😓 אני עייף, רוצה לחזור למלון', text: 'אני עייף מאוד. אנא שנה את המשך היום הנוכחי למנוחה במלון או מקום רגוע קרוב, ובטל פעילויות אינטנסיביות להיום.' },
    { label: '🍔 אני רעב, חפש מסעדה קרובה', text: 'אני רעב עכשיו. מצא לי מסעדה מומלצת באזור שלי ושבץ אותה בלו"ז עכשיו.' },
    { label: '☔ יורד גשם, שנה לפעילות מקורה', text: 'מזג האוויר גשום. אנא החלף פעילויות חוץ קרובות בפעילויות במקום סגור (מוזיאון, קניון וכו\').' },
    { label: '☕ בא לי קפה ומאפה', text: 'בא לי לעצור לקפה. מצא בית קפה טוב באזור.' }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-teal-600 p-4 flex justify-between items-center text-white shrink-0">
          <div className="flex items-center gap-2">
            <MessageSquare size={20} />
            <h3 className="font-bold text-lg">העוזר החכם</h3>
          </div>
          <button onClick={onClose} className="hover:bg-teal-700 p-1 rounded-full transition"><X size={20} /></button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {isLoading ? (
            <div className="text-center py-8">
              <RefreshCw className="animate-spin text-teal-600 mx-auto mb-4" size={32} />
              <p className="text-slate-600 font-medium">{status}</p>
            </div>
          ) : (
            <>
              <p className="text-slate-600 mb-4 text-sm">
                אני כאן כדי לעזור! אני יודע איפה אתה נמצא ויכול לשנות את התוכניות בשבילך. מה תרצה לעשות?
              </p>

              <div className="grid grid-cols-1 gap-2 mb-6">
                {quickOptions.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleUpdate(opt.text)}
                    className="text-right px-4 py-3 bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-700 rounded-lg transition border border-slate-100 hover:border-teal-200 text-sm font-medium"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {history.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <History size={12} /> בקשות אחרונות
                  </h4>
                  <div className="flex flex-col gap-1.5">
                    {history.slice(0, 3).map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => setRequest(item)}
                        className="flex items-center justify-between group text-right text-xs p-2 bg-slate-50 hover:bg-teal-50 rounded text-slate-600 transition-colors"
                      >
                         <span className="truncate flex-1 ml-2">{item}</span>
                         <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 text-teal-500" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="relative mt-auto">
                <textarea
                  className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none resize-none text-slate-800"
                  rows={3}
                  placeholder="כתוב בקשה חופשית... (לדוגמה: 'בא לי לשנות את התוכנית למחר ליום שופינג')"
                  value={request}
                  onChange={(e) => setRequest(e.target.value)}
                />
                <div className="absolute left-3 bottom-3">
                   <MapPin size={16} className="text-slate-400" />
                </div>
              </div>

              <div className="mt-4">
                <Button 
                  onClick={() => handleUpdate()} 
                  disabled={!request.trim()} 
                  fullWidth
                >
                  עדכן את הטיול
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};