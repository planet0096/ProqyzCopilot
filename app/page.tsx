import ChatbotUI from './components/ChatbotUI';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col items-center justify-center p-4 selection:bg-blue-500/30">
      
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-blue-900/10 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-2xl px-4 py-8 text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-2">
           <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
             Help Center
           </span>
        </h1>
        <p className="text-zinc-400 text-lg mx-auto max-w-lg leading-relaxed">
          Ask our AI assistant anything about using the platform. It's trained on our latest documentation.
        </p>
      </div>
      
      <div className="relative z-10 w-full mt-4">
        <ChatbotUI />
      </div>

    </main>
  );
}
