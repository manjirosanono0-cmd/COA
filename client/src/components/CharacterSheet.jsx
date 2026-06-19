import { useState, useEffect } from 'react';
import { User, Shield, Zap, Brain, Heart, Skull, Sparkles, Crosshair } from 'lucide-react';

const ATTRIBUTE_LABELS = {
  strength: { icon: Zap, label: 'Kraft', physical: 'Physisch', mental: 'Mental', mystical: 'Mystisch' },
  dexterity: { icon: Crosshair, label: 'Geschick', physical: 'Physisch', mental: 'Mental', mystical: 'Mystisch' },
  resilience: { icon: Shield, label: 'Resistenz', physical: 'Physisch', mental: 'Mental', mystical: 'Mystisch' },
};

const SUB_ICONS = { physical: Skull, mental: Brain, mystical: Sparkles };

const BASE_STATS = {
  strength: { physical: 8, mental: 8, mystical: 8 },
  dexterity: { physical: 8, mental: 8, mystical: 8 },
  resilience: { physical: 8, mental: 8, mystical: 8 },
};

export default function CharacterSheet({ character, onUpdate, onRoll }) {
  const [name, setName] = useState(character?.name || '');
  const [attrs, setAttrs] = useState(character?.attributes || BASE_STATS);
  const [pool, setPool] = useState(27);
  const INITIAL_POOL = 27;

  useEffect(() => {
    if (character) {
      setName(character.name || '');
      setAttrs(character.attributes || BASE_STATS);
    }
  }, [character]);

  useEffect(() => {
    const used = Object.values(attrs).reduce((sum, cat) => {
      return sum + Object.values(cat).reduce((s, v) => s + Math.max(0, v - 8), 0);
    }, 0);
    setPool(INITIAL_POOL - used);
  }, [attrs]);

  const handleStatChange = (category, sub, delta) => {
    const current = attrs[category][sub];
    const newVal = current + delta;
    if (newVal < 3 || newVal > 20) return;

    const cost = delta > 0 ? (current >= 8 ? current - 6 : 1) : 0;
    if (delta > 0 && pool - cost < 0) return;

    setAttrs((prev) => ({
      ...prev,
      [category]: { ...prev[category], [sub]: newVal },
    }));
  };

  const calcMod = (val) => Math.floor((val - 10) / 2);

  const handleBlur = () => {
    if (!character) {
      onUpdate({ name, attributes: attrs, userId: '', roomId: '' });
    }
  };

  useEffect(() => {
    if (character) {
      onUpdate({ ...character, name, attributes: attrs });
    }
  }, [name, attrs]);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="p-3 border-b border-surface-700 bg-surface-800/50 shrink-0">
        <div className="flex items-center gap-2 mb-2">
          <User className="w-4 h-4 text-neon-cyan" />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={handleBlur}
            placeholder="Charaktername"
            className="flex-1 bg-transparent border-none text-surface-100 font-bold focus:outline-none p-0 text-sm"
          />
        </div>
        <div className="text-xs text-surface-400">
          Attributspool: <span className={pool < 0 ? 'text-neon-crimson' : 'text-neon-cyan'}>{pool}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {Object.entries(ATTRIBUTE_LABELS).map(([key, meta]) => {
          const Icon = meta.icon;
          return (
            <div key={key} className="card p-3">
              <div className="flex items-center gap-2 mb-2">
                <Icon className="w-4 h-4 text-neon-cyan" />
                <span className="text-xs font-bold text-surface-200 uppercase tracking-wider">{meta.label}</span>
                <span className="ml-auto text-xs text-surface-400">
                  Mod: {calcMod(Object.values(attrs[key]).reduce((a, b) => a + b, 0) / 3) >= 0 ? '+' : ''}
                  {calcMod(Object.values(attrs[key]).reduce((a, b) => a + b, 0) / 3)}
                </span>
              </div>
              {Object.entries(attrs[key]).map(([sub, val]) => {
                const SubIcon = SUB_ICONS[sub];
                const mod = calcMod(val);
                const label = meta[sub];
                return (
                  <div key={sub} className="flex items-center gap-2 py-1 group">
                    <SubIcon className="w-3 h-3 text-surface-500" />
                    <span className="text-xs text-surface-400 w-14">{label}</span>
                    <button
                      onClick={() => handleStatChange(key, sub, -1)}
                      className="w-5 h-5 flex items-center justify-center rounded text-surface-500 hover:text-neon-crimson hover:bg-neon-crimson/10 text-xs"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-sm font-bold text-surface-100">{val}</span>
                    <button
                      onClick={() => handleStatChange(key, sub, 1)}
                      className="w-5 h-5 flex items-center justify-center rounded text-surface-500 hover:text-neon-cyan hover:bg-neon-cyan/10 text-xs"
                    >
                      +
                    </button>
                    <span className="text-xs text-surface-500 ml-1">
                      ({mod >= 0 ? '+' : ''}{mod})
                    </span>
                    <button
                      onClick={() => onRoll(`1d20+${mod}`, [Math.ceil(Math.random() * 20)], Math.ceil(Math.random() * 20) + mod)}
                      className="ml-auto opacity-0 group-hover:opacity-100 btn-ghost p-1 text-xs"
                      title={`Würfle 1d20${mod >= 0 ? '+' : ''}${mod}`}
                    >
                      🎲
                    </button>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
