import React, { useState, useEffect } from 'react';
import { Slide } from '../types';

const SLIDES: Slide[] = [
  {
    id: 1,
    title: "The Crocodile Dilemma",
    content: "An unraveling of logic, truth, and promises.\n\nPresented by Xiaoyu Tang",
    visual: 'intro'
  },
  {
    id: 2,
    title: "The Cast",
    content: "1. The Mother: Desperate, clever, logical.\n2. The Crocodile: Powerful, but bound by a strict code of honor.\n\nLogic is the only weapon available.",
    visual: 'intro'
  },
  {
    id: 3,
    title: "The Setup",
    content: "The Crocodile has stolen a child.\nThe Mother begs for its return.\n\nThe Crocodile offers a cruel deal based on her predictive powers.",
    visual: 'setup'
  },
  {
    id: 4,
    title: "The Contract",
    content: "\"I will return the child IF AND ONLY IF you correctly guess what I will do.\"",
    visual: 'contract'
  },
  {
    id: 5,
    title: "Logical Translation",
    content: "Let P = Mother's Prediction\nLet A = Crocodile's Action\n\nThe Contract: \nIF (P is True) THEN (Return Child)\nIF (P is False) THEN (Keep Child)",
    visual: 'contract'
  },
  {
    id: 6,
    title: "Scenario A: The Safe Bet",
    content: "Mother guesses: \"You WILL return the child.\"\n\nIf she is Right -> He must Return. (Happy Ending)\nIf she is Wrong -> He must Keep. (Sad Ending)\n\nResult: Logical Consistency.",
    visual: 'setup'
  },
  {
    id: 7,
    title: "Scenario B: The Trap",
    content: "Mother guesses: \"You will NOT return the child.\"\n\nShe forces the Crocodile into a logical corner.\nLet's trace why this breaks the universe.",
    visual: 'paradox'
  },
  {
    id: 8,
    title: "Trace 1: Assume he Returns",
    content: "1. Croc decides to RETURN.\n2. Mother said \"No Return\", so she is WRONG.\n3. Contract says: If Wrong -> KEEP.\n\nCONTRADICTION: To Return, he must Keep.",
    visual: 'logic_trace_1'
  },
  {
    id: 9,
    title: "Trace 2: Assume he Keeps",
    content: "1. Croc decides to KEEP.\n2. Mother said \"No Return\", so she is RIGHT.\n3. Contract says: If Right -> RETURN.\n\nCONTRADICTION: To Keep, he must Return.",
    visual: 'logic_trace_2'
  },
  {
    id: 10,
    title: "The Infinite Loop",
    content: "Keep implies Return.\nReturn implies Keep.\n\nThe system oscillates forever. There is no valid output state.",
    visual: 'paradox'
  },
  {
    id: 11,
    title: "The Liar Paradox",
    content: "This is a re-skin of the famous Liar Paradox:\n\n\"This sentence is false.\"\n\nIf it's True, it's False.\nIf it's False, it's True.",
    visual: 'liar_comparison'
  },
  {
    id: 12,
    title: "The Pinocchio Paradox",
    content: "Pinocchio says: \"My nose will grow now.\"\n\nIf it grows, he told the truth (so it shouldn't grow).\nIf it doesn't grow, he lied (so it should grow).",
    visual: 'liar_comparison'
  },
  {
    id: 13,
    title: "Computer Science Impact",
    content: "This isn't just a joke. This is the Halting Problem.\n\nA computer cannot always predict if a program will crash, because the program could say \"If you predict I crash, I won't.\"",
    visual: 'godel'
  },
  {
    id: 14,
    title: "Gödel's Incompleteness",
    content: "Kurt Gödel proved that in any logical system, there are statements that are true but cannot be proven.\n\nThe Crocodile Dilemma is a 'hole' in logic itself.",
    visual: 'godel'
  },
  {
    id: 15,
    title: "The Solution (Meta-Language)",
    content: "Alfred Tarski proposed a solution: Separation of Languages.\n\nWe cannot talk about the truth of a statement within the statement itself.\nThe 'Contract' exists in a Meta-Language above the 'Action'.",
    visual: 'solution'
  },
  {
    id: 16,
    title: "Classroom Game",
    content: "We are going to play this.\n\nLeft Side of Room: Team Mother\nRight Side of Room: Team Crocodile\n\nI will pair you up. You must make your choice.",
    visual: 'game_intro'
  },
  {
    id: 17,
    title: "Round 1: Classic Logic",
    content: "Rules:\n1. Mother guesses Return or Keep.\n2. Crocodile intends Return or Keep.\n3. If Paradox -> The Universe Crashes (Draw).\n4. If Consistent -> Normal Outcome.",
    visual: 'round_1'
  },
  {
    id: 18,
    title: "Round 2: Chaos Modifier",
    content: "The Crocodile is getting angry at logic.\n\nNEW RULE: If a Paradox occurs, we roll the DIE OF CHAOS.\n1-3: Logic Holds (Draw)\n4-6: Crocodile Snaps (Eats Child)",
    visual: 'round_2'
  }
];

