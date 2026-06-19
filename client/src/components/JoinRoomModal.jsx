import { useState } from 'react';
import { X, Key } from 'lucide-react';

export default function JoinRoomModal({ onClose, onJoin }) {
  const [code, setCode] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (cleaned.length !== 6) return;
    onJoin(cleaned);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div className="card w-full max-w-sm p-6 mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-neon-cyan" />
            <h2 className="font-bold text-surface-100">Raum beitreten</h2>
          </div>
          <button onClick={onClose} className="text-surface-400 hover:text-surface-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-surface-400 mb-1">Raum-Code (6 Zeichen)</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 6))}
              placeholder="Z.B. ABC123"
              className="w-full text-center text-lg tracking-[0.5em] font-bold uppercase"
              maxLength={6}
              autoFocus
            />
          </div>

          <div className="flex gap-2 justify-end">
            <button type="button" onClick={onClose} className="btn-ghost text-sm">
              Abbrechen
            </button>
            <button type="submit" className="btn-primary text-sm" disabled={code.length !== 6}>
              Beitreten
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
