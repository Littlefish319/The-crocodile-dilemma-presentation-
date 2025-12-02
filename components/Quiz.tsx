import React, { useState, useEffect } from 'react';
import { generateQuizQuestion } from '../services/geminiService';

interface QuestionData {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export const Quiz: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const [data, setData] = useState<QuestionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const loadQuestion = async () => {
    setLoading(true);
    setSelected(null);
    setShowExplanation(false);
    const q = await generateQuizQuestion();
    setData(q);
    setLoading(false);
  };

  useEffect(() => {
    loadQuestion();
  }, []);

  const handleSelect = (idx: number) => {
    if (showExplanation) return;
    setSelected(idx);
    setShowExplanation(true);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700 flex flex-col min-h-[600px]">
        
        {/* Header */}
        <div className="p-6 bg-slate-900/50 border-b border-slate-700 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-amber-400">Paradox Quiz</h2>
          <button onClick={onExit} className="text-sm text-slate-400 hover:text-white">Exit</button>
        </div>

        {/* Content */}
        <div className="flex-1 p-8 flex flex-col">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-4">
               <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
               <p className="text-slate-400 animate-pulse">Generating logical puzzle...</p>
            </div>
          ) : data ? (
            <>
              <h3 className="text-2xl font-medium mb-8 leading-relaxed">
                {data.question}
              </h3>

              <div className="space-y-4 flex-1">
                {data.options.map((option, idx) => {
                  let btnClass = "w-full p-4 text-left rounded-xl border-2 transition-all ";
                  
                  if (showExplanation) {
                    if (idx === data.answer) {
                      btnClass += "bg-emerald-900/50 border-emerald-500 text-emerald-100";
                    } else if (idx === selected && idx !== data.answer) {
                      btnClass += "bg-red-900/50 border-red-500 text-red-100 opacity-50";
                    } else {
                      btnClass += "border-slate-700 opacity-50";
                    }
                  } else {
                    btnClass += "bg-slate-700 border-slate-600 hover:bg-slate-600 hover:border-slate-500";
                  }

                  return (
                    <button 
                      key={idx}
                      onClick={() => handleSelect(idx)}
                      disabled={showExplanation}
                      className={btnClass}
                    >
                      <div className="flex items-center gap-4">
                        <span className="w-8 h-8 rounded-full bg-black/20 flex items-center justify-center text-sm font-bold">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        {option}
                      </div>
                    </button>
                  );
                })}
              </div>

              {showExplanation && (
                <div className="mt-8 bg-slate-900 p-6 rounded-xl border border-slate-700 animate-fade-in-up">
                  <div className="flex items-start gap-4">
                    <span className="text-2xl">
                      {selected === data.answer ? '🎉' : '🤔'}
                    </span>
                    <div>
                      <h4 className={`font-bold mb-1 ${selected === data.answer ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {selected === data.answer ? 'Correct!' : 'Not quite right'}
                      </h4>
                      <p className="text-slate-300 leading-relaxed text-sm">
                        {data.explanation}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={loadQuestion}
                    className="mt-6 w-full py-3 bg-white text-slate-900 font-bold rounded-lg hover:bg-slate-200 transition-colors"
                  >
                    Next Question
                  </button>
                </div>
              )}
            </>
          ) : (
             <div className="text-center text-red-400">Failed to load question.</div>
          )}
        </div>
      </div>
    </div>
  );
};