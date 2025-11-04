import React from 'react';
import { ChatMessage as ChatMessageType } from '@/app/types/chat';
import { User, Bot } from 'lucide-react';

interface ChatMessageProps {
  message: ChatMessageType;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
      <div className={`flex max-w-full sm:max-w-[85%] md:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'} gap-2 sm:gap-3`}>
        <div className={`flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center ${
          isUser ? 'bg-gray-700' : 'bg-gray-100 border border-gray-200'
        }`}>
          {isUser ? (
            <User className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          ) : (
            <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
          )}
        </div>
        
        <div className={`rounded-lg px-3 py-2 sm:px-4 sm:py-3 flex-1 min-w-0 ${
          isUser 
            ? 'bg-gray-800 text-white' 
            : 'bg-white text-gray-900 shadow-sm border border-gray-200'
        }`}>
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{message.content}</p>
          <span className={`text-xs mt-1 sm:mt-2 block ${isUser ? 'text-gray-400' : 'text-gray-500'}`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};