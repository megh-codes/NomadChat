import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useChatContext } from '@/contexts/ChatContext';
import { useNavigate, useParams } from 'react-router-dom';
import { ChatRoom } from '@/components/chat/ChatRoom';
import { 
  ArrowLeft, 
  MessageCircle, 
  Search, 
  Globe,
  Users,
  Zap
} from 'lucide-react';

export const Chat: React.FC = () => {
  const [targetUserId, setTargetUserId] = useState('');
  const { user } = useAuth();
  const { connectToChat, isConnecting, chatRoom } = useChatContext();
  const navigate = useNavigate();
  const { roomId } = useParams();

  const handleStartChat = async () => {
    if (!targetUserId.trim()) return;
    await connectToChat(targetUserId);
  };

  // If we're in a chat room, show the chat interface
  if (roomId || chatRoom) {
    return <ChatRoom roomId={roomId} />;
  }

  return (
    <div className="min-h-screen bg-gradient-accent">
      {/* Header */}
      <header className="bg-background/50 backdrop-blur-sm border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/profile')}
                className="mr-2"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-primary-foreground" />
              </div>
              <h1 className="text-xl font-bold text-foreground">Start New Chat</h1>
            </div>
            
            <div className="text-sm text-muted-foreground">
              Your ID: <span className="font-mono text-primary">{user?.uniqueId}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Connection Card */}
          <Card className="p-8 mb-8 bg-gradient-card border-0 shadow-large text-center">
            <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow">
              <Search className="w-8 h-8 text-primary-foreground" />
            </div>
            
            <h2 className="text-2xl font-bold text-foreground mb-2">Connect with Someone</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Enter the unique ID of the person you want to chat with. 
              All messages will be automatically translated to your preferred language.
            </p>

            <div className="space-y-4">
              <div className="relative max-w-md mx-auto">
                <Input
                  placeholder="Enter their unique ID (e.g., ABC123XYZ)"
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value.toUpperCase())}
                  className="text-center font-mono text-lg"
                  maxLength={9}
                />
              </div>

              <Button
                variant="hero"
                size="lg"
                onClick={handleStartChat}
                disabled={!targetUserId.trim() || isConnecting}
                className="w-full max-w-md"
              >
                {isConnecting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                    Connecting...
                  </>
                ) : (
                  <>
                    Start Chat
                    <MessageCircle className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </Card>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-6 bg-background/50 backdrop-blur-sm rounded-lg border border-border/50">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <Globe className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Real-time Translation</h3>
              <p className="text-sm text-muted-foreground">
                Messages are instantly translated to each person's preferred language
              </p>
            </div>

            <div className="text-center p-6 bg-background/50 backdrop-blur-sm rounded-lg border border-border/50">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Temporary Chats</h3>
              <p className="text-sm text-muted-foreground">
                Connect instantly without permanent accounts or friend requests
              </p>
            </div>

            <div className="text-center p-6 bg-background/50 backdrop-blur-sm rounded-lg border border-border/50">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Instant Connection</h3>
              <p className="text-sm text-muted-foreground">
                Just share your ID and start chatting immediately
              </p>
            </div>
          </div>

          {/* Tips */}
          <div className="mt-8 bg-accent/30 backdrop-blur-sm rounded-lg p-6 border border-accent/50">
            <h3 className="font-semibold text-foreground mb-3">💡 Tips for Better Conversations</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Make sure you have the correct unique ID from the other person</li>
              <li>• Set your preferred language in your profile for accurate translations</li>
              <li>• Be patient - real-time translation might take a moment</li>
              <li>• Use simple, clear sentences for better translation quality</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};