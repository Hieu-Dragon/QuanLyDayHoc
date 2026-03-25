import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';
import { cn } from '../../lib/utils';
import { AppData } from '../../types';
import { marked } from 'marked';

interface ChatbotProps {
  apiKey: string;
  data: AppData;
}

export const Chatbot = ({ apiKey, data }: ChatbotProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'ai', text: string}[]>([
    { role: 'ai', text: 'Xin chào! Tôi là trợ lý AI EduManager. Bạn cần tôi phân tích thông tin gì về học sinh hay trung tâm?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    if (!apiKey) {
      setMessages(prev => [...prev, { role: 'user', text: input }, { role: 'ai', text: 'Vui lòng cấu hình Gemini API Key trong phần Cài đặt trước khi chat.' }]);
      setInput('');
      return;
    }

    const userText = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setIsLoading(true);

    try {
      const genAI = new GoogleGenAI({ apiKey });
      const model = genAI.models.getGenerativeModel({ model: "gemini-3-flash-preview" }); 

      const systemPrompt = `
        Bạn là EduManager AI, trợ lý đắc lực của giáo viên và ban quản lý trung tâm.
        Dưới đây là cơ sở dữ liệu hiện tại của trung tâm (JSON):
        ${JSON.stringify(data)}
        
        Hãy dựa vào dữ liệu trên để trả lời câu hỏi của người dùng một cách chính xác, ngắn gọn và hữu ích.
        Câu hỏi của người dùng: "${userText}"
      `;

      const result = await model.generateContent(systemPrompt);
      const aiResponse = result.response.text();
      
      setMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
    } catch (error) {
      console.error("Chatbot Error:", error);
      setMessages(prev => [...prev, { role: 'ai', text: 'Lỗi rồi! Không thể kết nối với AI. Bạn thử kiểm tra lại API key hoặc kết nối mạng nhé.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-4 w-96 max-w-[calc(100vw-3rem)] h-[500px] max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="bg-primary px-4 py-3 text-white flex justify-between items-center shadow-md">
            <div className="flex items-center gap-2">
              <Bot size={20} />
              <h3 className="font-semibold text-sm">Trợ lý EduManager AI</h3>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.map((msg, i) => (
              <div key={i} className={cn("flex gap-3", msg.role === 'user' ? "flex-row-reverse" : "")}>
                <div className={cn("w-8 h-8 rounded-full flex items-center justify-center shrink-0", msg.role === 'user' ? "bg-slate-200 text-slate-600" : "bg-primary/10 text-primary")}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={cn(
                  "px-4 py-2 rounded-2xl text-sm max-w-[80%]",
                  msg.role === 'user' ? "bg-primary text-white rounded-tr-none shadow-sm" : "bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm markdown-body"
                )}>
                  {msg.role === 'ai' ? (
                    <div dangerouslySetInnerHTML={{ __html: marked(msg.text) }} />
                  ) : (
                    msg.text
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Bot size={16} />
                </div>
                <div className="px-4 py-3 bg-white border border-slate-200 text-slate-400 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary/40 animate-bounce"></span>
                  <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                  <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Hỏi AI về dữ liệu trung tâm..."
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50"
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors shadow-md disabled:opacity-50 disabled:shadow-none"
            >
              <Send size={16} className="ml-0.5" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-gradient-to-br from-primary to-secondary text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/30 hover:-translate-y-1 hover:shadow-xl transition-all"
        >
          <MessageCircle size={28} />
        </button>
      )}
    </div>
  );
};
