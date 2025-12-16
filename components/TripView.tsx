import React, { useState, useEffect } from 'react';
import { TripItinerary, DayPlan, Activity } from '../types';
import { MapPin, Clock, Info, ExternalLink, ShieldAlert, CheckSquare, Coffee, Download, Sparkles, Pencil, Share2, ChevronDown, ChevronUp, Map, Navigation, Utensils, Plane, Cloud, Sun, CloudRain, CloudLightning, Snowflake, Moon, Thermometer, ArrowDown, Search, PhoneCall, Globe, X, ShoppingCart, Cross, WashingMachine, Car, ShoppingBag } from 'lucide-react';
import { Button } from './Button';
import { AssistantModal } from './AssistantModal';
import { ExternalTools } from './ExternalTools';
import { ActivityEditModal } from './ActivityEditModal';
import { generateDestinationImage } from '../services/geminiService';
import { saveTrip } from '../services/storageService';

interface TripViewProps {
  trip: TripItinerary;
  onReset: () => void;
}

const WeatherIcon: React.FC<{ icon: string }> = ({ icon }) => {
  switch (icon) {
    case 'rain': return <CloudRain className="text-blue-500" />;
    case 'sun': return <Sun className="text-yellow-500" />;
    case 'cloud': return <Cloud className="text-slate-500" />;
    case 'storm': return <CloudLightning className="text-purple-500" />;
    case 'snow': return <Snowflake className="text-sky-300" />;
    default: return <Sun className="text-yellow-500" />;
  }
};

