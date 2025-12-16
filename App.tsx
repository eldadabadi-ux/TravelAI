import React, { useState } from 'react';
import { OnboardingForm } from './components/OnboardingForm';
import { TripView } from './components/TripView';
import { SavedTripsList } from './components/SavedTripsList';
import { generateItinerary } from './services/geminiService';
import { saveTrip } from './services/storageService';
import { UserPreferences, TripItinerary, AppState } from './types';
import { Plane, Loader2, Map } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.ONBOARDING);
  const [tripData, setTripData] = useState<TripItinerary | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleFormSubmit = async (prefs: UserPreferences) => {
    setAppState(AppState.LOADING);
    setErrorMsg('');
    try {
      const itinerary = await generateItinerary(prefs);
      setTripData(itinerary);
      saveTrip(itinerary); // Autosave
      setAppState(AppState.RESULT);
    } catch (error) {
      console.error(error);
      setErrorMsg('אירעה שגיאה ביצירת המסלול. אנא נסה שנית או בדוק את מפתח ה-API.');
      setAppState(AppState.ERROR);
    }
  };

  const handleLoadTrip = (trip: TripItinerary) => {
    setTripData(trip);
    setAppState(AppState.RESULT);
  };

  const resetApp = () => {
    setAppState(AppState.MY_TRIPS);
    setTripData(null);
  };

  const handleNewTripClick = () => {
    setAppState(AppState.ONBOARDING);
    setTripData(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 relative">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 text-teal-600 cursor-pointer" 
            onClick={() => setAppState(AppState.ONBOARDING)}
          >
            <Plane className="transform -rotate-45" size={28} />
            <span className="text-xl font-bold tracking-tight text-slate-800">TravelAI</span>
          </div>
          
          <div className="flex items-center gap-4">
             <button 
               onClick={() => setAppState(AppState.MY_TRIPS)}
               className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors font-medium text-sm ${
                 appState === AppState.MY_TRIPS 
                   ? 'bg-teal-50 text-teal-700' 
                   : 'text-slate-600 hover:bg-slate-100'
               }`}
             >
               <Map size={18} />
               <span className="hidden sm:inline">הטיולים שלי</span>
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="min-h-[calc(100vh-4rem)]">
        
        {appState === AppState.ONBOARDING && (
          <div className="py-12 px-4">
             <OnboardingForm onSubmit={handleFormSubmit} />
             <div className="text-center mt-6">
                <button 
                  onClick={() => setAppState(AppState.MY_TRIPS)}
                  className="text-teal-600 font-medium hover:underline text-sm"
                >
                  או צפה בטיולים השמורים שלך
                </button>
             </div>
          </div>
        )}

        {appState === AppState.MY_TRIPS && (
          <div className="py-12 px-4">
            <SavedTripsList 
              onSelectTrip={handleLoadTrip} 
              onNewTrip={handleNewTripClick}
            />
          </div>
        )}

        {appState === AppState.LOADING && (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
            <div className="relative">
              <div className="absolute inset-0 bg-teal-200 rounded-full blur-xl opacity-50 animate-pulse"></div>
              <Loader2 size={64} className="text-teal-600 animate-spin relative z-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-2">אנחנו בונים לך את החופשה המושלמת...</h2>
            <p className="text-slate-500 max-w-md">
              סוכני ה-AI שלנו סורקים את היעד, בודקים מסעדות, מחשבים זמני נסיעה ומתאימים הכל להעדפות שלך. זה ייקח כמה שניות.
            </p>
          </div>
        )}

        {appState === AppState.RESULT && tripData && (
          <div className="animate-fade-in">
            <TripView trip={tripData} onReset={resetApp} />
          </div>
        )}

        {appState === AppState.ERROR && (
          <div className="flex flex-col items-center justify-center h-[50vh] px-4 text-center">
            <div className="bg-red-50 p-6 rounded-full mb-6">
               <span className="text-4xl">😕</span>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">אופס! משהו השתבש</h3>
            <p className="text-slate-600 mb-6">{errorMsg}</p>
            <button 
              onClick={() => setAppState(AppState.ONBOARDING)}
              className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition"
            >
              נסה שוב
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>© 2024 TravelAI. נבנה באמצעות Google Gemini.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;