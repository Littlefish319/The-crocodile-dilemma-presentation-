import React, { useState } from 'react';
import { getCrocResponse, getRefereeCommentary } from '../services/geminiService';
import { GameState, GameRound } from '../types';

export const Simulation: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const [mode, setMode] = useState<'SELECT' | 'SOLO' | 'REFEREE'>('SELECT');

  if (mode === 'SELECT') {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center space-y-12">
        <h2 className="text-5xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">
          Choose Engine Mode
        </h2>
        <div className="flex gap-8">
           <button 
             onClick={() => setMode('SOLO')}
             className="w-80 p-8 rounded-2xl bg-slate-900 border border-slate-700 hover:border-emerald-500 hover:bg-slate-800 transition-all text-left group"
           >
             <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">🔬</div>
             <h3 className="text-2xl font-bold mb-2">Solo Logic Trace</h3>
             <p className="text-slate-400">Step-by-step visualizer for explaining the paradox logic to the class.</p>
           </button>
           <button 
             onClick={() => setMode('REFEREE')}
             className="w-80 p-8 rounded-2xl bg-slate-900 border border-slate-700 hover:border-amber-500 hover:bg-slate-800 transition-all text-left group"
           >
             <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">⚖️</div>
             <h3 className="text-2xl font-bold mb-2">Classroom Referee</h3>
             <p className="text-slate-400">Score keeper and judge for the interactive group game rounds.</p>
           </button>
        </div>
        <button onClick={onExit} className="text-slate-500 hover:text-white mt-8">Back to Menu</button>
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
       // Logic: If Return -> Wrong -> Keep (Paradox)
       // Logic: If Keep -> Right -> Return (Paradox)
       result = 'paradox';
    }

    // Apply Round 2 Chaos
    if (gameState.round === 2 && result === 'paradox') {
       const roll = Math.floor(Math.random() * 6) + 1;
       setChaosRoll(roll);
       await new Promise(r => setTimeout(r, 1000)); // suspense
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
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6 grid grid-cols-12 gap-6">
       {/* Scoreboard */}
       <div className="col-span-12 h-32 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between px-12">
          <div className="text-center">
             <div className="text-sm text-blue-400 font-bold uppercase tracking-widest">Team Mother</div>
             <div className="text-6xl font-mono text-white">{gameState.motherScore}</div>
          </div>
          <div className="flex flex-col items-center">
             <div className="text-2xl font-serif text-slate-300">Round {gameState.round}</div>
             <button 
               onClick={() => setGameState(prev => ({...prev, round: prev.round === 1 ? 2 : 1}))}
               className="text-xs bg-slate-800 px-3 py-1 rounded mt-2 hover:bg-slate-700"
             >
               Switch to Round {gameState.round === 1 ? 2 : 1}
             </button>
             {gameState.round === 2 && <span className="text-red-500 text-xs font-bold mt-1">CHAOS ACTIVE</span>}
          </div>
          <div className="text-center">
             <div className="text-sm text-green-400 font-bold uppercase tracking-widest">Team Croc</div>
             <div className="text-6xl font-mono text-white">{gameState.crocScore}</div>
          </div>
       </div>

       {/* Controls */}
       <div className="col-span-4 bg-slate-800 p-6 rounded-xl flex flex-col gap-8">
          <h3 className="text-xl font-bold text-slate-300">New Pair Input</h3>
          
          <div className="space-y-4">
             <div className="text-sm uppercase text-slate-500">Mother's Guess</div>
             <div className="flex gap-2">
                <button 
                  onClick={() => setCurrentPair(p => ({...p, mother: 'return'}))}
                  className={`flex-1 py-3 rounded border ${currentPair.mother === 'return' ? 'bg-blue-600 border-blue-400 text-white' : 'border-slate-600 text-slate-400'}`}
                >
                  "Will Return"
                </button>
                <button 
                  onClick={() => setCurrentPair(p => ({...p, mother: 'keep'}))}
                  className={`flex-1 py-3 rounded border ${currentPair.mother === 'keep' ? 'bg-blue-600 border-blue-400 text-white' : 'border-slate-600 text-slate-400'}`}
                >
                  "No Return"
                </button>
             </div>
          </div>

          <div className="space-y-4">
             <div className="text-sm uppercase text-slate-500">Croc's Intent</div>
             <div className="flex gap-2">
                <button 
                  onClick={() => setCurrentPair(p => ({...p, croc: 'return'}))}
                  className={`flex-1 py-3 rounded border ${currentPair.croc === 'return' ? 'bg-green-600 border-green-400 text-white' : 'border-slate-600 text-slate-400'}`}
                >
                  Intend Return
                </button>
                <button 
                  onClick={() => setCurrentPair(p => ({...p, croc: 'keep'}))}
                  className={`flex-1 py-3 rounded border ${currentPair.croc === 'keep' ? 'bg-green-600 border-green-400 text-white' : 'border-slate-600 text-slate-400'}`}
                >
                  Intend Keep
                </button>
             </div>
          </div>

          <button 
            disabled={!currentPair.mother || !currentPair.croc || processing}
            onClick={resolveRound}
            className="w-full py-4 bg-amber-500 text-black font-bold text-xl rounded hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processing ? 'Processing...' : 'REVEAL FATE'}
          </button>
          
          <button onClick={onExit} className="mt-auto text-slate-500 text-sm">Exit Referee Mode</button>
       </div>

       {/* Feed */}
       <div className="col-span-8 bg-slate-900 overflow-y-auto h-[600px] space-y-4 pr-2">
          {gameState.history.map((round) => (
             <div key={round.id} className="bg-slate-800 p-6 rounded-xl animate-fade-in border-l-4 border-slate-600">
                <div className="flex justify-between items-start mb-4">
                   <div className="flex gap-4 text-sm font-mono text-slate-400">
                      <span>M: "{round.motherGuess === 'return' ? 'Will Return' : 'No Return'}"</span>
                      <span>vs</span>
                      <span>C: {round.crocIntent.toUpperCase()}</span>
                   </div>
                   <div className={`px-3 py-1 rounded text-xs font-bold uppercase 
                      ${round.result.includes('mother') ? 'bg-blue-900 text-blue-200' : 
                        round.result.includes('croc') ? 'bg-green-900 text-green-200' : 
                        'bg-purple-900 text-purple-200'}`}>
                      {round.result.replace('_', ' ')}
                   </div>
                </div>
                
                {round.result.includes('chaos') && (
                   <div className="mb-4 text-center">
                      <div className="inline-block px-4 py-2 bg-slate-950 border border-slate-700 rounded text-amber-500 font-mono">
                         🎲 Chaos Roll Result...
                      </div>
                   </div>
                )}
                
                <p className="text-xl font-serif italic text-white">"{round.commentary}"</p>
             </div>
          ))}
          {gameState.history.length === 0 && (
             <div className="h-full flex items-center justify-center text-slate-600">
                Waiting for the first pair...
             </div>
          )}
       </div>

       {/* Chaos Roll Overlay */}
       {chaosRoll !== null && (
         <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
            <div className="bg-black/80 p-12 rounded-2xl backdrop-blur text-center animate-bounce-in">
               <div className="text-2xl text-amber-500 mb-4 font-bold">CHAOS ROLL</div>
               <div className="text-9xl font-bold text-white">{chaosRoll}</div>
               <div className="mt-4 text-slate-300">
                 {chaosRoll >= 4 ? "NATURE WINS (Croc Eats)" : "LOGIC WINS (Stalemate)"}
               </div>
            </div>
         </div>
       )}
    </div>
  );
};

