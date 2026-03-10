"use client";

import { useChat } from 'ai/react';
import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Subtle wavy pattern based on Stripe's assistant background
const WavePattern = () => (
   <div className="absolute top-0 left-0 w-full h-[400px] overflow-hidden pointer-events-none opacity-40 z-0 select-none">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
         <defs>
            <pattern id="wavePattern" x="0" y="0" width="120" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-5)">
               <path d="M0 20 Q 30 5 60 20 T 120 20" fill="none" stroke="#E5E7EB" strokeWidth="1" />
               <path d="M0 30 Q 30 15 60 30 T 120 30" fill="none" stroke="#E5E7EB" strokeWidth="1" />
               <path d="M0 40 Q 30 25 60 40 T 120 40" fill="none" stroke="#E5E7EB" strokeWidth="1" />
               <path d="M0 10 Q 30 -5 60 10 T 120 10" fill="none" stroke="#E5E7EB" strokeWidth="1" />
            </pattern>
         </defs>
         <rect width="100%" height="100%" fill="url(#wavePattern)" />
      </svg>
   </div>
);

export default function ChatbotUI() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, error } = useChat({
    api: '/api/chat',
    onError: (e) => console.error("Chat error:", e)
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex flex-col h-full w-full bg-white relative font-sans text-gray-900 group">
      
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100/80 z-10 bg-white/90 backdrop-blur-sm sticky top-0">
        <div className="flex items-center gap-2.5">
          {/* Custom Sparkle Icon mimicking Assistant */}
          <div className="text-indigo-500">
             <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M11 2L11.5 8.5L18 9L11.5 9.5L11 16L10.5 9.5L4 9L10.5 8.5L11 2Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M19 15L19.25 18.25L22.5 18.5L19.25 18.75L19 22L18.75 18.75L15.5 18.5L18.75 18.25L19 15Z" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
             </svg>
          </div>
          <span className="font-[600] text-[15px] tracking-tight text-gray-900">ProQyz Copilot</span>
        </div>
        <div className="flex items-center gap-3 text-gray-500">
          <button className="hover:text-gray-800 transition rounded-md p-1 hover:bg-gray-100">
             <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" /></svg>
          </button>
          <button className="hover:text-gray-800 transition rounded-md p-1 hover:bg-gray-100">
             <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </button>
          <button className="hover:text-gray-800 transition rounded-md p-1 hover:bg-gray-100">
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      </div>

      <WavePattern />

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6 z-10 custom-scrollbar">
        
        {/* Intro */}
        {messages.length === 0 && (
          <div className="text-[15px] leading-relaxed text-[#0F172A] pt-2 font-normal space-y-4">
             <div>
               <p className="font-semibold text-[16px] text-gray-900 mb-1.5">ProQyz Copilot</p>
               <p className="text-[#374151] leading-[1.7]">Welcome to the ProQyz AI Help Center, designed to answer your questions quickly and efficiently. ProQyz Copilot is trained on our official documentation, but as with any AI system, it may occasionally make mistakes.</p>
             </div>
             <div className="space-y-2 pt-1">
               <a href="https://docs.spacetree.org/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[13.5px] text-gray-700 hover:text-gray-900 transition font-medium group">
                 <span className="text-base">📚</span>
                 <span className="underline underline-offset-2 decoration-gray-300 group-hover:decoration-gray-500 transition">View Documentation</span>
               </a>
               <a href="https://support.spacetree.org/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[13.5px] text-gray-700 hover:text-gray-900 transition font-medium group">
                 <span className="text-base">🎫</span>
                 <span className="underline underline-offset-2 decoration-gray-300 group-hover:decoration-gray-500 transition">Submit a Support Ticket</span>
               </a>
             </div>
          </div>
        )}

        {messages.map((m) => {
          let mainContent = m.content;
          let sourcesText = "";
          let sourceLines: string[] = [];

          if (m.role === 'assistant') {
             const parts = m.content.split('---SOURCES---');
             if (parts.length > 1) {
                 mainContent = parts[0].trim();
                 sourcesText = parts.slice(1).join('---SOURCES---').trim();
                 sourceLines = sourcesText.split('\n').filter(line => line.trim().match(/^[-*]\s/));
             }
          }

          return (
          <div key={m.id} className={`flex w-full ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[90%] text-[14.5px] leading-[1.65] ${
                m.role === 'user' 
                  ? 'bg-[#EEF2F6] text-[#111827] px-[18px] py-[10px] rounded-[18px] font-medium' 
                  : 'text-[#1F2937] px-1 font-normal'
              }`}
            >
               {m.role === 'user' ? (
                  <div className="whitespace-pre-wrap break-words">{mainContent}</div>
               ) : (
                  <div className="flex flex-col w-full">
                    <div className="prose prose-sm prose-slate max-w-none text-[14.5px] leading-[1.65]">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                         {mainContent}
                      </ReactMarkdown>
                    </div>
                    
                    {/* View Sources Accordion */}
                    {sourceLines.length > 0 && (
                      <details className="mt-4 pt-3 group [&_summary::-webkit-details-marker]:hidden">
                        <summary className="text-[13px] font-medium text-gray-900 flex items-center gap-1.5 cursor-pointer select-none list-none outline-none">
                           <svg className="w-3 h-3 text-gray-500 transition-transform group-open:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                           View {sourceLines.length} {sourceLines.length === 1 ? 'source' : 'sources'}
                        </summary>
                        <div className="mt-3 pl-1 flex flex-col gap-1.5">
                           <ReactMarkdown 
                             remarkPlugins={[remarkGfm]}
                             components={{
                               ul: ({node, ...props}) => <ul {...props} className="space-y-1.5 list-none p-0 m-0" />,
                               li: ({node, ...props}) => <li {...props} className="flex items-start text-[13px] before:content-[''] before:w-1.5 before:h-1.5 before:bg-gray-300 before:rounded-full before:mt-2 before:mr-2.5 before:flex-shrink-0" />,
                               a: ({node, ...props}) => <a {...props} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-gray-900 underline underline-offset-2 decoration-gray-300 hover:decoration-gray-500 transition font-medium" />
                             }}
                           >
                              {sourcesText}
                           </ReactMarkdown>
                        </div>
                      </details>
                    )}
                  </div>
               )}
            </div>
          </div>
          );
        })}
        
        {isLoading && (
            <div className="flex w-full justify-start text-[14px] px-1 text-gray-500 font-medium">
               <span className="relative flex h-3 w-3 mr-2 self-center">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                 <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
               </span>
               Generating response...
            </div>
        )}

        {error && (
            <div className="flex w-full justify-center">
                <div className="text-red-500 text-sm bg-red-50 px-4 py-2 rounded-lg border border-red-100">
                    Something went wrong. Please try again.
                </div>
            </div>
        )}
        <div ref={messagesEndRef} className="h-2" />
      </div>

      {/* Input Area */}
      <div className="px-5 pt-3 pb-6 z-10 bg-white shadow-[0_-10px_20px_-10px_rgba(255,255,255,0.9)]">
        <div className="relative">
          <form onSubmit={handleSubmit} className="relative flex items-end bg-[#F3F4F6] rounded-xl border border-transparent focus-within:ring-[3px] focus-within:ring-indigo-100 focus-within:border-indigo-400 focus-within:bg-white transition-all overflow-hidden p-1">
            <textarea
              className="w-full bg-transparent text-[#111827] placeholder:text-[#6B7280] text-[15px] font-medium resize-none overflow-hidden pl-3 pr-10 py-3.5 min-h-[52px] max-h-[150px] focus:outline-none"
              value={input}
              placeholder="Ask a question"
              onChange={handleInputChange}
              rows={1}
              onKeyDown={(e) => {
                 if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (input.trim() && !isLoading) {
                       handleSubmit(e as any);
                    }
                 }
              }}
            />
            <button
               type="submit"
               disabled={isLoading || !input.trim()}
               className="absolute right-2.5 bottom-2.5 p-1.5 text-gray-400 bg-white rounded-full hover:text-gray-700 hover:shadow-sm transition-all disabled:opacity-0 disabled:pointer-events-none group"
            >
               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
            </button>
          </form>
        </div>
        <div className="text-center mt-3.5">
             <span className="text-[12.5px] text-[#6B7280] font-medium tracking-tight">AI may make mistakes. Verify important information.</span>
        </div>
      </div>
    </div>
  );
}
