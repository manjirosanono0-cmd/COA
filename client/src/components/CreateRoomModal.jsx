import { useState } from 'react';
import { X, Swords } from 'lucide-react';

export default function CreateRoomModal({ onClose, onCreate }) {
  const [name, setName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim());
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div className="card w-full max-w-sm p-6 mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Swords className="w-5 h-5 text-neon-cyan" />
            <h2 className="font-bold text-surface-100">Raum erstellen</h2>
          </div>
          <button onClick={onClose} className="text-surface-400 hover:text-surface-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name des Spielraums"
            className="w-full"
            maxLength={50}
            autoFocus
          />

          <div className="flex gap-2 justify-end">
            <button type="button" onClick={onClose} className="btn-ghost text-sm">
              Abbrechen
            </button>
            <button type="submit" className="btn-primary text-sm">
              Erstellen
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
