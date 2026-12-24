import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, KeyRound, Save, Eye, EyeOff, ShieldCheck } from 'lucide-react';

interface EntryCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EntryCodeModal: React.FC<EntryCodeModalProps> = ({ isOpen, onClose }) => {
  const { accessConfig, updateAccessConfig, isStaff, showToast } = useApp();
  const [newCode, setNewCode] = useState(accessConfig.entryLoginCode);
  const [siteKey, setSiteKey] = useState(accessConfig.turnstileSiteKey || '');
  const [showCode, setShowCode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setNewCode(accessConfig.entryLoginCode);
      setSiteKey(accessConfig.turnstileSiteKey || '');
    }
  }, [isOpen, accessConfig]);

  if (!isOpen || !isStaff) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) {
      showToast('Entry Login Code cannot be empty.', 'warning');
      return;
    }
    setIsSaving(true);
    try {
      const ok = await updateAccessConfig({
        entryLoginCode: newCode.trim(),
        turnstileSiteKey: siteKey.trim() || undefined
      });
      if (ok) onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="glass-card rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-700 text-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-400" />
            <span>Entry Login Code &amp; Verification</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
              Dashboard Entry Login Code (All Users) *
            </label>
            <div className="relative">
              <input
                type={showCode ? 'text' : 'password'}
                required
                value={newCode}
                onChange={e => setNewCode(e.target.value)}
                placeholder="Enter new entry login code"
                className="w-full pl-3 pr-10 py-2 bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none rounded-lg text-white font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setShowCode(v => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                title={showCode ? 'Hide code' : 'Show code'}
              >
                {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {accessConfig.updatedBy && (
              <p className="text-[10px] text-slate-500 mt-1">
                Last updated by {accessConfig.updatedBy}
              </p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Cloudflare Turnstile Site Key</span>
            </label>
            <input
              type="text"
              value={siteKey}
              onChange={e => setSiteKey(e.target.value)}
              placeholder="1x00000000000000000000AA"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 focus:border-emerald-400 focus:outline-none rounded-lg text-slate-200 font-mono text-[11px]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : 'Save Code'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
