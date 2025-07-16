import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { useChatContext } from '@/contexts/ChatContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  MessageCircle, 
  Users,
  Wifi,
  WifiOff,
  AlertCircle,
  Languages
} from 'lucide-react';

interface ChatRoomProps {
  roomId?: string;
}

export const ChatRoom: React.FC<ChatRoomProps> = ({ roomId }) => {
  const { 
    messages, 
    chatRoom, 
    isConnected, 
    isConnecting, 
    error,
    sendMessage, 
    disconnectFromChat 
  } = useChatContext();
  const { user } = useAuth();
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isAutoScrollEnabled, setIsAutoScrollEnabled] = useState(true);

  const scrollToBottom = () => {
    if (isAutoScrollEnabled && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleLeaveChat = () => {
    disconnectFromChat();
    navigate('/chat');
  };

  const getOtherParticipant = () => {
    if (!chatRoom || !user) return null;
    const otherUserId = chatRoom.participants.find(id => id !== user.uniqueId);
    return otherUserId ? {
      id: otherUserId,
      name: chatRoom.participantNames[otherUserId] || 'Unknown User',
      language: chatRoom.participantLanguages[otherUserId] || 'Unknown',
    } : null;
  };

  const otherParticipant = getOtherParticipant();

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-accent flex items-center justify-center">
        <Card className="p-8 max-w-md mx-4 text-center">
          <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Connection Error</h3>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Button onClick={() => navigate('/chat')} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Chat
          </Button>
        </Card>
      </div>
    );
  }

  if (isConnecting) {
    return (
      <div className="min-h-screen bg-gradient-accent flex items-center justify-center">
        <Card className="p-8 max-w-md mx-4 text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Connecting to Chat</h3>
          <p className="text-muted-foreground">Please wait while we establish the connection...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-accent flex flex-col">
      {/* Header */}
      <header className="bg-background/50 backdrop-blur-sm border-b border-border/50 flex-shrink-0">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLeaveChat}
                className="mr-2"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              
              <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-primary-foreground" />
              </div>
              
              <div>
                <h1 className="text-lg font-semibold text-foreground">
                  {otherParticipant ? `Chat with ${otherParticipant.name}` : 'Loading...'}
                </h1>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <Users className="w-3 h-3 mr-1" />
                    {chatRoom?.participants.length || 0} participants
                  </div>
                  {otherParticipant && (
                    <div className="flex items-center">
                      <Languages className="w-3 h-3 mr-1" />
                      {otherParticipant.language}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className={`flex items-center space-x-2 text-sm ${
              isConnected ? 'text-green-500' : 'text-yellow-500'
            }`}>
              {isConnected ? (
                <Wifi className="w-4 h-4" />
              ) : (
                <WifiOff className="w-4 h-4" />
              )}
              <span>{isConnected ? 'Connected' : 'Connecting...'}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-4 py-6">
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Start the conversation!</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Send your first message below. All messages will be automatically translated 
                  to {otherParticipant?.language || 'the other person\'s language'}.
                </p>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    senderId={message.senderId}
                    senderName={message.senderName}
                    originalText={message.originalText}
                    translatedText={message.translatedText}
                    timestamp={message.timestamp}
                    isOwn={message.isOwn}
                    userLanguage={user?.language || 'English'}
                    senderLanguage={
                      message.isOwn 
                        ? user?.language || 'English'
                        : otherParticipant?.language || 'Unknown'
                    }
                  />
                ))}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>
        </div>

        {/* Message Input */}
        <MessageInput
          onSendMessage={sendMessage}
          isConnected={isConnected}
          placeholder={`Type your message in ${user?.language || 'your language'}...`}
        />
      </main>
    </div>
  );
};