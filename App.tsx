import React, { useState } from 'react';
import { Slideshow } from './components/Slideshow';
import { Simulation } from './components/Simulation';
import { Quiz } from './components/Quiz';
import { AppMode } from './types';

export default function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.HOME);

  const renderContent = () => {
    switch (mode) {
      case AppMode.SLIDESHOW:
        return <Slideshow onExit={() => setMode(AppMode.HOME)} />;
      case AppMode.SIMULATION:
        return <Simulation onExit={() => setMode(AppMode.HOME)} />;
      case AppMode.QUIZ:
        return <Quiz onExit={() => setMode(AppMode.HOME)} />;
      default:
        return (
          <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
              <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-emerald-950/40 rounded-full blur-[120px]" />
              <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-teal-950/40 rounded-full blur-[120px]" />
            </div>

            <div className="z-10 text-center max-w-5xl mx-auto space-y-16">
              <div className="space-y-6">
                <div className="text-9xl animate-pulse drop-shadow-[0_0_35px_rgba(16,185,129,0.3)]">🐊</div>
                <h1 className="text-6xl md:text-8xl font-bold font-serif tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-emerald-400 via-teal-200 to-slate-400">
                  The Crocodile Dilemma
                </h1>
                <p className="text-2xl text-slate-400 max-w-3xl mx-auto font-light leading-relaxed">
                  An interactive investigation into self-referential logic and paradoxes.
                  <span className="block text-emerald-500 font-medium mt-4 text-base tracking-widest uppercase">Zoom Presentation Utility</span>
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full px-8">
                <MenuButton 
                  title="Presentation" 
                  icon="📊" 
                  desc="A deep dive into the math and history of the paradox."
                  onClick={() => setMode(AppMode.SLIDESHOW)}
                  color="bg-slate-900 hover:bg-slate-800 border-slate-800"
                />
                <MenuButton 
                  title="Logic Engine" 
                  icon="⚡" 
                  desc="Run the paradox simulation. Trace the truth values."
                  onClick={() => setMode(AppMode.SIMULATION)}
                  color="bg-emerald-950/30 hover:bg-emerald-900/40 border-emerald-900/50"
                />
                <MenuButton 
                  title="Group Quiz" 
                  icon="🧩" 
                  desc="Hard questions about the Crocodile Dilemma."
                  onClick={() => setMode(AppMode.QUIZ)}
                  color="bg-amber-950/30 hover:bg-amber-900/40 border-amber-900/50"
                />
              </div>
            </div>
            
            <footer className="absolute bottom-8 text-slate-600 text-sm font-mono tracking-widest uppercase">
              Designed & Developed by Xiaoyu Tang
            </footer>
          </div>
        );
    }
  };

  return renderContent();
}

const MenuButton = ({ title, icon, desc, onClick, color }: any) => (
  <button 
    onClick={onClick}
    className={`group p-8 rounded-2xl border backdrop-blur-sm transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl text-left flex flex-col gap-6 h-full ${color}`}
  >
    <div className="text-5xl group-hover:scale-110 transition-transform duration-300">{icon}</div>
    <div>
      <h3 className="text-3xl font-bold mb-3 font-serif tracking-tight">{title}</h3>
      <p className="text-slate-400 text-base leading-relaxed">{desc}</p>
    </div>
  </button>
);