import React, { useState, useEffect, useRef } from 'react';
import { Sender, ChatMessage, GeoLocation } from './types';
import MessageBubble from './components/MessageBubble';
import InputArea from './components/InputArea';
import { generateResponse } from './services/geminiService';
import { ShoppingBag, MapPin } from 'lucide-react';

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState<GeoLocation | undefined>(undefined);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial Welcome Message
  useEffect(() => {
    setMessages([
      {
        id: '1',
        sender: Sender.BOT,
        text: "Assalomu alaykum! Men Pichoq Assistantman. \n\nSizga pichoqlar, go'sht maydalagichlar va boshqa qassobchilik asboblarini topishda, narxlarini bilishda va qayerdan sotib olishni aniqlashda yordam beraman. \n\nQidirayotgan mahsulotingizning rasmini yuklang yoki nomini yozing. Men Namangan va butun O'zbekiston bo'ylab qidirib beraman.",
      },
    ]);

    // Request Geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.warn("Location permission denied or unavailable", error);
        }
      );
    }
  }, []);

  const handleSendMessage = async (text: string, image?: string) => {
    const newUserMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: Sender.USER,
      text: text,
      image: image,
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      const { text: responseText, groundingChunks } = await generateResponse(
        messages,
        text,
        image,
        location
      );

      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: Sender.BOT,
        text: responseText,
        groundingChunks: groundingChunks,
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: Sender.BOT,
        text: "Kechirasiz, xatolik yuz berdi. Iltimos, internet aloqasini tekshiring va qayta urinib ko'ring.",
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-tr from-emerald-500 to-blue-600 p-2 rounded-lg text-white">
            <ShoppingBag size={24} />
          </div>
          <div>
            <h1 className="font-bold text-slate-800 text-lg leading-tight">Pichoq Assistant</h1>
            <p className="text-xs text-slate-500">O'zbekiston bo'ylab qidiruv</p>
          </div>
        </div>
        {location && (
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">
            <MapPin size={12} />
            <span>Lokatsiya faol</span>
          </div>
        )}
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 scrollbar-hide">
        <div className="max-w-4xl mx-auto flex flex-col justify-end min-h-full">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            
            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex justify-start mb-6">
                 <div className="bg-white border border-slate-100 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms'}}></span>
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms'}}></span>
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms'}}></span>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <InputArea onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  );
}

export default App;