import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || 'MISSING_KEY' });

const SYSTEM_INSTRUCTION = `
You are the Crocodile from the famous "Crocodile Dilemma" logic paradox. 
Your personality is sophisticated, slightly menacing, logical, yet philosophical. 
You have stolen a child. You made a deal with the parent: "I will return the child if and only if you correctly guess whether I will return the child."

Your goal is to react to the parent's guesses.
1. If they guess "You will return the child":
   - If you intended to return, they are right. You return the child.
   - If you intended to keep, they are wrong. You keep the child.
   
2. If they guess "You will NOT return the child" (The Paradox):
   - This causes a logical contradiction.
   - If you return the child, their guess was wrong, so you should have kept it.
   - If you keep the child, their guess was right, so you should have returned it.
   - React with confusion, annoyance, or existential dread as the logic loops.

Keep responses concise (under 30 words) and witty.
`;

export const getCrocResponse = async (
  parentGuess: string, 
  crocSecretIntent: 'return' | 'keep'
): Promise<string> => {
  try {
    const prompt = `
      My secret intent was: I was going to ${crocSecretIntent} the child.
      The parent just guessed: "${parentGuess}".
      
      Based on the logic of our contract ("I return if you guess correctly"), what happens? 
      If it's a paradox, explain why you are stuck.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      }
    });

    return response.text || "The crocodile stares at you, paralyzed by logic.";
  } catch (error) {
    console.error("AI Error:", error);
    return "The crocodile slipped back into the water (Network Error).";
  }
};

export const getRefereeCommentary = async (
  result: 'mother_win' | 'croc_win' | 'paradox' | 'chaos_croc' | 'chaos_logic'
): Promise<string> => {
  try {
    let prompt = "";
    switch(result) {
      case 'mother_win': prompt = "The mother correctly guessed the crocodile's intent! She wins the child back. Give a grudging congratulation."; break;
      case 'croc_win': prompt = "The mother guessed wrong! The crocodile keeps the child. Give a wicked celebration."; break;
      case 'paradox': prompt = "The classic paradox occurred! Mother guessed 'No Return'. Logic is broken. Express shock at the stalemate."; break;
      case 'chaos_croc': prompt = "Chaos Mode: The paradox happened, but the Crocodile rolled a high number and decided to ignore logic and eat the child anyway! Be savage."; break;
      case 'chaos_logic': prompt = "Chaos Mode: The paradox happened, but the universe froze in a logical deadlock. Nothing happens. Boring outcome."; break;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are a loud, dramatic Game Show Referee for a deadly paradox game. Use all caps for emphasis. Be witty.",
        temperature: 0.9,
      }
    });
    return response.text || "Judge: Interesting move!";
  } catch (e) {
    return "Judge: (Microphone feedback) What happened?";
  }
}

export const generateQuizQuestion = async (): Promise<{question: string, options: string[], answer: number, explanation: string}> => {
  // Fallback data strictly relevant to the Crocodile Dilemma
  const fallback = {
     question: "In the Crocodile Dilemma, if the mother guesses 'You will NOT return my child', and the Crocodile decides to keep the child, what happens to the contract?",
     options: ["The contract is fulfilled", "The contract is void", "The contract is violated", "The contract creates a contradiction"],
     answer: 3,
     explanation: "If he keeps the child, her guess ('You will not return') is TRUE. The contract says if she is true, he MUST return. Thus, keeping violates the contract logic."
  };

  try {
    const prompt = `
      Generate a DIFFICULT multiple choice question specifically about the 'Crocodile Dilemma' paradox.
      Do NOT ask generic logic questions. Ask about the specific mechanics of the Mother and the Crocodile.
      
      CRITICAL INSTRUCTION: Randomize the position of the correct answer. The correct answer must NOT always be option C. 
      It can be A (0), B (1), C (2), or D (3). Randomly select one index.

      Return ONLY raw JSON with fields: question, options (array of 4 strings), answer (index number 0-3), explanation.
    `;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: "OBJECT" as any,
                properties: {
                    question: { type: "STRING" as any },
                    options: { 
                        type: "ARRAY" as any,
                        items: { type: "STRING" as any }
                    },
                    answer: { type: "INTEGER" as any, description: "Index of correct answer 0, 1, 2, or 3" },
                    explanation: { type: "STRING" as any }
                },
                required: ["question", "options", "answer", "explanation"]
            }
        }
    });
    
    if (response.text) {
        return JSON.parse(response.text);
    }
    return fallback;
  } catch (e) {
      return fallback;
  }
}