const ActivityCard: React.FC<{ activity: Activity, onEdit: () => void, isLast: boolean }> = ({ activity, onEdit, isLast }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activity.locationName)}`;

  return (
    <div className="relative group">
      
      {/* Travel Info Connector */}
      {activity.travelFromPrevious && (
        <div className="ml-8 md:ml-0 md:pl-8 border-l-2 border-dashed border-slate-300 pl-4 py-4 -mt-2 -mb-2 relative z-0 flex items-center">
           <div className="bg-slate-100 text-slate-600 text-xs px-3 py-1 rounded-full border border-slate-200 flex items-center gap-2 shadow-sm">
             <Navigation size={12} className="text-indigo-500" />
             <span className="font-bold">{activity.travelFromPrevious.method}</span>
             <span className="text-slate-400">|</span>
             <span>{activity.travelFromPrevious.duration}</span>
             {activity.travelFromPrevious.description && <span className="text-slate-500 hidden sm:inline">({activity.travelFromPrevious.description})</span>}
           </div>
        </div>
      )}

      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden z-10">
        <div className="absolute top-0 left-0 w-1 h-full bg-teal-500"></div>
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start">
          <div className="flex-1 w-full">
            <div className="flex items-center gap-2 text-teal-700 font-bold mb-1">
              <Clock size={16} />
              <span>{activity.time}</span>
            </div>
            <h4 className="text-lg font-bold text-slate-800 mb-1">{activity.activityName}</h4>
            <p className="text-slate-600 text-sm mb-2 leading-relaxed">{activity.description}</p>
            
            {/* Tips Section (If Exists) */}
            {activity.tips && (
              <div className="bg-yellow-50 text-yellow-800 text-xs p-2 rounded border border-yellow-100 mb-2 flex gap-2 items-start">
                <Sparkles size={14} className="shrink-0 mt-0.5" />
                <span><span className="font-bold">טיפ של מקומיים:</span> {activity.tips}</span>
              </div>
            )}

            {/* Expanded Content */}
            <div 
              className={`overflow-hidden transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-96 opacity-100 mt-3' : 'max-h-0 opacity-0'}`}
            >
              <div className="bg-teal-50 p-3 rounded-lg text-sm text-slate-700 leading-relaxed border border-teal-100">
                <span className="font-bold block mb-1 text-teal-800">💡 מידע נוסף:</span>
                {activity.extendedDescription || "אין מידע נוסף זמין."}
              </div>
            </div>

            <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
               <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 inline-block px-2 py-1 rounded">
                 <span>💰 {activity.costEstimate}</span>
               </div>

               {/* Contact Actions */}
               <div className="flex gap-2">
                 {activity.phoneNumber && (
                   <a href={`tel:${activity.phoneNumber}`} className="flex items-center gap-1 text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded hover:bg-slate-200">
                     <PhoneCall size={12} /> חיוג
                   </a>
                 )}
                 {activity.website && (
                   <a href={activity.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded hover:bg-slate-200">
                     <Globe size={12} /> אתר
                   </a>
                 )}
               </div>
               
               <button 
                 onClick={() => setIsExpanded(!isExpanded)}
                 className="flex items-center gap-1 text-teal-600 text-sm font-medium hover:underline md:hidden ml-auto"
               >
                 {isExpanded ? 'פחות פרטים' : 'עוד פרטים'}
                 {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
               </button>
            </div>
          </div>
          
          <div className="md:self-center shrink-0 flex flex-col gap-2 w-full md:w-auto">
            <div className="flex gap-2">
               <button 
                onClick={onEdit}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-teal-50 hover:text-teal-700 transition-colors text-sm font-medium border border-slate-200"
                title="ערוך פעילות"
              >
                <Pencil size={16} />
              </button>
              <a 
                href={mapUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
              >
                <MapPin size={16} />
                <span className="md:hidden">נווט</span>
                <ExternalLink size={14} />
              </a>
            </div>
            
            <button 
               onClick={() => setIsExpanded(!isExpanded)}
               className="hidden md:flex items-center justify-center gap-1 text-teal-600 text-xs font-medium hover:bg-teal-50 py-1 rounded transition-colors"
             >
               {isExpanded ? 'סגור פרטים' : 'מידע נוסף'}
               {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
             </button>
          </div>
        </div>
      </div>
      
      {/* Connector line to next activity (if not last) */}
      {!isLast && (
         <div className="ml-8 md:ml-0 md:pl-8 h-6 border-l-2 border-slate-200"></div>
      )}
    </div>
  );
};

const DayRouteButton: React.FC<{ activities: Activity[] }> = ({ activities }) => {
  if (!activities || activities.length < 2) return null;

  const getMapUrl = () => {
    const origin = encodeURIComponent(activities[0].locationName);
    const destination = encodeURIComponent(activities[activities.length - 1].locationName);
    const waypoints = activities.slice(1, -1).map(a => encodeURIComponent(a.locationName)).join('|');
    
    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&waypoints=${waypoints}&travelmode=walking`;
  };

  return (
    <a 
      href={getMapUrl()}
      target="_blank" 
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-sm font-bold hover:bg-indigo-100 transition-colors border border-indigo-200 shadow-sm"
    >
      <Map size={16} />
      הצג מסלול יומי על המפה
    </a>
  );
};

const QuickSearchModal: React.FC<{ isOpen: boolean, onClose: () => void, destination: string }> = ({ isOpen, onClose, destination }) => {
  if (!isOpen) return null;

  const amenities = [
    { name: 'סופרמרקט', icon: <ShoppingCart size={20} />, query: 'Supermarket' },
    { name: 'בית מרקחת', icon: <Cross size={20} />, query: 'Pharmacy' },
    { name: 'מכבסה', icon: <WashingMachine size={20} />, query: 'Laundromat' },
    { name: 'חניה', icon: <Car size={20} />, query: 'Parking' },
    { name: 'כספומט', icon: <span className="text-xl font-bold leading-none">$</span>, query: 'ATM' },
    { name: 'קניון', icon: <ShoppingBag size={20} />, query: 'Shopping Mall' },
  ];

  const handleSearch = (query: string) => {
    // Open Google Maps Search near destination
    const url = `https://www.google.com/maps/search/${query}+near+${encodeURIComponent(destination)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="bg-slate-50 p-4 flex justify-between items-center border-b border-slate-100">
           <h3 className="font-bold text-slate-800 flex items-center gap-2">
             <Search size={18} className="text-teal-600" /> חיפוש מהיר בסביבה
           </h3>
           <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full transition"><X size={20} /></button>
        </div>
        <div className="p-6 grid grid-cols-2 gap-3">
           {amenities.map(item => (
             <button 
               key={item.name}
               onClick={() => handleSearch(item.query)}
               className="flex flex-col items-center justify-center gap-2 p-4 bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-700 rounded-xl border border-slate-100 hover:border-teal-200 transition-all"
             >
               <div className="bg-white p-2 rounded-full shadow-sm">{item.icon}</div>
               <span className="text-sm font-bold">{item.name}</span>
             </button>
           ))}
        </div>
        <div className="p-4 bg-slate-50 text-center text-xs text-slate-400">
          התוצאות יפתחו במפות גוגל
        </div>
      </div>
    </div>
  );
};

export const TripView: React.FC<TripViewProps> = ({ trip: initialTrip, onReset }) => {
  const [trip, setTrip] = useState<TripItinerary>(initialTrip);
  const [activeTab, setActiveTab] = useState<'itinerary' | 'info' | 'flights'>('itinerary');
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [requestHistory, setRequestHistory] = useState<string[]>([]);
  const [heroImage, setHeroImage] = useState<string | null>(null);
  
  const [editingActivity, setEditingActivity] = useState<{dayIndex: number, activityIndex: number, activity: Activity} | null>(null);

  useEffect(() => {
    let mounted = true;
    const loadHeroImage = async () => {
      try {
        const image = await generateDestinationImage(initialTrip.tripTitle);
        if (mounted && image) {
          setHeroImage(image);
        }
      } catch (e) {
        console.error("Failed to load hero image", e);
      }
    };
    loadHeroImage();
    return () => { mounted = false; };
  }, [initialTrip.tripTitle]);

  const downloadTrip = () => {
    const element = document.createElement("a");
    const file = new Blob([JSON.stringify(trip, null, 2)], {type: 'application/json'});
    element.href = URL.createObjectURL(file);
    element.download = `trip-to-${trip.tripTitle}.json`;
    document.body.appendChild(element);
    element.click();
  };

  const handleShare = async () => {
    const generateShareableText = (t: TripItinerary) => {
      let text = `✈️ *${t.tripTitle}*\n${t.summary}\n\n`;
      t.days.forEach(day => {
        text += `📅 *יום ${day.dayNumber} (${day.date}): ${day.theme}*\n`;
        day.activities.forEach(act => {
          text += `• ${act.time} - ${act.activityName}\n`;
        });
        text += '\n';
      });
      text += `נבנה ע"י TravelAI 🤖`;
      return text;
    };

    const text = generateShareableText(trip);

    if (navigator.share) {
      try {
        await navigator.share({
          title: trip.tripTitle,
          text: text,
        });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error('Error sharing:', err);
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(text);
        alert('המסלול הועתק ללוח בהצלחה! 📋');
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    }
  };

  const handleTripUpdate = (newTrip: TripItinerary) => {
    setTrip(newTrip);
    saveTrip(newTrip); 
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToHistory = (req: string) => {
    setRequestHistory(prev => {
      if (prev.length > 0 && prev[0] === req) return prev;
      return [req, ...prev];
    });
  };

  const handleActivitySave = (updatedActivity: Activity | null) => {
    if (!editingActivity) return;
    
    const newTrip = { ...trip };
    const { dayIndex, activityIndex } = editingActivity;

    if (updatedActivity === null) {
      newTrip.days[dayIndex].activities.splice(activityIndex, 1);
    } else {
      newTrip.days[dayIndex].activities[activityIndex] = updatedActivity;
    }

    setTrip(newTrip);
    saveTrip(newTrip);
  };

  return (
    <div className="max-w-4xl mx-auto pb-12 relative">
      
      <AssistantModal 
        isOpen={isAssistantOpen} 
        onClose={() => setIsAssistantOpen(false)}
        currentTrip={trip}
        onUpdateTrip={handleTripUpdate}
        history={requestHistory}
        onAddToHistory={handleAddToHistory}
      />

      <QuickSearchModal 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
        destination={trip.tripTitle.replace('טיול ל', '').replace('טיול ב', '').trim()} 
      />

      {editingActivity && (
        <ActivityEditModal 
          isOpen={true}
          onClose={() => setEditingActivity(null)}
          activity={editingActivity.activity}
          onSave={handleActivitySave}
        />
      )}

      {/* Floating Action Button for Quick Search */}
      <button 
        onClick={() => setIsSearchOpen(true)}
        className="fixed bottom-6 left-6 z-40 bg-white text-teal-700 p-4 rounded-full shadow-2xl border border-teal-100 hover:scale-110 transition-transform flex items-center justify-center"
        title="חיפוש מהיר בסביבה"
      >
        <Search size={24} />
      </button>

      <div className="relative text-white p-8 rounded-b-3xl shadow-lg mb-8 overflow-hidden min-h-[300px] flex flex-col justify-end">
        {heroImage ? (
           <div className="absolute inset-0 z-0 animate-fade-in">
             <img src={heroImage} alt="Destination" className="w-full h-full object-cover" />
             <div className="absolute inset-0 bg-gradient-to-t from-teal-900/90 via-teal-900/40 to-transparent"></div>
           </div>
        ) : (
           <div className="absolute inset-0 z-0 bg-teal-700">
              <div className="absolute top-0 right-0 w-64 h-64 bg-teal-600 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-teal-500 rounded-full translate-y-1/2 -translate-x-1/3 opacity-50"></div>
           </div>
        )}

        <div className="relative z-10">
          <div className="flex justify-between items-start">
             <div>
                <h1 className="text-3xl md:text-5xl font-bold mb-4 drop-shadow-md">{trip.tripTitle}</h1>
                <p className="text-teal-50 text-lg leading-relaxed max-w-2xl drop-shadow-sm">{trip.summary}</p>
             </div>
             <button 
               onClick={() => setIsAssistantOpen(true)}
               className="bg-white text-teal-700 px-4 py-2 rounded-full font-bold shadow-lg hover:bg-teal-50 transition flex items-center gap-2 animate-bounce"
             >
               <Sparkles size={18} />
               שינוי תוכניות?
             </button>
          </div>
          
          <div className="flex gap-4 mt-6 overflow-x-auto pb-2">
            <button 
              onClick={() => setActiveTab('itinerary')}
              className={`px-6 py-2 rounded-full font-medium transition-colors whitespace-nowrap backdrop-blur-md ${
                activeTab === 'itinerary' ? 'bg-white text-teal-800' : 'bg-black/30 text-white hover:bg-black/40 border border-white/30'
              }`}
            >
              מסלול הטיול
            </button>
            <button 
              onClick={() => setActiveTab('flights')}
              className={`px-6 py-2 rounded-full font-medium transition-colors whitespace-nowrap backdrop-blur-md ${
                activeTab === 'flights' ? 'bg-white text-teal-800' : 'bg-black/30 text-white hover:bg-black/40 border border-white/30'
              }`}
            >
              לוח טיסות
            </button>
            <button 
              onClick={() => setActiveTab('info')}
              className={`px-6 py-2 rounded-full font-medium transition-colors whitespace-nowrap backdrop-blur-md ${
                activeTab === 'info' ? 'bg-white text-teal-800' : 'bg-black/30 text-white hover:bg-black/40 border border-white/30'
              }`}
            >
              מידע שימושי
            </button>
          </div>
        </div>
      </div>

      <div className="px-4">
        
        {/* External Apps Integration */}
        <ExternalTools destination={trip.tripTitle.replace('טיול ל', '').replace('טיול ב', '').trim()} />

        {activeTab === 'itinerary' && (
          <div className="space-y-12">
            {trip.days.map((day, dIdx) => (
              <div key={day.dayNumber} className="relative">
                 {/* Timeline Line (Background) */}
                <div className="absolute top-8 right-4 md:right-8 w-1 h-[calc(100%-2rem)] bg-slate-200 -z-10 hidden md:block opacity-50"></div>
                
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-teal-600 text-white w-12 h-12 md:w-16 md:h-16 rounded-2xl flex flex-col items-center justify-center shrink-0 shadow-lg z-10">
                      <span className="text-xs md:text-sm font-light">יום</span>
                      <span className="text-xl md:text-2xl font-bold leading-none">{day.dayNumber}</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        {day.theme}
                        <span className="text-sm font-normal text-slate-500">| {day.date}</span>
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 mt-1">
                        {day.weather && (
                          <div className="flex items-center gap-3 text-sm bg-gradient-to-br from-blue-50 to-blue-100 text-blue-900 px-3 py-1 rounded-lg border border-blue-200 shadow-sm">
                            <div className="flex items-center gap-1.5 font-bold border-l border-blue-200 pl-2 ml-1">
                              <WeatherIcon icon={day.weather.icon} />
                              <span className="capitalize">{day.weather.condition}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                               <span className="flex items-center gap-1 text-orange-600" title="טמפ' יום (מקסימום)">
                                 <Sun size={12} /> {day.weather.maxTemp || day.weather.temperature}
                               </span>
                               <span className="text-blue-300">/</span>
                               <span className="flex items-center gap-1 text-blue-600" title="טמפ' לילה (מינימום)">
                                 <Moon size={12} /> {day.weather.minTemp || '--'}
                               </span>
                            </div>
                          </div>
                        )}
                        {day.transportationTip && (
                          <div className="text-sm text-slate-500 flex items-center gap-1 bg-white px-2 py-1 rounded-md border border-slate-100">
                            <Navigation size={14} className="text-indigo-500" />
                            <span className="font-medium text-indigo-700">תחבורה:</span> {day.transportationTip}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="mr-auto">
                    <DayRouteButton activities={day.activities} />
                  </div>
                </div>

                <div className="space-y-0 md:mr-20">
                  {day.activities.map((activity, aIdx) => (
                    <ActivityCard 
                      key={aIdx} 
                      activity={activity} 
                      onEdit={() => setEditingActivity({ dayIndex: dIdx, activityIndex: aIdx, activity })}
                      isLast={aIdx === day.activities.length - 1}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'flights' && (
           <div className="space-y-6">
             {trip.flights && trip.flights.length > 0 ? (
               trip.flights.map((flight, idx) => (
                 <div key={idx} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center">
                       <h3 className="font-bold text-slate-800 flex items-center gap-2">
                         <Plane size={20} className={flight.direction === 'outbound' ? 'text-teal-600' : 'text-orange-500 transform rotate-180'} />
                         {flight.direction === 'outbound' ? 'טיסת הלוך' : 'טיסת חזור'} - {flight.flightNumber}
                       </h3>
                       <span className="bg-slate-200 text-slate-700 px-3 py-1 rounded-full text-sm font-bold">{flight.airline}</span>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Clock size={16} className="text-slate-400" />
                          <span className="font-bold text-2xl">{flight.departureTime}</span>
                        </div>
                        <div className="text-slate-600">
                          <p className="font-medium">{flight.airport}</p>
                          <p>טרמינל: <strong>{flight.terminal}</strong></p>
                          <p>דלפק צ'ק-אין: <strong>{flight.checkInCounter}</strong></p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col justify-between">
                         <div>
                            <p className="text-sm text-slate-500 mb-1">שער משוער:</p>
                            <p className="text-3xl font-mono font-bold text-indigo-600">{flight.gate || 'TBD'}</p>
                         </div>
                         <a 
                           href={`https://www.google.com/search?q=flight+status+${flight.flightNumber}`}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="mt-4 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg text-center font-bold hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2"
                         >
                           <ExternalLink size={16} /> בדוק סטטוס בזמן אמת
                         </a>
                      </div>
                    </div>
                 </div>
               ))
             ) : (
                <div className="text-center py-10 bg-white rounded-xl">
                  <Plane size={40} className="mx-auto text-slate-300 mb-2" />
                  <p className="text-slate-500">לא הוזנו פרטי טיסה.</p>
                </div>
             )}
           </div>
        )}

        {activeTab === 'info' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 md:col-span-2">
              <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Coffee className="text-amber-600" />
                15 מאכלים שחייבים לנסות
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {trip.mustTryFood.map((food: any, idx) => (
                   <div key={idx} className="bg-amber-50 rounded-xl p-4 border border-amber-100 hover:shadow-md transition-shadow flex flex-col h-full">
                     <div className="flex items-start gap-3 mb-2">
                       <div className="bg-white p-2 rounded-full shadow-sm text-amber-500 shrink-0">
                         <Utensils size={18} />
                       </div>
                       <div>
                         <h4 className="font-bold text-base text-amber-900 leading-tight">{food.dishName}</h4>
                       </div>
                     </div>
                     <p className="text-amber-800/80 text-sm mb-3 flex-1">{food.description}</p>
                     
                     <div className="border-t border-amber-200/50 pt-2 mt-auto">
                        <div className="text-xs text-amber-900 font-bold mb-1">⭐ מומלץ: {food.recommendedPlace}</div>
                        <div className="flex gap-2 mt-2">
                           {food.phoneNumber && (
                             <a href={`tel:${food.phoneNumber}`} className="p-1.5 bg-white rounded text-amber-700 hover:bg-amber-100" title="התקשר">
                               <PhoneCall size={14} />
                             </a>
                           )}
                           {food.website && (
                             <a href={food.website} target="_blank" rel="noopener noreferrer" className="p-1.5 bg-white rounded text-amber-700 hover:bg-amber-100" title="אתר">
                               <Globe size={14} />
                             </a>
                           )}
                        </div>
                     </div>
                   </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <ShieldAlert className="text-red-500" />
                מספרי חירום ומידע
              </h3>
              <ul className="space-y-3">
                <li className="flex justify-between border-b border-slate-50 pb-2">
                  <span className="text-slate-600">משטרה</span>
                  <span className="font-bold font-mono">{trip.emergencyInfo.police}</span>
                </li>
                <li className="flex justify-between border-b border-slate-50 pb-2">
                  <span className="text-slate-600">אמבולנס</span>
                  <span className="font-bold font-mono">{trip.emergencyInfo.ambulance}</span>
                </li>
                <li className="flex flex-col gap-1 border-b border-slate-50 pb-2">
                  <span className="text-slate-600">שגרירות / סיוע</span>
                  <span className="font-medium text-slate-800">{trip.emergencyInfo.embassy}</span>
                </li>
                <li className="bg-orange-50 p-3 rounded-lg mt-2">
                  <span className="text-orange-800 text-sm font-medium">⚠️ {trip.emergencyInfo.generalTip}</span>
                </li>
              </ul>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <CheckSquare className="text-teal-500" />
                רשימת ציוד מומלצת
              </h3>
              <ul className="space-y-2">
                {trip.packingList.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-slate-700">
                    <div className="w-2 h-2 rounded-full bg-teal-400"></div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-4 mt-12 mb-8">
        <Button onClick={handleShare} variant="outline">
          <Share2 size={18} /> שתף טיול
        </Button>
        <Button onClick={downloadTrip} variant="outline">
          <Download size={18} /> הורד JSON
        </Button>
        <Button onClick={onReset} variant="secondary">
          חזור לרשימת הטיולים
        </Button>
      </div>
    </div>
  );
};