import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { KeyRound, Lock, AlertCircle, Zap } from 'lucide-react';

interface EntryGateProps {
  onVerified: () => void;
}

export const EntryGate: React.FC<EntryGateProps> = ({ onVerified }) => {
  const { accessConfig, settings } = useApp();
  const [loginCodeInput, setLoginCodeInput] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCodeError(null);

    if (loginCodeInput.trim() !== accessConfig.entryLoginCode) {
      setCodeError('Invalid Entry Login Code. Please try again.');
      return;
    }

    onVerified();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 engineering-grid bg-slate-950">
      <div className="glass-card rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-700 space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
          <div className="p-2.5 rounded-xl bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-black text-white tracking-tight">
              {settings.projectTitle || '30MW POWER PLANT'}
            </h1>
            <p className="text-[11px] text-slate-400">
              Security Gate • Entry Login Code Required
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span>Entry Login Code</span>
            </label>
            <input
              type="password"
              required
              autoFocus
              value={loginCodeInput}
              onChange={e => {
                setLoginCodeInput(e.target.value);
                if (codeError) setCodeError(null);
              }}
              placeholder="Enter dashboard entry login code..."
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none rounded-xl text-sm text-white font-mono tracking-wider"
            />
          </div>

          {codeError && (
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{codeError}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm transition-all shadow-lg shadow-amber-500/20"
          >
            <Lock className="w-4 h-4" />
            <span>Enter Dashboard</span>
          </button>
        </form>
      </div>
    </div>
  );
};
