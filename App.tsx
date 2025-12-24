
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MIN_WORDS, REDIRECT_URL, HELPER_TEXT, PROMPT_TEXT, ERROR_TEXT } from './constants';
import { AppState, ValidationResult } from './types';

const App: React.FC = () => {
  const [intention, setIntention] = useState('');
  const [status, setStatus] = useState<AppState>(AppState.PROMPTING);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const validate = useCallback((text: string): ValidationResult => {
    const words = text.trim().split(/\s+/).filter(word => word.length > 0);
    if (words.length >= MIN_WORDS) {
      return { isValid: true, message: '' };
    }
    return { isValid: false, message: ERROR_TEXT };
  }, []);

  const validation = validate(intention);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (validation.isValid) {
      setStatus(AppState.REDIRECTING);
      
      // Fix: Access chrome via window and cast to any to satisfy TypeScript when @types/chrome is missing
      const chromeApi = (window as any).chrome;
      if (chromeApi?.storage?.local) {
        chromeApi.storage.local.set({ lastIntention: intention, timestamp: Date.now() });
      }
      
      // Immediate redirect
      window.location.href = REDIRECT_URL;
    }
  };

  if (status === AppState.REDIRECTING) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-zinc-950">
        <div className="text-zinc-500 animate-pulse text-sm">Redirecting...</div>
      </div>
    );
  }

  return (
    <main className="flex h-screen w-screen items-center justify-center bg-zinc-950 p-6 selection:bg-zinc-700 selection:text-white">
      <div className="w-full max-w-2xl text-center">
        <h1 className="mb-2 text-3xl font-light tracking-tight text-zinc-100 sm:text-4xl">
          {PROMPT_TEXT}
        </h1>
        <p className="mb-12 text-zinc-500 font-light text-sm tracking-wide">
          {HELPER_TEXT}
        </p>

        <form onSubmit={handleSubmit} className="relative group">
          <input
            ref={inputRef}
            type="text"
            value={intention}
            onChange={(e) => setIntention(e.target.value)}
            placeholder="Type your intention..."
            className="w-full bg-transparent border-b-2 border-zinc-800 pb-4 text-2xl sm:text-3xl font-light text-zinc-100 focus:border-zinc-100 outline-none transition-colors placeholder:text-zinc-800"
            autoComplete="off"
            autoFocus
          />
          
          <div className="mt-8 flex flex-col items-center gap-4">
            <button
              type="submit"
              disabled={!validation.isValid}
              className={`px-8 py-3 rounded-md text-sm font-medium tracking-widest uppercase transition-all duration-300 ${
                validation.isValid 
                ? 'bg-zinc-100 text-zinc-950 hover:bg-white cursor-pointer opacity-100' 
                : 'bg-zinc-900 text-zinc-600 cursor-not-allowed opacity-50'
              }`}
            >
              Continue
            </button>
            
            {!validation.isValid && intention.trim().length > 0 && (
              <span className="text-xs text-red-500/80 font-medium uppercase tracking-tighter">
                {validation.message}
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Subtle branding or helper hint at bottom */}
      <footer className="absolute bottom-10 left-0 w-full text-center">
        <div className="text-[10px] text-zinc-800 uppercase tracking-[0.2em]">
          Press Enter to commit
        </div>
      </footer>
    </main>
  );
};

export default App;
