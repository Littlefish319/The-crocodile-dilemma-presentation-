import React, { useState, useEffect, useCallback, useRef } from 'react';
import { getCrocResponse, getRefereeCommentary } from '../services/geminiService';
import { GameState, GameRound } from '../types';

export const Simulation: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const [mode, setMode] = useState<'SELECT' | 'SOLO' | 'REFEREE'>('SELECT');

  if (mode === 'SELECT') {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center space-y-12 p-4 animate-fade-in">
        <h2 className="text-4xl md:text-6xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200 text-center">
          Choose Engine Mode
        </h2>
        <div className="flex flex-col md:flex-row gap-8 w-full max-w-4xl justify-center">
           <button 
             onClick={() => setMode('SOLO')}
             className="flex-1 p-8 rounded-2xl bg-slate-900 border border-slate-700 hover:border-emerald-500 hover:bg-slate-800 transition-all text-left group shadow-lg"
           >
             <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">🔬</div>
             <h3 className="text-2xl font-bold mb-2 text-white">Solo Logic Trace</h3>
             <p className="text-slate-400">Step-by-step visualizer for explaining the paradox logic to the class.</p>
           </button>
           <button 
             onClick={() => setMode('REFEREE')}
             className="flex-1 p-8 rounded-2xl bg-slate-900 border border-slate-700 hover:border-amber-500 hover:bg-slate-800 transition-all text-left group shadow-lg"
           >
             <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">⚖️</div>
             <h3 className="text-2xl font-bold mb-2 text-white">Classroom Referee</h3>
             <p className="text-slate-400">Score keeper and judge for the interactive group game rounds.</p>
           </button>
        </div>
        <button onClick={onExit} className="text-slate-500 hover:text-white mt-8 uppercase tracking-widest text-sm font-bold border-b border-transparent hover:border-white pb-1">Back to Menu</button>
      </div>
    );
  }

  return mode === 'SOLO' ? <SoloSimulation onExit={() => setMode('SELECT')} /> : <RefereeSimulation onExit={() => setMode('SELECT')} />;
};

