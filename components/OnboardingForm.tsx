import React, { useState } from 'react';
import { UserPreferences } from '../types';
import { Button } from './Button';
import { InputField } from './InputField';
import { MapPin, Calendar, Plane, Heart, AlertCircle, Utensils, Users, Plus, Minus, Compass, HelpCircle, Bed, ExternalLink, MessageSquarePlus } from 'lucide-react';

interface OnboardingFormProps {
  onSubmit: (prefs: UserPreferences) => void;
}

export const OnboardingForm: React.FC<OnboardingFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState<UserPreferences>({
    destination: '',
    startDate: '',
    endDate: '',
    outboundFlight: { flightNumber: '', departureTime: '' },
    inboundFlight: { flightNumber: '', departureTime: '' },
    travelersAges: [30],
    budget: 'בינוני',
    interests: [],
    customInterest: '',
    dietaryRestrictions: '',
    accessibility: '',
    isFirstTime: true,
    attractionType: 'mix',
    constraints: ''
  });

  // Accommodation State
  const [showAccommodation, setShowAccommodation] = useState(false);
  const [accType, setAccType] = useState('hotel');
  const [accStars, setAccStars] = useState<number[]>([]);

  const interestsOptions = [
    'היסטוריה ותרבות', 'אוכל וקולינריה', 'טבע ונופים', 
    'שופינג', 'חיי לילה', 'מוזיאונים', 'אקסטרים', 'רוגע וספא'
  ];

  const handleInterestToggle = (interest: string) => {
    setFormData(prev => {
      if (prev.interests.includes(interest)) {
        return { ...prev, interests: prev.interests.filter(i => i !== interest) };
      }
      return { ...prev, interests: [...prev.interests, interest] };
    });
  };

  const updateTravelersCount = (increment: boolean) => {
    setFormData(prev => {
      const currentCount = prev.travelersAges.length;
      if (increment) {
        return { ...prev, travelersAges: [...prev.travelersAges, 25] };
      } else {
        if (currentCount <= 1) return prev;
        return { ...prev, travelersAges: prev.travelersAges.slice(0, -1) };
      }
    });
  };

  const updateTravelerAge = (index: number, newAge: string) => {
    const age = parseInt(newAge) || 0;
    setFormData(prev => {
      const newAges = [...prev.travelersAges];
      newAges[index] = age;
      return { ...prev, travelersAges: newAges };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.destination) return alert('אנא הזן יעד');
    if (!formData.startDate || !formData.endDate) return alert('אנא בחר תאריכים');
    onSubmit(formData);
  };

  const openBookingSite = (site: 'booking' | 'airbnb') => {
    if (!formData.destination || !formData.startDate || !formData.endDate) {
      alert('אנא הזן יעד ותאריכים כדי שנחפש עבורך.');
      return;
    }

    const dest = encodeURIComponent(formData.destination);
    const adults = formData.travelersAges.filter(a => a >= 18).length || 2;
    const children = formData.travelersAges.filter(a => a < 18).length;
    
    if (site === 'booking') {
      // Basic Booking.com Search URL
      let url = `https://www.booking.com/searchresults.html?ss=${dest}&checkin=${formData.startDate}&checkout=${formData.endDate}&group_adults=${adults}&group_children=${children}&no_rooms=1`;
      
      // Attempt to map simple filters (Note: Booking URLs are complex, this maps basic types)
      if (accType === 'apartment') {
         // This is a rough approximation as exact facility codes change
         url += `&nflt=ht_id%3D204`; 
      }
      if (accStars.length > 0) {
        // e.g. class=3;class=4
        const classes = accStars.map(s => `class%3D${s}`).join(';');
        url += `&nflt=${classes}`;
      }
      
      window.open(url, '_blank');
    } else {
      // Airbnb
      let url = `https://www.airbnb.com/s/${dest}/homes?checkin=${formData.startDate}&checkout=${formData.endDate}&adults=${adults}&children=${children}`;
      if (accType === 'apartment' || accType === 'house') {
        url += `&room_types%5B%5D=Entire%20home%2Fapt`;
      }
      window.open(url, '_blank');
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 md:p-8 rounded-2xl shadow-xl">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">תכנן את החופשה הבאה</h2>
        <p className="text-slate-500">הזן את פרטי הטיסה והנוסעים, ואנחנו נבנה לך מסלול מותאם אישית הכולל בדיקת מזג אוויר ועיכובי טיסות</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Destination & Dates */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-teal-800 border-b border-teal-100 pb-2">פרטי יעד ותאריכים</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <InputField 
              label="לאן טסים?" 
              placeholder="פריז, טוקיו..." 
              value={formData.destination}
              onChange={(e) => setFormData({...formData, destination: e.target.value})}
              icon={<MapPin size={20} />}
              required
            />
            <InputField 
              label="תאריך המראה" 
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({...formData, startDate: e.target.value})}
              icon={<Calendar size={20} />}
              required
            />
             <InputField 
              label="תאריך חזרה" 
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData({...formData, endDate: e.target.value})}
              icon={<Calendar size={20} />}
              required
            />
          </div>
        </section>

        {/* Accommodation Helper - NEW SECTION */}
        <section className="space-y-4">
           <div 
             className="flex items-center justify-between cursor-pointer border-b border-teal-100 pb-2"
             onClick={() => setShowAccommodation(!showAccommodation)}
           >
             <h3 className="text-lg font-bold text-teal-800 flex items-center gap-2">
               <Bed size={20} />
               חיפוש מקום לינה (עזרה)
             </h3>
             <span className="text-teal-600 text-sm font-medium">{showAccommodation ? 'סגור' : 'פתח'}</span>
           </div>
           
           {showAccommodation && (
             <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 animate-fade-in space-y-4">
               <p className="text-sm text-slate-600 mb-2">ענה על השאלות ואנו נפנה אותך לאתרים המובילים עם הסינונים המתאימים:</p>
               
               <div className="space-y-3">
                 <label className="text-sm font-bold text-slate-700">סוג אירוח מועדף:</label>
                 <div className="flex gap-2">
                   {['hotel', 'apartment', 'resort'].map(type => (
                     <button
                       key={type}
                       type="button"
                       onClick={() => setAccType(type)}
                       className={`px-4 py-2 rounded-lg text-sm transition-colors border ${
                         accType === type 
                         ? 'bg-teal-600 text-white border-teal-600' 
                         : 'bg-white text-slate-700 border-slate-200'
                       }`}
                     >
                       {type === 'hotel' ? 'מלון' : type === 'apartment' ? 'דירה' : 'כפר נופש'}
                     </button>
                   ))}
                 </div>
               </div>

               {accType === 'hotel' && (
                 <div className="space-y-3">
                   <label className="text-sm font-bold text-slate-700">דירוג כוכבים (ניתן לבחור כמה):</label>
                   <div className="flex gap-2">
                     {[3, 4, 5].map(star => (
                       <button
                         key={star}
                         type="button"
                         onClick={() => {
                           setAccStars(prev => prev.includes(star) ? prev.filter(s => s !== star) : [...prev, star]);
                         }}
                         className={`w-10 h-10 rounded-lg text-sm font-bold flex items-center justify-center transition-colors border ${
                           accStars.includes(star) 
                           ? 'bg-amber-400 text-white border-amber-500' 
                           : 'bg-white text-slate-400 border-slate-200'
                         }`}
                       >
                         {star}⭐
                       </button>
                     ))}
                   </div>
                 </div>
               )}

               <div className="pt-4 flex gap-4 border-t border-slate-200 mt-4">
                 <button
                   type="button"
                   onClick={() => openBookingSite('booking')}
                   className="flex-1 bg-blue-900 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-800 transition shadow-sm"
                 >
                   <ExternalLink size={16} />
                   חפש ב-Booking.com
                 </button>
                 <button
                   type="button"
                   onClick={() => openBookingSite('airbnb')}
                   className="flex-1 bg-rose-500 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-rose-600 transition shadow-sm"
                 >
                   <ExternalLink size={16} />
                   חפש ב-Airbnb
                 </button>
               </div>
               <p className="text-xs text-center text-slate-400 mt-2">החיפוש יפתח בחלון חדש עם התאריכים והעדפות שלך</p>
             </div>
           )}
        </section>

        {/* Flights - Now Optional */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-teal-800 border-b border-teal-100 pb-2 flex items-center gap-2">
            <Plane size={20} className="transform -rotate-45" />
            פרטי טיסות (אופציונלי - לבדיקת עיכובים)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <div className="space-y-3">
              <h4 className="font-bold text-slate-700 text-sm">טיסת הלוך</h4>
              <div className="flex gap-3">
                <InputField 
                  label="מספר טיסה" 
                  placeholder="LY001" 
                  value={formData.outboundFlight?.flightNumber}
                  onChange={(e) => setFormData({...formData, outboundFlight: {...formData.outboundFlight!, flightNumber: e.target.value}})}
                  className="flex-1"
                />
                 <InputField 
                  label="שעה" 
                  type="time"
                  value={formData.outboundFlight?.departureTime}
                  onChange={(e) => setFormData({...formData, outboundFlight: {...formData.outboundFlight!, departureTime: e.target.value}})}
                  className="w-24"
                />
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-bold text-slate-700 text-sm">טיסת חזור</h4>
              <div className="flex gap-3">
                <InputField 
                  label="מספר טיסה" 
                  placeholder="LY002" 
                  value={formData.inboundFlight?.flightNumber}
                  onChange={(e) => setFormData({...formData, inboundFlight: {...formData.inboundFlight!, flightNumber: e.target.value}})}
                  className="flex-1"
                />
                <InputField 
                  label="שעה" 
                  type="time"
                  value={formData.inboundFlight?.departureTime}
                  onChange={(e) => setFormData({...formData, inboundFlight: {...formData.inboundFlight!, departureTime: e.target.value}})}
                  className="w-24"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Constraints / Special Requests - NEW */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-teal-800 border-b border-teal-100 pb-2 flex items-center gap-2">
            <MessageSquarePlus size={20} />
            אילוצים ובקשות מיוחדות
          </h3>
          <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
             <label className="text-sm font-bold text-amber-900 mb-2 block">
               האם יש משהו שחייב להיות בטיול?
             </label>
             <textarea 
               className="w-full p-3 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none min-h-[100px] text-sm"
               placeholder="לדוגמה: יש לי כרטיסים להופעה ביום שני ב-20:00, אני חייב להיות במלון עד 14:00 ביום ההגעה, אני אלרגי לבוטנים..."
               value={formData.constraints}
               onChange={(e) => setFormData({...formData, constraints: e.target.value})}
             />
             <p className="text-xs text-amber-700 mt-2">ה-AI ייקח בחשבון את האילוצים האלו בבניית המסלול.</p>
          </div>
        </section>

        {/* Travelers */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-teal-800 border-b border-teal-100 pb-2 flex items-center gap-2">
            <Users size={20} />
            הרכב המטיילים
          </h3>
          
          <div className="flex items-center gap-4 mb-4">
            <span className="text-slate-700 font-medium">מספר מטיילים:</span>
            <div className="flex items-center gap-3 bg-white border border-slate-300 rounded-lg p-1">
              <button 
                type="button"
                onClick={() => updateTravelersCount(false)}
                className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded text-slate-600 transition"
              >
                <Minus size={16} />
              </button>
              <span className="font-bold w-6 text-center">{formData.travelersAges.length}</span>
              <button 
                type="button"
                onClick={() => updateTravelersCount(true)}
                className="w-8 h-8 flex items-center justify-center bg-teal-100 hover:bg-teal-200 text-teal-700 rounded transition"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-6 gap-3 animate-fade-in">
            {formData.travelersAges.map((age, idx) => (
              <div key={idx} className="flex flex-col gap-1">
                <label className="text-xs text-slate-500">גיל מטייל {idx + 1}</label>
                <input 
                  type="number" 
                  min="0" 
                  max="120"
                  value={age}
                  onChange={(e) => updateTravelerAge(idx, e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg text-center font-bold focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Trip Style & Preferences */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-teal-800 border-b border-teal-100 pb-2 flex items-center gap-2">
            <Compass size={20} />
             אופי הטיול
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
               <label className="text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2">
                 <HelpCircle size={16} /> האם זו הפעם הראשונה ביעד?
               </label>
               <div className="flex gap-4">
                 <button
                   type="button"
                   onClick={() => setFormData({...formData, isFirstTime: true})}
                   className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${formData.isFirstTime ? 'bg-teal-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200'}`}
                 >
                   כן, פעם ראשונה
                 </button>
                 <button
                   type="button"
                   onClick={() => setFormData({...formData, isFirstTime: false})}
                   className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${!formData.isFirstTime ? 'bg-teal-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200'}`}
                 >
                   לא, כבר הייתי
                 </button>
               </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
               <label className="text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2">
                 <Compass size={16} /> מה אתם מחפשים?
               </label>
               <div className="flex flex-col gap-2">
                 <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="radio" 
                      name="attractionType" 
                      checked={formData.attractionType === 'classic'} 
                      onChange={() => setFormData({...formData, attractionType: 'classic'})}
                      className="text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-sm text-slate-700">אטרקציות תיירותיות קלאסיות (Must See)</span>
                 </label>
                 <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="radio" 
                      name="attractionType" 
                      checked={formData.attractionType === 'hidden'} 
                      onChange={() => setFormData({...formData, attractionType: 'hidden'})}
                      className="text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-sm text-slate-700">מקומות מיוחדים ונסתרים (Hidden Gems)</span>
                 </label>
                 <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="radio" 
                      name="attractionType" 
                      checked={formData.attractionType === 'mix'} 
                      onChange={() => setFormData({...formData, attractionType: 'mix'})}
                      className="text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-sm text-slate-700">שילוב של שניהם</span>
                 </label>
               </div>
            </div>
          </div>
        </section>

        {/* General Preferences */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-teal-800 border-b border-teal-100 pb-2">העדפות נוספות</h3>
          
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-700">תקציב</label>
            <select 
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none bg-white"
              value={formData.budget}
              onChange={(e) => setFormData({...formData, budget: e.target.value})}
            >
              <option value="חסכוני">חסכוני (תרמילאי)</option>
              <option value="בינוני">בינוני (רגיל)</option>
              <option value="גבוה">גבוה (מפנק)</option>
              <option value="יוקרה">יוקרה (VIP)</option>
            </select>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <Heart size={16} /> תחומי עניין
            </label>
            <div className="flex flex-wrap gap-2">
              {interestsOptions.map(interest => (
                <button
                  type="button"
                  key={interest}
                  onClick={() => handleInterestToggle(interest)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    formData.interests.includes(interest)
                      ? 'bg-teal-100 text-teal-800 border-teal-200 border'
                      : 'bg-slate-100 text-slate-600 border border-transparent hover:bg-slate-200'
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
            
            <InputField 
              label=""
              placeholder="תחום עניין נוסף (כתיבה חופשית)..."
              value={formData.customInterest}
              onChange={(e) => setFormData({...formData, customInterest: e.target.value})}
              className="mt-2"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <InputField 
              label="מגבלות תזונה" 
              placeholder="כשר, טבעוני..." 
              value={formData.dietaryRestrictions}
              onChange={(e) => setFormData({...formData, dietaryRestrictions: e.target.value})}
              icon={<Utensils size={20} />}
            />
            <InputField 
              label="נגישות" 
              placeholder="כיסא גלגלים..." 
              value={formData.accessibility}
              onChange={(e) => setFormData({...formData, accessibility: e.target.value})}
              icon={<AlertCircle size={20} />}
            />
          </div>
        </section>

        <div className="pt-6">
          <Button type="submit" fullWidth className="text-lg h-14">
            בנה לי מסלול חכם
          </Button>
        </div>
      </form>
    </div>
  );
};