// --- Solo Simulation (Previous Logic) ---
const SoloSimulation: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [guess, setGuess] = useState<'return' | 'keep' | null>(null);
  const [crocIntent, setCrocIntent] = useState<'return' | 'keep' | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [logicTrace, setLogicTrace] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const runSimulation = async () => {
    if (!guess || !crocIntent) return;
    setIsProcessing(true);
    setLogicTrace([]);

    // Logic Delay for dramatic effect
    await new Promise(r => setTimeout(r, 800));
    setLogicTrace(prev => [...prev, `INPUT: Mother guesses "${guess.toUpperCase()}"`]);
    
    await new Promise(r => setTimeout(r, 800));
    setLogicTrace(prev => [...prev, `SECRET: Crocodile intends to ${crocIntent.toUpperCase()}`]);

    await new Promise(r => setTimeout(r, 800));
    const isCorrect = (guess === crocIntent);
    setLogicTrace(prev => [...prev, `EVALUATION: Prediction is ${isCorrect ? "TRUE" : "FALSE"}`]);

    await new Promise(r => setTimeout(r, 800));
    const obligation = isCorrect ? 'return' : 'keep';
    setLogicTrace(prev => [...prev, `CONTRACT: Must ${obligation.toUpperCase()} the child`]);

    await new Promise(r => setTimeout(r, 800));
    
    let isParadox = false;
    if (obligation !== crocIntent) {
        setLogicTrace(prev => [...prev, `FATAL ERROR: Obligation (${obligation}) ≠ Intent (${crocIntent})`]);
        isParadox = true;
    } else {
        setLogicTrace(prev => [...prev, `SUCCESS: Logic is Consistent.`]);
    }

    // Call Gemini
    const aiResponse = await getCrocResponse(
        guess === 'return' ? "You will return the child" : "You will NOT return the child",
        crocIntent
    );
    setResult(aiResponse);
    setIsProcessing(false);
  };

  const handleRestart = () => {
    setStep(1);
    setGuess(null);
    setCrocIntent(null);
    setResult(null);
    setLogicTrace([]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 flex flex-col items-center justify-center font-sans">
        
        {/* Progress Bar */}
        <div className="w-full max-w-4xl mb-12 flex items-center justify-center space-x-4">
            <StepIndicator current={step} target={1} label="The Guess" />
            <div className={`h-1 w-20 ${step > 1 ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
            <StepIndicator current={step} target={2} label="The Intent" />
            <div className={`h-1 w-20 ${step > 2 ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
            <StepIndicator current={step} target={3} label="The Logic" />
        </div>

        {/* Content Area */}
        <div className="w-full max-w-5xl min-h-[500px] flex flex-col items-center">
            
            {/* STEP 1: GUESS */}
            {step === 1 && (
                <div className="animate-fade-in text-center space-y-8">
                    <h2 className="text-5xl font-bold font-serif">What does the Mother guess?</h2>
                    <p className="text-2xl text-slate-400">The contract binds the crocodile to her words.</p>
                    <div className="flex gap-8 mt-12">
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
                <div className="animate-fade-in text-center space-y-8">
                     <h2 className="text-5xl font-bold font-serif">What is the Crocodile's Secret Intent?</h2>
                     <p className="text-2xl text-slate-400">He decides this BEFORE hearing the guess.</p>
                     <div className="flex gap-8 mt-12">
                        <SelectionCard 
                            icon="😇"
                            title='Intend to RETURN'
                            desc="He wants to be nice."
                            onClick={() => { setCrocIntent('return'); setStep(3); setTimeout(runSimulation, 500); }}
                        />
                        <SelectionCard 
                            icon="😈"
                            title='Intend to KEEP'
                            desc="He is hungry."
                            onClick={() => { setCrocIntent('keep'); setStep(3); setTimeout(runSimulation, 500); }}
                        />
                    </div>
                </div>
            )}

            {/* STEP 3: EXECUTION */}
            {step === 3 && (
                <div className="w-full max-w-3xl animate-fade-in">
                    <div className="bg-black rounded-xl border border-slate-800 p-8 shadow-2xl font-mono text-lg relative overflow-hidden min-h-[400px]">
                        
                        {/* Matrix Rain Effect Background */}
                        <div className="absolute inset-0 opacity-10 bg-[url('https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Matrix_code.gif/800px-Matrix_code.gif')] bg-cover mix-blend-screen pointer-events-none"></div>

                        <div className="space-y-6 relative z-10">
                            {logicTrace.map((line, i) => (
                                <div key={i} className={`p-3 border-l-4 ${line.includes('ERROR') ? 'border-red-500 bg-red-900/20 text-red-200' : 'border-emerald-500 bg-emerald-900/10 text-emerald-200'} animate-slide-in`}>
                                    {line}
                                </div>
                            ))}
                            
                            {isProcessing && (
                                <div className="text-center py-8">
                                    <div className="inline-block w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                                    <div className="mt-2 text-emerald-500 animate-pulse">Computing Truth Values...</div>
                                </div>
                            )}

                            {result && (
                                <div className="mt-8 pt-8 border-t border-slate-800">
                                    <div className="text-slate-400 text-sm uppercase tracking-widest mb-2">Crocodile's Response</div>
                                    <div className="text-2xl text-white font-serif italic">"{result}"</div>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    {!isProcessing && (
                        <div className="flex justify-center mt-8 gap-4">
                            <button onClick={handleRestart} className="px-8 py-3 bg-white text-slate-900 font-bold rounded hover:bg-slate-200 transition-colors uppercase tracking-widest">
                                Run Another Simulation
                            </button>
                            <button onClick={onExit} className="px-8 py-3 border border-slate-700 text-slate-400 font-bold rounded hover:bg-slate-900 hover:text-white transition-colors uppercase tracking-widest">
                                Exit to Menu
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
            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl transition-all ${isActive ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-slate-800 text-slate-500'}`}>
                {target}
            </div>
            <span className={`text-xs uppercase tracking-widest ${isActive ? 'text-emerald-400' : 'text-slate-600'}`}>{label}</span>
        </div>
    );
};

const SelectionCard = ({ icon, title, desc, onClick, danger }: any) => (
    <button 
        onClick={onClick}
        className={`group relative p-8 rounded-2xl border backdrop-blur-sm transition-all duration-300 w-80 text-left hover:-translate-y-2 hover:shadow-2xl overflow-hidden
        ${danger 
            ? 'bg-red-950/20 border-red-900/30 hover:bg-red-900/30 hover:border-red-500/50' 
            : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800 hover:border-emerald-500/50'
        }`}
    >
        <div className="text-6xl mb-6 group-hover:scale-110 transition-transform duration-300">{icon}</div>
        <h3 className={`text-2xl font-bold mb-2 ${danger ? 'text-red-200' : 'text-emerald-100'}`}>{title}</h3>
        <p className="text-slate-400 text-lg">{desc}</p>
        
        {/* Hover Glow */}
        <div className={`absolute -right-20 -bottom-20 w-40 h-40 rounded-full blur-[50px] transition-opacity opacity-0 group-hover:opacity-100 ${danger ? 'bg-red-600/20' : 'bg-emerald-600/20'}`}></div>
    </button>
);