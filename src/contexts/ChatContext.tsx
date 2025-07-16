import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  originalText: string;
  translatedText: string;
  timestamp: Date;
  isOwn: boolean;
}

interface ChatRoom {
  id: string;
  participants: string[];
  participantNames: { [key: string]: string };
  participantLanguages: { [key: string]: string };
}

interface ChatContextType {
  messages: Message[];
  chatRoom: ChatRoom | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  connectToChat: (targetUserId: string) => Promise<void>;
  sendMessage: (text: string) => void;
  disconnectFromChat: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatRoom, setChatRoom] = useState<ChatRoom | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const { user } = useAuth();

  const connectToChat = async (targetUserId: string) => {
    if (!user) return;
    
    setIsConnecting(true);
    setError(null);

    try {
      // First, create/join chat room via API
      const response = await fetch('/api/chat/start/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ target_user_id: targetUserId }),
      });

      if (!response.ok) {
        throw new Error('Failed to start chat');
      }

      const roomData = await response.json();
      setChatRoom(roomData);

      // Connect to WebSocket
      const wsUrl = `ws://localhost:8000/ws/chat/${roomData.id}/`;
      const websocket = new WebSocket(wsUrl);

      websocket.onopen = () => {
        setIsConnected(true);
        setIsConnecting(false);
        setWs(websocket);
      };

      websocket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.type === 'chat_message') {
          const newMessage: Message = {
            id: data.message_id,
            senderId: data.sender_id,
            senderName: data.sender_name,
            originalText: data.original_text,
            translatedText: data.translated_text,
            timestamp: new Date(data.timestamp),
            isOwn: data.sender_id === user.uniqueId,
          };
          
          setMessages(prev => [...prev, newMessage]);
        }
      };

      websocket.onclose = () => {
        setIsConnected(false);
        setWs(null);
      };

      websocket.onerror = () => {
        setError('Connection error');
        setIsConnecting(false);
      };

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect');
      setIsConnecting(false);
    }
  };

  const sendMessage = (text: string) => {
    if (ws && isConnected && text.trim()) {
      ws.send(JSON.stringify({
        type: 'chat_message',
        message: text.trim(),
      }));
    }
  };

  const disconnectFromChat = () => {
    if (ws) {
      ws.close();
    }
    setMessages([]);
    setChatRoom(null);
    setIsConnected(false);
    setError(null);
  };

  useEffect(() => {
    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [ws]);

  return (
    <ChatContext.Provider
      value={{
        messages,
        chatRoom,
        isConnected,
        isConnecting,
        error,
        connectToChat,
        sendMessage,
        disconnectFromChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};