import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col font-sans selection:bg-cyan-500/30">
      {/* Header */}
      <header className="w-full py-6 text-center z-10 relative">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-cyan-400 animate-gradient-x drop-shadow-[0_0_10px_rgba(217,70,239,0.5)]">
          Neon Beats
        </h1>
        <p className="text-gray-500 font-mono text-xs md:text-sm mt-2 tracking-widest uppercase">
          Synthesize your high score
        </p>
      </header>

      {/* Main Game Area */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10 pb-24">
        {/* Background ambient glows */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-fuchsia-500/10 rounded-full blur-[100px] pointer-events-none" />
        
        <SnakeGame />
      </main>

      {/* Fixed Bottom Music Player */}
      <div className="fixed bottom-0 left-0 w-full z-50">
        <MusicPlayer />
      </div>
    </div>
  );
}
