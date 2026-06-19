import { useNavigate } from 'react-router-dom';
import { Swords, Users, Calendar } from 'lucide-react';

export default function RoomCard({ room }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/room/${room.id}`)}
      className="card p-4 cursor-pointer hover:border-neon-cyan/30 hover:bg-surface-800/50 transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Swords className="w-5 h-5 text-neon-cyan" />
          <h3 className="font-bold text-surface-100 text-sm">{room.name}</h3>
        </div>
        <span className="text-xs font-mono bg-surface-800 text-neon-cyan px-2 py-0.5 rounded border border-neon-cyan/20">
          {room.code}
        </span>
      </div>

      <div className="flex items-center gap-4 text-xs text-surface-500">
        <div className="flex items-center gap-1">
          <Users className="w-3.5 h-3.5" />
          <span>--</span>
        </div>
        <div className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          <span>{new Date(room.createdAt).toLocaleDateString('de-DE')}</span>
        </div>
      </div>
    </div>
  );
}
