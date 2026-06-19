import { Mic, MicOff, Headphones, Volume2 } from 'lucide-react';

export default function VoiceChat({ isMicOn, isSpeaking, peers, toggleMic }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={toggleMic}
        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
          isMicOn
            ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/40 hover:bg-neon-cyan/20'
            : 'bg-neon-crimson/10 text-neon-crimson border border-neon-crimson/40 hover:bg-neon-crimson/20'
        }`}
        title={isMicOn ? 'Mikrofon stummschalten' : 'Mikrofon einschalten'}
      >
        {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
      </button>

      <div className="flex flex-col items-center gap-1">
        <Headphones className="w-4 h-4 text-surface-500" />
        <span className="text-xs text-surface-400">{peers > 0 ? `${peers}` : '--'}</span>
      </div>

      {isSpeaking && (
        <Volume2 className="w-5 h-5 text-neon-cyan animate-pulse" />
      )}
    </div>
  );
}
