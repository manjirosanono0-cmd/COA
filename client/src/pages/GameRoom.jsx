import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import { useWebRTC } from '../hooks/useWebRTC';
import CharacterSheet from '../components/CharacterSheet';
import Chat from '../components/Chat';
import VoiceChat from '../components/VoiceChat';
import DiceRoller from '../components/DiceRoller';
import GMTools from '../components/GMTools';
import { ArrowLeft, Users, Swords } from 'lucide-react';
import toast from 'react-hot-toast';

export default function GameRoom() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const { socket, emit, on, off } = useSocket();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState([]);
  const [role, setRole] = useState(null);
  const [showRoleSelect, setShowRoleSelect] = useState(true);
  const [messages, setMessages] = useState([]);
  const [character, setCharacter] = useState(null);

  const roomActive = !!room;

  const voice = useWebRTC({ socket, roomId, isActive: roomActive });

  useEffect(() => {
    if (!socket) return;

    const unsubMessage = on('chat:message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });
    const unsubPlayers = on('room:players', setPlayers);
    const unsubCharacter = on('character:updated', ({ userId, character: c }) => {
      if (userId === user?.id) setCharacter(c);
    });

    return () => {
      if (typeof unsubMessage === 'function') unsubMessage();
      if (typeof unsubPlayers === 'function') unsubPlayers();
      if (typeof unsubCharacter === 'function') unsubCharacter();
    };
  }, [socket, on, user?.id]);

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole);
    setShowRoleSelect(false);
    emit('room:join', { roomId, role: selectedRole }, (err, data) => {
      if (err) {
        toast.error(err === 'RAUM_NICHT_GEFUNDEN' ? 'Raum nicht gefunden' : err);
        return;
      }
      setRoom(data.room);
      setPlayers(data.players);
      toast.success(`Als ${selectedRole === 'gm' ? 'Spielleiter' : 'Spieler'} beigetreten`);

      if (selectedRole === 'player') {
        emit('character:get', { roomId }, (char) => {
          if (char) setCharacter(char);
        });
      }
    });
  };

  const handleLeave = () => {
    emit('rooms:leave', { roomId });
    navigate('/dashboard');
  };

  const handleSendMessage = useCallback((text) => {
    emit('chat:send', { roomId, text });
  }, [emit, roomId]);

  const handleRollDice = useCallback((formula, result, total) => {
    emit('dice:roll', { roomId, formula, result, total });
  }, [emit, roomId]);

  const handleCharacterUpdate = useCallback((updated) => {
    setCharacter(updated);
    emit('character:update', { roomId, character: updated });
  }, [emit, roomId]);

  if (showRoleSelect) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-950 p-4">
        <div className="card w-full max-w-md p-8 text-center">
          <Swords className="w-12 h-12 text-neon-cyan mx-auto mb-4" />
          <h2 className="text-xl font-bold text-surface-100 mb-2">Raum beitreten</h2>
          <p className="text-surface-400 text-sm mb-6">Wähle deine Rolle</p>
          <div className="space-y-3">
            <button
              onClick={() => handleRoleSelect('gm')}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2"
            >
              <Users className="w-5 h-5" /> Als Game Master beitreten
            </button>
            <button
              onClick={() => handleRoleSelect('player')}
              className="btn-ghost w-full py-3 flex items-center justify-center gap-2"
            >
              <Users className="w-5 h-5" /> Als Spieler beitreten
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-surface-950">
      <header className="border-b border-surface-700 bg-surface-900/50 backdrop-blur h-12 flex items-center px-4 shrink-0">
        <button onClick={handleLeave} className="btn-ghost p-1.5 mr-3">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <Swords className="w-5 h-5 text-neon-cyan mr-2" />
        <span className="font-bold text-surface-100">{room?.name || 'Raum'}</span>
        <span className="ml-3 text-xs text-surface-500 bg-surface-800 px-2 py-0.5 rounded">
          {room?.code}
        </span>
        <span className="ml-auto text-xs text-surface-400">
          {players.length} {players.length === 1 ? 'Spieler' : 'Spieler'}
        </span>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-80 border-r border-surface-700 bg-surface-900/30 flex flex-col shrink-0 overflow-hidden">
          {role === 'gm' ? (
            <GMTools roomId={roomId} players={players} />
          ) : (
            <CharacterSheet
              character={character}
              onUpdate={handleCharacterUpdate}
              onRoll={handleRollDice}
            />
          )}
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-hidden">
            <Chat messages={messages} onSend={handleSendMessage} userId={user?.id} />
          </div>
          <div className="border-t border-surface-700 p-2 shrink-0">
            <DiceRoller character={character} onRoll={handleRollDice} />
          </div>
        </main>

        <aside className="w-20 border-l border-surface-700 bg-surface-900/30 flex flex-col items-center py-4 gap-4 shrink-0">
          <VoiceChat {...voice} />
        </aside>
      </div>
    </div>
  );
}