export const Slideshow: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        if (currentSlide < SLIDES.length - 1) setCurrentSlide(prev => prev + 1);
      } else if (e.key === 'ArrowLeft') {
        if (currentSlide > 0) setCurrentSlide(prev => prev - 1);
      } else if (e.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlide, onExit]);

  const nextSlide = () => {
    if (currentSlide < SLIDES.length - 1) setCurrentSlide(prev => prev + 1);
  };

  const prevSlide = () => {
    if (currentSlide > 0) setCurrentSlide(prev => prev - 1);
  };

  // Guard against out of bounds
  const slide = SLIDES[currentSlide] || SLIDES[0];

  return (
    <div className="fixed inset-0 bg-slate-950 text-white flex flex-col z-50 overflow-hidden select-none">
      {/* Background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
         <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-emerald-900 rounded-full blur-[120px]"></div>
         <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-teal-900 rounded-full blur-[150px]"></div>
      </div>

      {/* Slide Container */}
      <div className="flex-1 flex items-center justify-center p-8 md:p-12 relative">
        <div className="w-full max-w-[90rem] h-full flex flex-col md:grid md:grid-cols-2 gap-8 md:gap-16 items-center">
            
            {/* Text Content */}
            <div className="flex flex-col justify-center space-y-6 md:space-y-10 order-2 md:order-1 w-full animate-fade-in-up">
                <div className="h-2 w-32 bg-emerald-500 mb-2 md:mb-6 rounded-full"></div>
                <h2 className="text-4xl md:text-7xl lg:text-8xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 leading-tight">
                    {slide.title}
                </h2>
                <div className="text-xl md:text-4xl lg:text-5xl text-slate-300 font-light leading-snug whitespace-pre-wrap">
                    {slide.content}
                </div>
            </div>

            {/* Visual Content */}
            <div className="flex items-center justify-center order-1 md:order-2 w-full h-[40vh] md:h-full bg-slate-900/50 rounded-3xl border border-slate-800 shadow-2xl backdrop-blur-sm relative overflow-hidden animate-fade-in">
               {/* Visual: Intro/Conclusion */}
               {(slide.visual === 'intro' || slide.visual === 'conclusion') && (
                   <div className="text-[10rem] md:text-[20rem] animate-float drop-shadow-[0_0_50px_rgba(16,185,129,0.2)]">🐊</div>
               )}

               {/* Visual: Setup/Contract */}
               {(slide.visual === 'setup' || slide.visual === 'contract') && (
                   <div className="flex flex-col items-center gap-8 md:gap-12 p-8 w-full">
                       <div className="text-2xl md:text-4xl font-mono text-emerald-400 bg-black p-8 rounded-xl border border-emerald-900 shadow-xl w-full max-w-lg">
                          <div>IF (GUESS == TRUE)</div>
                          <div className="pl-8 text-white">➜ RETURN CHILD</div>
                          <div className="mt-4">IF (GUESS == FALSE)</div>
                          <div className="pl-8 text-white">➜ KEEP CHILD</div>
                       </div>
                   </div>
               )}

               {/* Visual: Paradox */}
               {slide.visual === 'paradox' && (
                   <div className="relative w-full h-full flex items-center justify-center">
                       <div className="absolute inset-0 border-[20px] border-red-900/30 rounded-full animate-spin-slow border-t-red-500"></div>
                       <div className="absolute inset-12 border-[20px] border-red-900/30 rounded-full animate-reverse-spin border-b-red-500"></div>
                       <div className="text-5xl md:text-8xl font-bold text-red-500 animate-pulse font-mono z-10 bg-black/50 p-4 rounded">PARADOX</div>
                   </div>
               )}

               {/* Visual: Logic Trace */}
               {(slide.visual === 'logic_trace_1' || slide.visual === 'logic_trace_2') && (
                  <div className="w-full max-w-2xl bg-black font-mono text-green-400 p-6 md:p-8 rounded-lg shadow-2xl border border-green-900 text-lg md:text-3xl leading-relaxed">
                      <div className="border-b border-green-800 pb-4 mb-6 text-sm uppercase opacity-50 flex justify-between">
                        <span>Logic Engine v2.5</span>
                        <span>{slide.visual === 'logic_trace_1' ? "Trace: RETURN" : "Trace: KEEP"}</span>
                      </div>
                      <div className="space-y-4">
                          <p>&gt; Intent: <span className={slide.visual === 'logic_trace_1' ? "text-blue-400" : "text-red-400"}>{slide.visual === 'logic_trace_1' ? "RETURN" : "KEEP"}</span></p>
                          <p>&gt; Guess: "NO RETURN"</p>
                          <p>&gt; Truth: <span className="text-yellow-400">{slide.visual === 'logic_trace_1' ? "FALSE" : "TRUE"}</span></p>
                          <p className="border-t border-dashed border-green-800 pt-2 text-slate-400 text-base md:text-lg">// Contract Check...</p>
                          <p>&gt; Must: <span className="text-purple-400 font-bold bg-white/10 px-2">{slide.visual === 'logic_trace_1' ? "KEEP" : "RETURN"}</span></p>
                          <p className="text-red-500 font-bold animate-pulse mt-8 bg-red-950/50 p-4 border border-red-900 text-center text-sm md:text-xl">
                            ERROR: {slide.visual === 'logic_trace_1' ? "RETURN ≠ KEEP" : "KEEP ≠ RETURN"}
                          </p>
                      </div>
                  </div>
               )}

               {/* Visual: Liar Comparison */}
               {slide.visual === 'liar_comparison' && (
                  <div className="flex flex-col gap-8 text-center">
                      <div className="text-8xl">🤥</div>
                      <div className="text-4xl font-serif italic text-amber-200">"This statement is false."</div>
                  </div>
               )}

               {/* Visual: Godel/Solution */}
               {(slide.visual === 'godel' || slide.visual === 'solution') && (
                  <div className="p-8 text-center">
                      <div className="text-9xl mb-4 opacity-20">♾️</div>
                      {slide.visual === 'solution' ? (
                          <div className="flex flex-col gap-4">
                              <div className="bg-emerald-900/50 p-4 rounded text-xl md:text-2xl border border-emerald-500">Meta-Language (Truth)</div>
                              <div className="text-4xl">⬆️</div>
                              <div className="bg-slate-800 p-4 rounded text-xl md:text-2xl border border-slate-600">Object Language (Statements)</div>
                          </div>
                      ) : (
                          <div className="text-xl md:text-2xl font-mono text-slate-400 border border-slate-700 p-4 rounded bg-slate-900">
                            System S cannot prove consistent(S)
                          </div>
                      )}
                  </div>
               )}

               {/* Visual: Game Intro / Rules */}
               {(slide.visual === 'game_intro' || slide.visual === 'round_1' || slide.visual === 'round_2') && (
                   <div className="flex flex-col gap-6 text-center w-full">
                       <div className="text-7xl mb-4">
                          {slide.visual === 'round_2' ? '🎲' : slide.visual === 'round_1' ? '⚔️' : '🎮'}
                       </div>
                       <div className="grid grid-cols-2 gap-4 w-full px-4 md:px-8">
                           <div className="bg-blue-900/30 p-6 rounded-xl border border-blue-500/30">
                              <h3 className="text-blue-300 font-bold text-xl mb-2">Team Mother</h3>
                              <p className="text-sm">Goal: Get Child Returned</p>
                           </div>
                           <div className="bg-green-900/30 p-6 rounded-xl border border-green-500/30">
                              <h3 className="text-green-300 font-bold text-xl mb-2">Team Croc</h3>
                              <p className="text-sm">Goal: Keep Child</p>
                           </div>
                       </div>
                       {slide.visual === 'round_2' && (
                         <div className="mt-4 bg-red-900/20 p-4 mx-8 rounded border border-red-500/50 animate-pulse">
                            CHAOS MODE ACTIVE
                         </div>
                       )}
                   </div>
               )}
            </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="h-24 bg-slate-900 border-t border-slate-800 flex items-center justify-between px-6 md:px-12 z-50">
          <div className="flex items-center gap-6 text-slate-500 text-lg font-mono">
              <span className="hidden md:inline">SLIDE {currentSlide + 1} / {SLIDES.length}</span>
              <div className="h-2 w-32 md:w-64 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${((currentSlide + 1) / SLIDES.length) * 100}%` }}
                  ></div>
              </div>
          </div>

          <div className="flex gap-4 md:gap-6">
              <button 
                  onClick={prevSlide}
                  disabled={currentSlide === 0}
                  className="px-6 md:px-8 py-3 rounded-xl bg-slate-800 text-white hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-bold tracking-wide text-sm md:text-lg"
              >
                  PREV
              </button>
              <button 
                  onClick={nextSlide}
                  disabled={currentSlide === SLIDES.length - 1}
                  className="px-6 md:px-8 py-3 rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] font-bold tracking-wide text-sm md:text-lg"
              >
                  NEXT
              </button>
              <button 
                  onClick={onExit}
                  className="hidden md:block ml-8 px-6 py-3 text-slate-400 hover:text-white border border-slate-700 rounded-xl text-sm uppercase tracking-widest font-bold"
              >
                  EXIT
              </button>
          </div>
      </div>
      
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-40px); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 10s linear infinite;
        }
        .animate-reverse-spin {
           animation: spin-slow 15s linear infinite reverse;
        }
        .animate-fade-in-up {
           animation: fadeInUp 0.8s ease-out;
        }
        @keyframes fadeInUp {
           from { opacity: 0; transform: translateY(20px); }
           to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};