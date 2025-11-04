'use client'
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, RefreshCw, AlertCircle, X, Bot } from 'lucide-react';
import { useChat } from '@/app/hooks/useChat';
import { HealthStatus } from '@/app/components/HealthStatus';
import { ChatMessage } from '@/app/components/ChatMessage';
import { ChatInput } from '@/app/components/ChatInput';

export default function ChatInterface() {
  const { messages, isTyping, error, sendMessage, clearError, resetChat } = useChat();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isTyping) return;

    const message = inputValue.trim();
    setInputValue('');
    await sendMessage(message);
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to clear the entire conversation? This cannot be undone.')) {
      resetChat();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 px-4 lg:px-6 py-4">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Health Assistant</h1>
              <p className="text-sm text-gray-600">Your conversation is automatically saved</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <HealthStatus />
            {messages.length > 0 && (
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200"
                title="Clear conversation"
              >
                <RefreshCw className="w-4 h-4" />
                Clear Chat
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mx-3 lg:mx-6 mt-3 lg:mt-4 animate-slide-down">
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 lg:p-4 max-w-6xl mx-auto">
            <div className="flex justify-between items-start gap-3">
              <div className="flex gap-2 lg:gap-3 min-w-0">
                <AlertCircle className="w-4 h-4 lg:w-5 lg:h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-semibold text-red-900">Error</h4>
                  <p className="text-sm text-red-800 mt-1 break-words">{error}</p>
                </div>
              </div>
              <button
                onClick={clearError}
                className="text-red-500 hover:text-red-700 transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4 lg:w-5 lg:h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-4 lg:px-6 py-4 lg:py-6">
        <div className="max-w-4xl mx-auto space-y-3 lg:space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-8 lg:py-20 animate-fade-in">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 lg:p-12 max-w-2xl mx-auto">
                <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gray-800 rounded-lg flex items-center justify-center mx-auto mb-4 lg:mb-6">
                  <Bot className="w-6 h-6 lg:w-9 lg:h-9 text-white" />
                </div>
                <h3 className="text-xl lg:text-2xl font-semibold text-gray-900 mb-3">Welcome to Health Assistant</h3>
                <p className="text-gray-600 mb-6 lg:mb-8 max-w-lg mx-auto text-sm lg:text-base">
                  Start a conversation about health topics. Your chat will be automatically saved and restored when you return.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4 max-w-xl mx-auto text-left">
                  <div className="bg-gray-50 rounded-lg p-3 lg:p-4 border border-gray-200">
                    <p className="text-sm font-semibold text-gray-900 mb-1">Medications & Treatments</p>
                    <p className="text-xs text-gray-600">Drug information and interactions</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 lg:p-4 border border-gray-200">
                    <p className="text-sm font-semibold text-gray-900 mb-1">Symptom Analysis</p>
                    <p className="text-xs text-gray-600">Understanding health indicators</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 lg:p-4 border border-gray-200">
                    <p className="text-sm font-semibold text-gray-900 mb-1">Preventive Care</p>
                    <p className="text-xs text-gray-600">Wellness and lifestyle guidance</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 lg:p-4 border border-gray-200">
                    <p className="text-sm font-semibold text-gray-900 mb-1">Mental Wellness</p>
                    <p className="text-xs text-gray-600">Emotional health support</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}

          {isTyping && (
            <div className="flex justify-start animate-fade-in">
              <div className="flex gap-2 sm:gap-3 max-w-full sm:max-w-[85%] md:max-w-[75%]">
                <div className="flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center">
                  <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                </div>
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 px-3 py-2 sm:px-4 sm:py-3">
                  <div className="flex space-x-1 sm:space-x-2">
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 bg-white px-3 sm:px-4 lg:px-6 py-3 lg:py-4">
        <div className="max-w-4xl mx-auto">
          <ChatInput
            value={inputValue}
            onChange={setInputValue}
            onSubmit={handleSendMessage}
            disabled={isTyping}
          />
          <p className="text-xs text-gray-500 text-center mt-2 lg:mt-3 px-2">
            Your conversation is automatically saved in your browser
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes slide-down {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
        .animate-slide-down {
          animation: slide-down 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}