const RefereeSimulation: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const [gameState, setGameState] = useState<GameState>({
    round: 1,
    motherScore: 0,
    crocScore: 0,
    history: []
  });
  
  const [currentPair, setCurrentPair] = useState<{mother: 'return'|'keep'|null, croc: 'return'|'keep'|null}>({ mother: null, croc: null });
  const [processing, setProcessing] = useState(false);
  const [chaosRoll, setChaosRoll] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to new results
  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
    }
  }, [gameState.history]);

  const triggerChaosRoll = async () => {
       // Visual suspense
       for (let i = 0; i < 10; i++) {
           setChaosRoll(Math.floor(Math.random() * 6) + 1);
           await new Promise(r => setTimeout(r, 100));
       }
       // Final roll
       const roll = Math.floor(Math.random() * 6) + 1;
       setChaosRoll(roll);
       await new Promise(r => setTimeout(r, 1500)); // Show result for 1.5s
       return roll;
  };

  const resolveRound = async () => {
    if (!currentPair.mother || !currentPair.croc) return;
    setProcessing(true);
    setChaosRoll(null);

    const { mother, croc } = currentPair;
    let result: 'mother_win' | 'croc_win' | 'paradox' | 'chaos_croc' | 'chaos_logic';
    
    // Logic Matrix
    if (mother === 'return') {
       if (croc === 'return') result = 'mother_win'; // Correct guess -> Return
       else result = 'croc_win'; // Wrong guess -> Keep
    } else {
       // Mother guesses "No Return"
       result = 'paradox';
    }

    // Apply Round 2 Chaos
    if (gameState.round === 2 && result === 'paradox') {
       const roll = await triggerChaosRoll();
       if (roll >= 4) {
         result = 'chaos_croc'; // Croc eats child
       } else {
         result = 'chaos_logic'; // Stalemate
       }
    }

    // Scoring
    if (result === 'mother_win') setGameState(prev => ({...prev, motherScore: prev.motherScore + 1}));
    if (result === 'croc_win' || result === 'chaos_croc') setGameState(prev => ({...prev, crocScore: prev.crocScore + 1}));
    
    const commentary = await getRefereeCommentary(result);

    const newRound: GameRound = {
      id: gameState.history.length + 1,
      motherGuess: mother,
      crocIntent: croc,
      result,
      commentary
    };

    setGameState(prev => ({
      ...prev,
      history: [newRound, ...prev.history]
    }));
    
    setCurrentPair({ mother: null, croc: null });
    setProcessing(false);
    // Keep roll visible for a moment then clear if needed
    if (gameState.round === 2) {
       setTimeout(() => setChaosRoll(null), 3000); 
    }
  };

  const isChaosMode = gameState.round === 2;

  return (
    <div className={`min-h-screen transition-colors duration-1000 p-4 md:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 font-sans ${isChaosMode ? 'bg-red-950 text-red-50' : 'bg-slate-900 text-white'}`}>
       
       {/* Mode Indicator Overlay */}
       {isChaosMode && <div className="fixed inset-0 pointer-events-none border-[20px] border-red-900/20 z-0 animate-pulse"></div>}

       {/* Scoreboard */}
       <div className={`col-span-1 md:col-span-12 h-auto md:h-32 rounded-xl border flex flex-col md:flex-row items-center justify-between p-6 md:px-12 gap-4 relative z-10 ${isChaosMode ? 'bg-red-900/40 border-red-500' : 'bg-slate-950 border-slate-800'}`}>
          <div className="text-center w-full md:w-auto">
             <div className="text-xs md:text-sm font-bold uppercase tracking-widest opacity-70">Team Mother</div>
             <div className="text-4xl md:text-6xl font-mono leading-none">{gameState.motherScore}</div>
          </div>
          <div className="flex flex-col items-center flex-1">
             <div className="text-xl md:text-3xl font-serif font-bold">Round {gameState.round}</div>
             <button 
               onClick={() => setGameState(prev => ({...prev, round: prev.round === 1 ? 2 : 1}))}
               className={`text-xs px-4 py-2 rounded-full mt-2 font-bold uppercase tracking-wider transition-colors z-20 hover:scale-105 active:scale-95 ${gameState.round === 2 ? 'bg-red-600 text-white shadow-lg animate-pulse' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
             >
               {gameState.round === 1 ? '⚠️ ENABLE CHAOS MODE' : '⏪ RETURN TO CLASSIC'}
             </button>
          </div>
          <div className="text-center w-full md:w-auto">
             <div className="text-xs md:text-sm font-bold uppercase tracking-widest opacity-70">Team Croc</div>
             <div className="text-4xl md:text-6xl font-mono leading-none">{gameState.crocScore}</div>
          </div>
       </div>

       {/* Controls */}
       <div className={`col-span-1 md:col-span-4 p-6 rounded-xl flex flex-col gap-8 shadow-xl relative z-10 ${isChaosMode ? 'bg-red-900/30' : 'bg-slate-800'}`}>
          <h3 className="text-xl font-bold border-b pb-4 opacity-80">New Pair Input</h3>
          
          <div className="space-y-4">
             <div className="text-sm uppercase font-bold tracking-widest opacity-60">Mother's Guess</div>
             <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setCurrentPair(p => ({...p, mother: 'return'}))}
                  className={`py-4 rounded-lg border font-bold text-sm md:text-base transition-all ${currentPair.mother === 'return' ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]' : 'bg-black/20 border-white/10 opacity-50 hover:opacity-100'}`}
                >
                  "Will Return"
                </button>
                <button 
                  onClick={() => setCurrentPair(p => ({...p, mother: 'keep'}))}
                  className={`py-4 rounded-lg border font-bold text-sm md:text-base transition-all ${currentPair.mother === 'keep' ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]' : 'bg-black/20 border-white/10 opacity-50 hover:opacity-100'}`}
                >
                  "No Return"
                </button>
             </div>
          </div>

          <div className="space-y-4">
             <div className="text-sm uppercase font-bold tracking-widest opacity-60">Croc's Intent</div>
             <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setCurrentPair(p => ({...p, croc: 'return'}))}
                  className={`py-4 rounded-lg border font-bold text-sm md:text-base transition-all ${currentPair.croc === 'return' ? 'bg-green-600 border-green-400 text-white shadow-[0_0_15px_rgba(22,163,74,0.5)]' : 'bg-black/20 border-white/10 opacity-50 hover:opacity-100'}`}
                >
                  Intend Return
                </button>
                <button 
                  onClick={() => setCurrentPair(p => ({...p, croc: 'keep'}))}
                  className={`py-4 rounded-lg border font-bold text-sm md:text-base transition-all ${currentPair.croc === 'keep' ? 'bg-green-600 border-green-400 text-white shadow-[0_0_15px_rgba(22,163,74,0.5)]' : 'bg-black/20 border-white/10 opacity-50 hover:opacity-100'}`}
                >
                  Intend Keep
                </button>
             </div>
          </div>

          <button 
            disabled={!currentPair.mother || !currentPair.croc || processing}
            onClick={resolveRound}
            className={`w-full py-5 mt-4 font-black text-xl rounded-xl shadow-xl transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed
             ${isChaosMode ? 'bg-red-500 text-black hover:bg-red-400 shadow-[0_0_30px_rgba(239,68,68,0.4)]' : 'bg-amber-500 text-black hover:bg-amber-400'}`}
          >
            {processing ? 'CALCULATING...' : 'REVEAL FATE'}
          </button>
          
          <button onClick={onExit} className="mt-auto text-sm hover:underline opacity-50 transition-opacity hover:opacity-100">Exit Referee Mode</button>
       </div>

       {/* Feed */}
       <div ref={scrollRef} className="col-span-1 md:col-span-8 bg-black/20 rounded-xl overflow-y-auto max-h-[600px] space-y-4 p-4 border border-white/10 scrollbar-hide relative z-10">
          {gameState.history.map((round) => (
             <div key={round.id} className="bg-black/40 p-6 rounded-xl animate-slide-in border-l-4 border-white/20 shadow-lg backdrop-blur-md">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
                   <div className="flex gap-3 text-sm font-mono opacity-80 bg-black/40 p-2 rounded">
                      <span className="text-blue-300">M: "{round.motherGuess === 'return' ? 'Will Return' : 'No Return'}"</span>
                      <span className="opacity-50">vs</span>
                      <span className="text-green-300">C: {round.crocIntent.toUpperCase()}</span>
                   </div>
                   <div className={`px-4 py-2 rounded font-bold uppercase text-xs tracking-wider shadow-sm whitespace-nowrap
                      ${round.result.includes('mother') ? 'bg-blue-600 text-white' : 
                        round.result.includes('croc') ? 'bg-green-600 text-white' : 
                        round.result === 'paradox' ? 'bg-purple-600 text-white' : 'bg-slate-600 text-white'}`}>
                      {round.result.replace('_', ' ')}
                   </div>
                </div>
                
                {round.result.includes('chaos') && (
                   <div className="mb-4">
                      <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-950/50 border border-amber-900 rounded text-amber-500 font-mono text-xs uppercase">
                         <span>🎲 Chaos Roll Triggered</span>
                      </div>
                   </div>
                )}
                
                <p className="text-lg md:text-xl font-serif italic opacity-90 leading-relaxed pl-4 border-l-2 border-white/20">
                  "{round.commentary}"
                </p>
             </div>
          ))}
          {gameState.history.length === 0 && (
             <div className="h-full flex flex-col items-center justify-center opacity-50 space-y-4">
                <div className="text-6xl">{isChaosMode ? '🌋' : '⚖️'}</div>
                <div className="text-xl">Waiting for challengers...</div>
             </div>
          )}
       </div>

       {/* Chaos Roll Overlay - EXTREMELY HIGH Z-INDEX */}
       {chaosRoll !== null && (
         <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-xl animate-fade-in">
            <div className="bg-slate-900 p-12 rounded-3xl border-4 border-red-500 text-center shadow-[0_0_100px_rgba(239,68,68,0.5)] animate-bounce-in max-w-lg w-full relative overflow-hidden">
               <div className="absolute inset-0 bg-red-500/10 animate-pulse"></div>
               <div className="relative z-10">
                   <div className="text-3xl text-red-500 mb-8 font-black uppercase tracking-widest animate-pulse">CHAOS DIE</div>
                   <div className="text-[12rem] font-black text-white leading-none mb-8 drop-shadow-[0_0_30px_rgba(255,255,255,0.5)]">{chaosRoll}</div>
                   <div className="text-2xl text-slate-300 font-serif min-h-[4rem]">
                     {chaosRoll >= 4 ? (
                       <span className="text-red-400 font-bold block text-5xl mt-2 animate-bounce">NATURE WINS!<br/><span className="text-lg text-slate-400 font-normal">Croc eats the child.</span></span>
                     ) : chaosRoll > 0 ? (
                       <span className="text-blue-400 font-bold block text-5xl mt-2 animate-bounce">LOGIC WINS!<br/><span className="text-lg text-slate-400 font-normal">Stalemate.</span></span>
                     ) : (
                       <span className="text-slate-500">Rolling...</span>
                     )}
                   </div>
               </div>
            </div>
         </div>
       )}
    </div>
  );
};

