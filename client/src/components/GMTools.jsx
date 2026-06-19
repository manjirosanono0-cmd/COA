import { Users, Eye, Shield, Settings } from 'lucide-react';

export default function GMTools({ roomId, players }) {
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="p-3 border-b border-surface-700 bg-surface-800/50 shrink-0">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-neon-crimson" />
          <span className="text-xs font-bold text-surface-200 uppercase tracking-wider">GM-Tools</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        <section>
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-3.5 h-3.5 text-neon-cyan" />
            <span className="text-xs font-semibold text-surface-300 uppercase tracking-wider">Spieler</span>
          </div>
          <div className="space-y-1">
            {players.length === 0 && (
              <p className="text-xs text-surface-500 italic">Keine Spieler verbunden</p>
            )}
            {players.map((p) => (
              <div key={p.id} className="flex items-center gap-2 text-xs text-surface-300 bg-surface-800 rounded px-2 py-1.5">
                <div className={`w-2 h-2 rounded-full ${p.role === 'gm' ? 'bg-neon-crimson' : 'bg-neon-cyan'}`} />
                <span>{p.displayName}</span>
                <span className="text-[10px] text-surface-500 ml-auto uppercase">{p.role}</span>
              </div>
            ))}
          </div>
        </section>

        {players.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-3.5 h-3.5 text-neon-cyan" />
              <span className="text-xs font-semibold text-surface-300 uppercase tracking-wider">Charaktere</span>
            </div>
            {players
              .filter((p) => p.role === 'player')
              .map((p) => (
                <div key={p.id} className="text-xs text-surface-400 bg-surface-800 rounded px-2 py-1.5 mb-1">
                  <span className="text-surface-300">{p.displayName}</span>
                  <button className="ml-2 text-neon-cyan/60 hover:text-neon-cyan">Ansehen</button>
                </div>
              ))}
          </section>
        )}

        <section>
          <div className="flex items-center gap-2 mb-2">
            <Settings className="w-3.5 h-3.5 text-surface-500" />
            <span className="text-xs font-semibold text-surface-300 uppercase tracking-wider">Raum</span>
          </div>
          <div className="text-xs text-surface-500 bg-surface-800 rounded px-2 py-1.5">
            Code: <span className="text-neon-cyan font-bold">{roomId}</span>
          </div>
        </section>
      </div>
    </div>
  );
}
