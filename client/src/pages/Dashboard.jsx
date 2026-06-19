import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import RoomCard from '../components/RoomCard';
import CreateRoomModal from '../components/CreateRoomModal';
import JoinRoomModal from '../components/JoinRoomModal';
import { LogOut, Plus, Key, Swords } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { socket, emit, on } = useSocket();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);

  const loadRooms = useCallback(() => {
    emit('rooms:list', (data) => setRooms(data || []));
  }, [emit]);

  useEffect(() => {
    if (!socket) return;
    loadRooms();
    const interval = setInterval(loadRooms, 5000);
    return () => clearInterval(interval);
  }, [socket, loadRooms]);

  const handleCreateRoom = (name) => {
    emit('rooms:create', { name }, (err, room) => {
      if (err) return toast.error(err);
      toast.success(`Raum "${room.name}" erstellt – Code: ${room.code}`);
      loadRooms();
      setShowCreate(false);
    });
  };

  const handleJoinRoom = (code) => {
    emit('rooms:join', { code }, (err, room) => {
      if (err) {
        if (err === 'RAUM_NICHT_GEFUNDEN') return toast.error('Raum nicht gefunden');
        if (err === 'RAUM_GESCHLOSSEN') return toast.error('Raum ist geschlossen');
        return toast.error(err);
      }
      navigate(`/room/${room.id}`);
    });
  };

  return (
    <div className="min-h-screen bg-surface-950">
      <header className="border-b border-surface-700 bg-surface-900/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Swords className="w-6 h-6 text-neon-cyan" />
            <span className="text-lg font-bold text-surface-100 tracking-wide">TTRPG</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-surface-400">{user?.displayName}</span>
            <button onClick={logout} className="btn-ghost p-2" title="Abmelden">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-surface-100">Spielräume</h2>
          <div className="flex gap-3">
            <button onClick={() => setShowJoin(true)} className="btn-ghost flex items-center gap-2">
              <Key className="w-4 h-4" /> Beitreten
            </button>
            <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" /> Erstellen
            </button>
          </div>
        </div>

        {rooms.length === 0 ? (
          <div className="text-center py-20 text-surface-500">
            <Swords className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg mb-2">Keine aktiven Spielräume</p>
            <p className="text-sm">Erstelle einen Raum oder tritt einem mit dem 6-stelligen Code bei.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} onJoin={() => navigate(`/room/${room.id}`)} />
            ))}
          </div>
        )}
      </main>

      {showCreate && (
        <CreateRoomModal
          onClose={() => setShowCreate(false)}
          onCreate={handleCreateRoom}
        />
      )}
      {showJoin && (
        <JoinRoomModal
          onClose={() => setShowJoin(false)}
          onJoin={handleJoinRoom}
        />
      )}
    </div>
  );
}
