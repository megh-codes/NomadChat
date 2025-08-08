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
  participants: Set<string>;
  participantNames: { [key: string]: string };
  participantLanguages: { [key: string]: string };
}

interface ChatContextType {
  messages: Message[];
  chatRoom: ChatRoom | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  createRoom: () => Promise<string>;
  joinRoom: (roomId: string) => Promise<void>;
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

  const createRoom = async (): Promise<string> => {
    if (!user) throw new Error('User not authenticated');

    setIsConnecting(true);
    setError(null);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/chat/create-room/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to create room');
      }

      const roomData = await response.json();
      setChatRoom({
        ...roomData,
        participants: new Set(roomData.participants)
      });
      await connectToWebSocket(roomData.id);
      return roomData.id;

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create room');
      setIsConnecting(false);
      throw err;
    }
  };

  const joinRoom = async (roomId: string) => {
    if (!user) return;

    setIsConnecting(true);
    setError(null);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/chat/join-room/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`,
        },
        body: JSON.stringify({ room_id: roomId }),
      });

      if (!response.ok) {
        throw new Error('Failed to join room');
      }

      const roomData = await response.json();
      setChatRoom({
        ...roomData,
        participants: new Set(roomData.participants)
      });
      await connectToWebSocket(roomData.id);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join room');
      setIsConnecting(false);
    }
  };

  const connectToWebSocket = async (roomId: string) => {
    const wsUrl = `ws://localhost:8000/ws/chat/${roomId}/?token=${user?.token}`;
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
          isOwn: data.sender_id === user.id,
        };

        setMessages(prev => [...prev, newMessage]);
      } else if (data.type === 'user_joined') {
        setChatRoom(prev => {
          if (!prev) return prev;
          const newParticipants = new Set(prev.participants);
          newParticipants.add(data.user_id);
          return {
            ...prev,
            participants: newParticipants,
            participantNames: {
              ...prev.participantNames,
              [data.user_id]: data.user_name
            },
            participantLanguages: {
              ...prev.participantLanguages,
              [data.user_id]: data.user_language
            }
          };
        });
      } else if (data.type === 'user_left') {
        setChatRoom(prev => {
          if (!prev) return prev;
          const newParticipants = new Set(prev.participants);
          newParticipants.delete(data.user_id);
          const { [data.user_id]: removedName, ...remainingNames } = prev.participantNames;
          const { [data.user_id]: removedLang, ...remainingLanguages } = prev.participantLanguages;
          return {
            ...prev,
            participants: newParticipants,
            participantNames: remainingNames,
            participantLanguages: remainingLanguages
          };
        });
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
        createRoom,
        joinRoom,
        sendMessage,
        disconnectFromChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};