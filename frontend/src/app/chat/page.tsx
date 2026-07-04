'use client';

import React from 'react';
import ChatWindow from '@/components/ChatWindow';
import SourcePanel from '@/components/SourcePanel';
import { useChat } from '@/hooks/useChat';

export default function ChatPage() {
  const {
    messages,
    isLoading,
    selectedSources,
    setSelectedSources,
    sendMessage,
    clearChat,
  } = useChat();

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Middle main chat arena */}
      <ChatWindow
        messages={messages}
        isLoading={isLoading}
        onSendMessage={sendMessage}
        onClearChat={clearChat}
        onSelectSources={setSelectedSources}
      />

      {/* Right panel showing contextual citations */}
      <SourcePanel sources={selectedSources} />
    </div>
  );
}
