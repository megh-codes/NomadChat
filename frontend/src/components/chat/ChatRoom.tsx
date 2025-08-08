import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  Copy,
  Check
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isAutoScrollEnabled, setIsAutoScrollEnabled] = useState(true);
  const [roomIdCopied, setRoomIdCopied] = useState(false);

  const scrollToBottom = () => {
    if (isAutoScrollEnabled && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleLeaveRoom = () => {
    disconnectFromChat();
    navigate('/chat');
  };

  const copyRoomId = async () => {
    if (!chatRoom?.id) return;
    
    try {
      await navigator.clipboard.writeText(chatRoom.id);
      setRoomIdCopied(true);
      toast({
        title: "Room ID copied!",
        description: "Share this ID with others to invite them to the room.",
      });
      setTimeout(() => setRoomIdCopied(false), 2000);
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please copy the room ID manually.",
        variant: "destructive",
      });
    }
  };

  const getParticipantsList = () => {
    if (!chatRoom || !user) return [];
    
    return Array.from(chatRoom.participants).map(participantId => ({
      id: participantId,
      name: chatRoom.participantNames[participantId] || 'Unknown User',
      language: chatRoom.participantLanguages[participantId] || 'Unknown',
      isCurrentUser: participantId === user.id
    }));
  };

  const participants = getParticipantsList();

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
          <h3 className="text-lg font-semibold text-foreground mb-2">Connecting to Room</h3>
          <p className="text-muted-foreground">Please wait while we join the chat room...</p>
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
                onClick={handleLeaveRoom}
                className="mr-2"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              
              <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-primary-foreground" />
              </div>
              
              <div>
                <h1 className="text-lg font-semibold text-foreground">
                  Chat Room
                </h1>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <Users className="w-3 h-3 mr-1" />
                    {participants.length} participant{participants.length !== 1 ? 's' : ''}
                  </div>
                  {chatRoom?.id && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={copyRoomId}
                      className="h-auto p-1 text-xs"
                    >
                      Room: {chatRoom.id.slice(0, 8)}...
                      {roomIdCopied ? (
                        <Check className="w-3 h-3 ml-1" />
                      ) : (
                        <Copy className="w-3 h-3 ml-1" />
                      )}
                    </Button>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Participants list */}
              <div className="hidden md:flex items-center space-x-2">
                {participants.slice(0, 3).map((participant) => (
                  <Badge 
                    key={participant.id}
                    variant={participant.isCurrentUser ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {participant.name} ({participant.language})
                  </Badge>
                ))}
                {participants.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{participants.length - 3} more
                  </Badge>
                )}
              </div>
              
              {/* Connection status */}
              <div className={`flex items-center space-x-2 text-sm ${
                isConnected ? 'text-green-500' : 'text-yellow-500'
              }`}>
                {isConnected ? (
                  <Wifi className="w-4 h-4" />
                ) : (
                  <WifiOff className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">
                  {isConnected ? 'Connected' : 'Connecting...'}
                </span>
              </div>
            </div>
          </div>

          {/* Mobile participants list */}
          <div className="md:hidden mt-3 flex flex-wrap gap-2">
            {participants.map((participant) => (
              <Badge 
                key={participant.id}
                variant={participant.isCurrentUser ? "default" : "secondary"}
                className="text-xs"
              >
                {participant.name} ({participant.language})
              </Badge>
            ))}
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
                  for each participant based on their language preference.
                </p>
                {chatRoom?.id && (
                  <div className="mt-6 p-4 bg-background/20 rounded-lg border border-border/50">
                    <p className="text-sm text-muted-foreground mb-2">Share this Room ID to invite others:</p>
                    <div className="flex items-center justify-center space-x-2">
                      <code className="px-3 py-1 bg-background/50 rounded text-sm font-mono">
                        {chatRoom.id}
                      </code>
                      <Button size="sm" variant="outline" onClick={copyRoomId}>
                        {roomIdCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                {messages.map((message) => {
                  const sender = participants.find(p => p.id === message.senderId);
                  return (
                    <MessageBubble
                      key={message.id}
                      senderId={message.senderId}
                      senderName={message.senderName}
                      originalText={message.originalText}
                      translatedText={message.translatedText}
                      timestamp={message.timestamp}
                      isOwn={message.isOwn}
                      userLanguage={user?.language || 'English'}
                      senderLanguage={sender?.language || 'Unknown'}
                    />
                  );
                })}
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