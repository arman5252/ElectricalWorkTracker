import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, KeyRound, Lock, RefreshCw, AlertCircle, Zap } from 'lucide-react';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          callback: (token: string) => void;
          'error-callback'?: () => void;
          'expired-callback'?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

interface EntryGateProps {
  onVerified: () => void;
}

export const EntryGate: React.FC<EntryGateProps> = ({ onVerified }) => {
  const { accessConfig, settings } = useApp();
  const [loginCodeInput, setLoginCodeInput] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [widgetError, setWidgetError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  const siteKey = accessConfig.turnstileSiteKey || '0x4AAAAAAG_luyxeVUOXB5Xo';

  const renderTurnstileWidget = () => {
    if (!containerRef.current || !window.turnstile) return;
    if (widgetIdRef.current) {
      try {
        window.turnstile.remove(widgetIdRef.current);
      } catch {
        // ignore
      }
      widgetIdRef.current = null;
    }
    setTurnstileToken(null);
    setWidgetError(null);
    try {
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: 'light',
        callback: (token: string) => {
          setTurnstileToken(token);
          setWidgetError(null);
        },
        'error-callback': () => {
          setTurnstileToken(null);
          setWidgetError('Cloudflare verification failed. Please retry.');
        },
        'expired-callback': () => {
          setTurnstileToken(null);
        }
      });
    } catch {
      setWidgetError('Unable to initialize Cloudflare Turnstile.');
    }
  };

  useEffect(() => {
    let cancelled = false;

    const tryMount = () => {
      if (cancelled) return;
      if (window.turnstile) {
        renderTurnstileWidget();
      }
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src*="challenges.cloudflare.com/turnstile"]'
    );

    if (window.turnstile) {
      tryMount();
    } else if (existingScript) {
      existingScript.addEventListener('load', tryMount);
    } else {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.onload = tryMount;
      script.onerror = () => {
        if (!cancelled) {
          setWidgetError('Could not load Cloudflare Turnstile script. Check your internet connection.');
        }
      };
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
      if (existingScript) {
        existingScript.removeEventListener('load', tryMount);
      }
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
      }
    };
  }, [siteKey]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCodeError(null);

    if (!turnstileToken) {
      setCodeError('Please complete the Cloudflare human verification first.');
      return;
    }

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
              Security Gate • Human Verification &amp; Entry Login Code
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Cloudflare Human Verification */}
          <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Cloudflare Human Verification</span>
              </span>
              <button
                type="button"
                onClick={renderTurnstileWidget}
                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
                title="Reload Cloudflare widget"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reload</span>
              </button>
            </div>

            <div ref={containerRef} className="min-h-[65px] flex items-center justify-center" />

            {widgetError && (
              <div className="flex items-center gap-1.5 text-[11px] text-rose-400">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{widgetError}</span>
              </div>
            )}
          </div>

          {/* Entry Login Code */}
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
            <span>Verify &amp; Enter Dashboard</span>
          </button>
        </form>
      </div>
    </div>
  );
};
