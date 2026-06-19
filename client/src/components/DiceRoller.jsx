import { useState } from 'react';
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, Plus, Minus, Send } from 'lucide-react';

const PRESETS = [
  { label: 'd4', dice: 4, icon: Dice1 },
  { label: 'd6', dice: 6, icon: Dice2 },
  { label: 'd8', dice: 8, icon: Dice3 },
  { label: 'd10', dice: 10, icon: Dice4 },
  { label: 'd12', dice: 12, icon: Dice5 },
  { label: 'd20', dice: 20, icon: Dice6 },
];

function rollDie(sides) {
  return Math.floor(Math.random() * sides) + 1;
}

function rollPreset(sides, count = 1) {
  const results = [];
  for (let i = 0; i < count; i++) results.push(rollDie(sides));
  return results;
}

export default function DiceRoller({ character, onRoll }) {
  const [customCount, setCustomCount] = useState(1);
  const [customSides, setCustomSides] = useState(20);
  const [customMod, setCustomMod] = useState(0);

  const handlePreset = (sides) => {
    const count = 1;
    const results = rollPreset(sides, count);
    const total = results.reduce((a, b) => a + b, 0);
    const formula = `${count}d${sides}`;
    onRoll(formula, results, total);
  };

  const handleCustom = () => {
    if (customSides < 1) return;
    const results = rollPreset(customSides, customCount);
    const subtotal = results.reduce((a, b) => a + b, 0);
    const total = subtotal + customMod;
    const formula = `${customCount}d${customSides}${customMod >= 0 ? '+' : ''}${customMod}`;
    onRoll(formula, results, total);
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-1">
        {PRESETS.map(({ label, dice, icon: Icon }) => (
          <button
            key={label}
            onClick={() => handlePreset(dice)}
            className="w-8 h-8 flex items-center justify-center rounded bg-surface-800 border border-surface-600
                       hover:bg-surface-700 hover:border-neon-cyan/50 active:scale-95 transition-all text-xs text-surface-300"
            title={`1${label}`}
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1 ml-2 border-l border-surface-700 pl-2">
        <button
          onClick={() => setCustomCount(Math.max(1, customCount - 1))}
          className="w-6 h-6 flex items-center justify-center rounded text-surface-400 hover:text-surface-200"
        >
          <Minus className="w-3 h-3" />
        </button>
        <input
          type="number"
          min={1}
          max={100}
          value={customCount}
          onChange={(e) => setCustomCount(Math.max(1, parseInt(e.target.value) || 1))}
          className="w-8 h-6 text-center text-xs bg-surface-800 border border-surface-600 rounded p-0"
        />
        <button
          onClick={() => setCustomCount(Math.min(100, customCount + 1))}
          className="w-6 h-6 flex items-center justify-center rounded text-surface-400 hover:text-surface-200"
        >
          <Plus className="w-3 h-3" />
        </button>
        <span className="text-surface-400 text-xs">d</span>
        <input
          type="number"
          min={1}
          max={1000}
          value={customSides}
          onChange={(e) => setCustomSides(Math.max(1, parseInt(e.target.value) || 1))}
          className="w-12 h-6 text-center text-xs bg-surface-800 border border-surface-600 rounded p-0"
        />
        <span className="text-surface-400 text-xs">+</span>
        <input
          type="number"
          value={customMod}
          onChange={(e) => setCustomMod(parseInt(e.target.value) || 0)}
          className="w-10 h-6 text-center text-xs bg-surface-800 border border-surface-600 rounded p-0"
        />
        <button
          onClick={handleCustom}
          className="w-7 h-7 flex items-center justify-center rounded bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30
                     hover:bg-neon-cyan/20 active:scale-95 transition-all"
          title="Würfeln"
        >
          <Send className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