// --- Solo Simulation ---

const SoloSimulation: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [guess, setGuess] = useState<'return' | 'keep' | null>(null);
  const [crocIntent, setCrocIntent] = useState<'return' | 'keep' | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [logicTrace, setLogicTrace] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Use useCallback to keep the function reference stable, but access current state via args
  const runLogic = useCallback(async (currentGuess: string, currentIntent: string) => {
    setIsProcessing(true);
    setLogicTrace([]);

    const steps = [
        `INPUT: Mother guesses "${currentGuess.toUpperCase()}"`,
        `SECRET: Crocodile intends to ${currentIntent.toUpperCase()}`,
        `EVALUATION: Prediction is ${currentGuess === currentIntent ? "TRUE" : "FALSE"}`,
        `CONTRACT: Must ${currentGuess === currentIntent ? 'RETURN' : 'KEEP'} the child`
    ];

    const obligation = currentGuess === currentIntent ? 'return' : 'keep';
    let isParadox = false;
    if (obligation !== currentIntent) {
        steps.push(`FATAL ERROR: Obligation (${obligation.toUpperCase()}) ≠ Intent (${currentIntent.toUpperCase()})`);
        isParadox = true;
    } else {
        steps.push(`SUCCESS: Logic is Consistent.`);
    }

    // Reveal steps one by one
    for (const s of steps) {
        await new Promise(r => setTimeout(r, 800));
        setLogicTrace(prev => [...prev, s]);
    }

    // Call Gemini
    const aiResponse = await getCrocResponse(
        currentGuess === 'return' ? "You will return the child" : "You will NOT return the child",
        currentIntent as 'return' | 'keep'
    );
    setResult(aiResponse);
    setIsProcessing(false);
  }, []);

  // Trigger effect ONLY when step becomes 3
  useEffect(() => {
    if (step === 3 && guess && crocIntent) {
        runLogic(guess, crocIntent);
    }
  }, [step, guess, crocIntent, runLogic]);

  const handleRestart = () => {
    setStep(1);
    setGuess(null);
    setCrocIntent(null);
    setResult(null);
    setLogicTrace([]);
    setIsProcessing(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 flex flex-col items-center justify-center font-sans overflow-y-auto">
        
        {/* Progress Bar */}
        <div className="w-full max-w-4xl mb-12 flex items-center justify-center space-x-2 md:space-x-4">
            <StepIndicator current={step} target={1} label="Guess" />
            <div className={`h-1 flex-1 max-w-[5rem] ${step > 1 ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
            <StepIndicator current={step} target={2} label="Intent" />
            <div className={`h-1 flex-1 max-w-[5rem] ${step > 2 ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
            <StepIndicator current={step} target={3} label="Logic" />
        </div>

        {/* Content Area */}
        <div className="w-full max-w-5xl min-h-[500px] flex flex-col items-center">
            
            {/* STEP 1: GUESS */}
            {step === 1 && (
                <div className="animate-fade-in text-center space-y-8 w-full flex flex-col items-center">
                    <h2 className="text-4xl md:text-5xl font-bold font-serif">What does the Mother guess?</h2>
                    <p className="text-xl md:text-2xl text-slate-400">The contract binds the crocodile to her words.</p>
                    <div className="flex flex-col md:flex-row gap-8 mt-12 w-full justify-center">
                        <SelectionCard 
                            icon="🙏"
                            title='"You WILL return him"'
                            desc="The Optimistic Bet"
                            onClick={() => { setGuess('return'); setStep(2); }}
                        />
                        <SelectionCard 
                            icon="🧠"
                            title='"You will NOT return him"'
                            desc="The Logical Trap"
                            onClick={() => { setGuess('keep'); setStep(2); }}
                            danger
                        />
                    </div>
                </div>
            )}

            {/* STEP 2: INTENT */}
            {step === 2 && (
                <div className="animate-fade-in text-center space-y-8 w-full flex flex-col items-center">
                     <h2 className="text-4xl md:text-5xl font-bold font-serif">What is the Crocodile's Secret?</h2>
                     <p className="text-xl md:text-2xl text-slate-400">He decides this BEFORE hearing the guess.</p>
                     <div className="flex flex-col md:flex-row gap-8 mt-12 w-full justify-center">
                        <SelectionCard 
                            icon="😇"
                            title='Intend to RETURN'
                            desc="He wants to be nice."
                            onClick={() => { setCrocIntent('return'); setStep(3); }}
                        />
                        <SelectionCard 
                            icon="😈"
                            title='Intend to KEEP'
                            desc="He is hungry."
                            onClick={() => { setCrocIntent('keep'); setStep(3); }}
                        />
                    </div>
                </div>
            )}

            {/* STEP 3: EXECUTION */}
            {step === 3 && (
                <div className="w-full max-w-3xl animate-fade-in px-4">
                    <div className="bg-black rounded-xl border border-slate-800 p-6 md:p-8 shadow-2xl font-mono text-base md:text-lg relative overflow-hidden min-h-[400px]">
                        
                        <div className="space-y-4 relative z-10">
                            {logicTrace.map((line, i) => (
                                <div key={i} className={`p-4 border-l-4 rounded-r ${line.includes('ERROR') ? 'border-red-500 bg-red-900/20 text-red-200' : 'border-emerald-500 bg-emerald-900/10 text-emerald-200'} animate-slide-in`}>
                                    {line}
                                </div>
                            ))}
                            
                            {isProcessing && (
                                <div className="text-center py-12">
                                    <div className="inline-block w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                                    <div className="mt-4 text-emerald-500 animate-pulse uppercase tracking-widest">Processing Logic...</div>
                                </div>
                            )}

                            {!isProcessing && result && (
                                <div className="mt-8 pt-8 border-t border-slate-800 animate-fade-in">
                                    <div className="text-slate-500 text-xs uppercase tracking-widest mb-3">Crocodile's Response</div>
                                    <div className="text-2xl md:text-3xl text-white font-serif italic leading-relaxed">"{result}"</div>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    {!isProcessing && (
                        <div className="flex justify-center mt-8 gap-4">
                            <button onClick={handleRestart} className="px-8 py-3 bg-white text-slate-900 font-bold rounded hover:bg-slate-200 transition-colors uppercase tracking-widest text-sm">
                                Reset
                            </button>
                            <button onClick={onExit} className="px-8 py-3 border border-slate-700 text-slate-400 font-bold rounded hover:bg-slate-900 hover:text-white transition-colors uppercase tracking-widest text-sm">
                                Menu
                            </button>
                        </div>
                    )}
                </div>
            )}

        </div>
        
        <style>{`
            .animate-fade-in { animation: fadeIn 0.5s ease-out; }
            .animate-slide-in { animation: slideIn 0.3s ease-out; }
            .animate-bounce-in { animation: bounceIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
            @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            @keyframes slideIn { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: translateX(0); } }
            @keyframes bounceIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
        `}</style>
    </div>
  );
};

const StepIndicator = ({ current, target, label }: { current: number, target: number, label: string }) => {
    const isActive = current >= target;
    return (
        <div className="flex flex-col items-center gap-2">
            <div className={`w-8 h-8 md:w-12 md:h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all ${isActive ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-slate-800 text-slate-500'}`}>
                {target}
            </div>
            <span className={`text-[10px] md:text-xs uppercase tracking-widest ${isActive ? 'text-emerald-400' : 'text-slate-600'}`}>{label}</span>
        </div>
    );
};

const SelectionCard = ({ icon, title, desc, onClick, danger }: any) => (
    <button 
        onClick={onClick}
        className={`group relative p-8 rounded-2xl border backdrop-blur-sm transition-all duration-300 w-full md:w-80 text-left hover:-translate-y-2 hover:shadow-2xl overflow-hidden
        ${danger 
            ? 'bg-red-950/20 border-red-900/30 hover:bg-red-900/30 hover:border-red-500/50' 
            : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800 hover:border-emerald-500/50'
        }`}
    >
        <div className="text-5xl md:text-6xl mb-6 group-hover:scale-110 transition-transform duration-300">{icon}</div>
        <h3 className={`text-xl md:text-2xl font-bold mb-2 ${danger ? 'text-red-200' : 'text-emerald-100'}`}>{title}</h3>
        <p className="text-slate-400 text-sm md:text-lg leading-snug">{desc}</p>
        
        {/* Hover Glow */}
        <div className={`absolute -right-20 -bottom-20 w-40 h-40 rounded-full blur-[50px] transition-opacity opacity-0 group-hover:opacity-100 ${danger ? 'bg-red-600/20' : 'bg-emerald-600/20'}`}></div>
    </button>
);