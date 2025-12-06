import React from 'react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage, Sender, GroundingChunk } from '../types';
import { Bot, User, MapPin, Link as LinkIcon, AlertCircle } from 'lucide-react';

interface MessageBubbleProps {
  message: ChatMessage;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === Sender.USER;

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${isUser ? 'bg-blue-600' : 'bg-emerald-600'} text-white shadow-md`}>
          {isUser ? <User size={20} /> : <Bot size={20} />}
        </div>

        {/* Content Bubble */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div
            className={`px-5 py-3.5 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed overflow-hidden
              ${isUser 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : message.isError 
                  ? 'bg-red-50 border border-red-200 text-red-800 rounded-tl-none'
                  : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none'
              }
            `}
          >
            {/* Attached Image */}
            {message.image && (
              <div className="mb-3">
                <img 
                  src={`data:image/jpeg;base64,${message.image}`} 
                  alt="Uploaded content" 
                  className="max-w-full h-auto rounded-lg border border-white/20 max-h-64 object-cover"
                />
              </div>
            )}

            {/* Text Content */}
            <div className={`prose ${isUser ? 'prose-invert' : 'prose-slate'} max-w-none`}>
               {message.isError ? (
                 <div className="flex items-center gap-2">
                   <AlertCircle size={16} />
                   <span>{message.text}</span>
                 </div>
               ) : (
                 <ReactMarkdown>{message.text}</ReactMarkdown>
               )}
            </div>
          </div>

          {/* Grounding Sources (Search & Maps) */}
          {!isUser && message.groundingChunks && message.groundingChunks.length > 0 && (
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-2xl">
              {message.groundingChunks.map((chunk, idx) => {
                if (chunk.web) {
                  return (
                    <a 
                      key={idx} 
                      href={chunk.web.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 p-2 bg-white border border-slate-200 rounded-lg text-xs text-blue-600 hover:bg-slate-50 transition-colors shadow-sm"
                    >
                      <div className="bg-blue-100 p-1.5 rounded-md">
                        <LinkIcon size={14} />
                      </div>
                      <span className="truncate font-medium">{chunk.web.title}</span>
                    </a>
                  );
                }
                if (chunk.maps) {
                  return (
                    <a 
                      key={idx} 
                      href={chunk.maps.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 p-2 bg-white border border-slate-200 rounded-lg text-xs text-emerald-600 hover:bg-slate-50 transition-colors shadow-sm"
                    >
                       <div className="bg-emerald-100 p-1.5 rounded-md">
                        <MapPin size={14} />
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="truncate font-bold">{chunk.maps.title}</span>
                        <span className="truncate text-slate-500 text-[10px]">Google Maps</span>
                      </div>
                    </a>
                  );
                }
                return null;
              })}
            </div>
          )}
          
          {/* Timestamp or Status */}
          <span className="text-[10px] text-slate-400 mt-1 px-1">
            {isUser ? 'Siz' : 'Pichoq Assistant'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;