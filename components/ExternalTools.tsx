import React from 'react';
import { ExternalLink, Train, Car, Home, ShoppingBag, Map } from 'lucide-react';

interface ExternalToolsProps {
  destination: string;
}

export const ExternalTools: React.FC<ExternalToolsProps> = ({ destination }) => {
  const encodedDest = encodeURIComponent(destination);

  const tools = [
    {
      name: 'Google Maps',
      icon: <Map size={18} />,
      url: `https://www.google.com/maps/search/${encodedDest}`,
      color: 'bg-blue-100 text-blue-700 hover:bg-blue-200'
    },
    {
      name: 'Booking.com',
      icon: <Home size={18} />,
      url: `https://www.booking.com/searchresults.html?ss=${encodedDest}`,
      color: 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
    },
    {
      name: 'TripAdvisor',
      icon: <ExternalLink size={18} />,
      url: `https://www.tripadvisor.com/Search?q=${encodedDest}`,
      color: 'bg-green-100 text-green-700 hover:bg-green-200'
    },
    {
      name: 'Airbnb',
      icon: <Home size={18} />,
      url: `https://www.airbnb.com/s/${encodedDest}/homes`,
      color: 'bg-rose-100 text-rose-700 hover:bg-rose-200'
    },
    {
      name: 'Uber / Taxi',
      icon: <Car size={18} />,
      url: `https://m.uber.com/ul/?action=setPickup&client_id=uber&pickup=my_location&dropoff[formatted_address]=${encodedDest}`,
      color: 'bg-slate-800 text-white hover:bg-slate-900'
    },
    {
      name: 'תחבורה ציבורית',
      icon: <Train size={18} />,
      url: `https://moovitapp.com/index/en/public_transit-resources-${encodedDest}`, // Fallback search
      color: 'bg-orange-100 text-orange-700 hover:bg-orange-200'
    }
  ];

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 my-6">
      <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-3">אפליקציות וקישורים שימושיים</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {tools.map((tool) => (
          <a
            key={tool.name}
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-center gap-2 px-3 py-3 rounded-lg text-sm font-bold transition-colors ${tool.color}`}
          >
            {tool.icon}
            {tool.name}
          </a>
        ))}
      </div>
    </div>
  );
};