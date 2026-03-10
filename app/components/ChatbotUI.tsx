"use client";

import { useChat } from 'ai/react';
import { useEffect, useRef } from 'react';

export default function ChatbotUI() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, error } = useChat({
    api: '/api/chat',
    onError: (e) => {
        console.error("Chat error:", e);
    }
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex flex-col h-[600px] w-full max-w-2xl mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden font-sans">
      
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-zinc-950 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
          <div>
            <h2 className="text-zinc-100 font-medium tracking-tight">Support Assistant</h2>
            <p className="text-zinc-400 text-xs mt-0.5">Powered by RAG Knowledgebase</p>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-zinc-900/50 relative">
        {messages.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-500 space-y-4">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 opacity-50">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
            </svg>
            <p className="text-sm font-medium">How can I help you today?</p>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex w-full ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] px-5 py-3.5 rounded-2xl text-[15px] leading-relaxed relative group
                ${m.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-br-sm shadow-sm' 
                  : 'bg-zinc-800 text-zinc-200 rounded-bl-sm border border-zinc-700/50 shadow-sm'}`}
            >
              <div className="whitespace-pre-wrap breakdown-words">
                {m.content}
              </div>
              
              {/* Optional: Add timestamp or role indicator here on hover if desired */}
            </div>
          </div>
        ))}
        
        {isLoading && (
            <div className="flex w-full justify-start">
              <div className="max-w-[85%] px-5 py-4 bg-zinc-800 rounded-2xl rounded-bl-sm border border-zinc-700/50 flex items-center gap-2">
                 <div className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                 <div className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                 <div className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce"></div>
              </div>
            </div>
        )}

        {error && (
            <div className="flex w-full justify-center">
                <div className="text-red-400 text-sm bg-red-400/10 px-4 py-2 rounded-lg">
                    Something went wrong. Please try again.
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-zinc-950 border-t border-zinc-800">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            className="w-full bg-zinc-900 text-zinc-100 placeholder:text-zinc-500 rounded-xl pl-4 pr-12 py-3.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50 border border-zinc-800 transition-all"
            value={input}
            placeholder="Ask a question..."
            onChange={handleInputChange}
            disabled={isLoading}
          />
          <button
             type="submit"
             disabled={isLoading || !input.trim()}
             className="absolute right-2 p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 group-hover:translate-x-0.5 transition-transform">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
            </svg>
          </button>
        </form>
        <div className="text-center mt-3">
             <span className="text-[10px] text-zinc-600 font-medium">AI can make mistakes. Verify important information.</span>
        </div>
      </div>
    </div>
  );
}
