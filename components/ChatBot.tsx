
import React, { useState, useRef, useEffect } from 'react';
import { createAgriChat } from '../services/geminiService';
import { ChatMessage, GroundingLink } from '../types';
import { GenerateContentResponse } from '@google/genai';

interface ChatBotProps {
  isOpen: boolean;
  onClose: () => void;
}

const ChatBot: React.FC<ChatBotProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hello! I am GUenARK Pro. I use a high thinking budget to analyze complex agronomic patterns. How can I assist you?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chatRef.current && isOpen) {
      chatRef.current = createAgriChat();
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const stream = await chatRef.current.sendMessageStream({ message: input });
      let fullText = '';
      
      setMessages(prev => [...prev, { role: 'model', text: '', isThinking: true }]);

      for await (const chunk of stream) {
        const responseChunk = chunk as GenerateContentResponse;
        fullText += responseChunk.text || '';
        setMessages(prev => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          if (last.role === 'model') {
            last.text = fullText;
            last.isThinking = false;
          }
          return updated;
        });
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: 'The reasoning engine encountered an issue. Re-initializing...' }]);
      chatRef.current = createAgriChat();
    } finally {
      setIsTyping(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-4">
      <div className="bg-[#161b22] w-full max-w-lg h-[80vh] rounded-3xl border border-gray-800 flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 duration-300">
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-900/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center shadow-[0_0_15px_#10b981]">
              <i className="fa-solid fa-brain text-white text-xs"></i>
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">GUenARK Pro</h3>
              <p className="text-[10px] text-emerald-500 uppercase font-bold tracking-tighter">32k Thinking Budget Active</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-white/5 flex items-center justify-center text-gray-500 hover:text-white transition-colors">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-4 rounded-2xl text-xs leading-relaxed ${
                m.role === 'user' 
                  ? 'bg-emerald-600 text-white rounded-tr-none shadow-lg' 
                  : 'bg-gray-800 text-gray-200 rounded-tl-none border border-gray-700'
              }`}>
                {m.isThinking && (
                  <div className="flex items-center gap-2 mb-2 text-emerald-400 font-bold animate-pulse">
                    <i className="fa-solid fa-microchip-ai animate-spin"></i>
                    Reasoning...
                  </div>
                )}
                {m.text || (m.isThinking ? "Consulting agronomy models..." : "")}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-gray-900/50 border-t border-gray-800">
          <div className="flex gap-2">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask GUenARK Pro anything..."
              className="flex-1 bg-gray-800 border border-gray-700 rounded-2xl px-4 py-3 text-xs focus:outline-none focus:border-emerald-500 text-white transition-colors"
            />
            <button 
              onClick={handleSend}
              disabled={isTyping || !input.trim()}
              className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg disabled:opacity-50 transition-transform active:scale-90"
            >
              <i className={`fa-solid ${isTyping ? 'fa-spinner animate-spin' : 'fa-paper-plane'}`}></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;
