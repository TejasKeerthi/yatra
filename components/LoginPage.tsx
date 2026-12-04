import React from 'react';
import { ArrowRight, Plane, Map as MapIcon, Moon, Sun } from 'lucide-react';

interface LoginPageProps {
  onGuestAccess: () => void;
  darkMode: boolean;
  toggleTheme: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onGuestAccess, darkMode, toggleTheme }) => {
  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-300">
      {/* Left Side - Hero Visual */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-slate-900 items-center justify-center">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1524492412937-b28074a5d7da?q=80&w=2071&auto=format&fit=crop" 
            alt="Taj Mahal India"
            className="w-full h-full object-cover opacity-60 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-slate-900/10" />
        </div>

        {/* Content Overlay */}
        <div className="relative z-10 max-w-xl px-12 text-white">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-medium mb-8">
            <MapIcon size={14} className="text-teal-400" />
            <span>India Travel Planner</span>
          </div>
          
          <h1 className="text-6xl font-bold leading-tight mb-6 tracking-tight">
            Journeys worth <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-400">remembering.</span>
          </h1>
          
          <p className="text-lg text-slate-300 leading-relaxed mb-10 max-w-md">
            Create personalized itineraries for India's most breathtaking destinations in seconds. Your smart guide awaits.
          </p>

          <div className="flex gap-4">
            <div className="flex -space-x-3">
              {[1,2,3,4].map(i => (
                <img 
                  key={i} 
                  src={`https://randomuser.me/api/portraits/thumb/women/${i + 20}.jpg`} 
                  className="w-10 h-10 rounded-full border-2 border-slate-900" 
                  alt="User"
                />
              ))}
            </div>
            <div className="flex flex-col justify-center text-sm">
              <span className="font-bold text-white">10k+ Travelers</span>
              <span className="text-slate-400">exploring right now</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-white dark:bg-slate-950 relative">
        <div className="absolute top-8 right-8 flex items-center gap-4">
          <button 
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <div className="flex items-center gap-2 text-brand-700 dark:text-brand-500 font-bold text-xl">
             <Plane className="transform -rotate-45" /> Raah India
          </div>
        </div>

        <div className="max-w-md w-full smooth-fade-in">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Plan a trip with Raah India</h2>
          <p className="mb-8 text-slate-500 dark:text-slate-400">
            Explore destinations, pick your stops, and share or download your itinerary.
          </p>
          <button
            onClick={onGuestAccess}
            className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2"
          >
            Continue as Guest <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};