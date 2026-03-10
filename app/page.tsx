import ChatbotUI from './components/ChatbotUI';

export default function Home() {
  return (
    <main className="min-h-screen bg-white flex flex-col md:flex-row p-4 md:p-8 justify-center lg:justify-end lg:pr-16 relative">

      {/* Background ambient pattern (optional) */}
      <div className="absolute inset-0 bg-slate-50/50 -z-10 pointer-events-none" />

      {/* Main Content Area (Left Side) */}
      <div className="hidden lg:flex flex-col flex-1 max-w-2xl px-8 py-12 justify-center">
        <h1 className="text-4xl font-semibold tracking-tight text-gray-900 mb-4">
          ProQyz Copilot
        </h1>
        <p className="text-gray-500 text-lg leading-relaxed max-w-lg mb-8">
          Welcome to the ProQyz AI Help Center, designed to answer your questions quickly and efficiently. Trained on our official documentation.
        </p>
        <div className="flex flex-col gap-3">
          <a href="https://docs.spacetree.org/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition group w-fit">
            <span>📚</span>
            <span className="underline underline-offset-2 decoration-gray-300 group-hover:decoration-gray-500 transition">ProQyz Documentation</span>
          </a>
          <a href="https://support.spacetree.org/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition group w-fit">
            <span>🎫</span>
            <span className="underline underline-offset-2 decoration-gray-300 group-hover:decoration-gray-500 transition">Submit a Support Ticket</span>
          </a>
        </div>
      </div>

      {/* Chatbot Panel (Right Side, mimicking Stripe docs assistant) */}
      <div className="w-full max-w-[420px] h-[800px] max-h-[85vh] bg-white rounded-2xl shadow-[0_12px_40px_-12px_rgba(0,0,0,0.12)] border border-gray-200 overflow-hidden flex flex-col self-center lg:self-auto shrink-0 z-10">
        <ChatbotUI />
      </div>

    </main>
  );
}
