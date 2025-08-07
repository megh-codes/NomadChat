import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useChatContext } from '@/contexts/ChatContext';
import { useNavigate, useParams } from 'react-router-dom';
import { ChatRoom } from '@/components/chat/ChatRoom';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowLeft, 
  MessageCircle, 
  Plus, 
  LogIn,
  Globe,
  Users,
  Zap
} from 'lucide-react';

export const Chat: React.FC = () => {
  const [roomIdInput, setRoomIdInput] = useState('');
  const [mode, setMode] = useState<'home' | 'create' | 'join'>('home');
  const { user } = useAuth();
  const { createRoom, joinRoom, isConnecting, chatRoom } = useChatContext();
  const navigate = useNavigate();
  const { roomId } = useParams();
  const { toast } = useToast();

  const handleCreateRoom = async () => {
    try {
      const newRoomId = await createRoom();
      toast({
        title: "Room created!",
        description: `Room ID: ${newRoomId}. Share this with others to join.`,
      });
    } catch (error) {
      toast({
        title: "Failed to create room",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleJoinRoom = async () => {
    if (!roomIdInput.trim()) return;
    try {
      await joinRoom(roomIdInput.trim());
      toast({
        title: "Joined room!",
        description: "Welcome to the chat room.",
      });
    } catch (error) {
      toast({
        title: "Failed to join room",
        description: "Please check the room ID and try again.",
        variant: "destructive",
      });
    }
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
              <h1 className="text-xl font-bold text-foreground">
                {mode === 'home' ? 'Chat Rooms' : mode === 'create' ? 'Create Room' : 'Join Room'}
              </h1>
            </div>
            
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {mode === 'home' && (
            <>
              {/* Home - Choose Action */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <Card className="p-8 bg-gradient-card border-0 shadow-large text-center cursor-pointer transition-transform hover:scale-105" 
                      onClick={() => setMode('create')}>
                  <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow">
                    <Plus className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">Create Room</h3>
                  <p className="text-muted-foreground">
                    Start a new chat room and invite others to join
                  </p>
                </Card>

                <Card className="p-8 bg-gradient-card border-0 shadow-large text-center cursor-pointer transition-transform hover:scale-105"
                      onClick={() => setMode('join')}>
                  <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow">
                    <LogIn className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">Join Room</h3>
                  <p className="text-muted-foreground">
                    Enter a room ID to join an existing chat room
                  </p>
                </Card>
              </div>
            </>
          )}

          {mode === 'create' && (
            <Card className="p-8 mb-8 bg-gradient-card border-0 shadow-large text-center">
              <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow">
                <Plus className="w-8 h-8 text-primary-foreground" />
              </div>
              
              <h2 className="text-2xl font-bold text-foreground mb-2">Create New Room</h2>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                Create a new chat room and share the room ID with others to start chatting.
              </p>

              <div className="space-y-4">
                <Button
                  variant="hero"
                  size="lg"
                  onClick={handleCreateRoom}
                  disabled={isConnecting}
                  className="w-full max-w-md"
                >
                  {isConnecting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                      Creating...
                    </>
                  ) : (
                    <>
                      Create Room
                      <Plus className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  onClick={() => setMode('home')}
                  className="w-full max-w-md"
                >
                  Back
                </Button>
              </div>
            </Card>
          )}

          {mode === 'join' && (
            <Card className="p-8 mb-8 bg-gradient-card border-0 shadow-large text-center">
              <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow">
                <LogIn className="w-8 h-8 text-primary-foreground" />
              </div>
              
              <h2 className="text-2xl font-bold text-foreground mb-2">Join Room</h2>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                Enter the room ID shared by someone to join their chat room.
              </p>

              <div className="space-y-4">
                <div className="relative max-w-md mx-auto">
                  <Input
                    placeholder="Enter room ID"
                    value={roomIdInput}
                    onChange={(e) => setRoomIdInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && roomIdInput.trim() && !isConnecting) {
                        handleJoinRoom();
                      }
                    }}
                    className="text-center font-mono text-lg"
                  />
                </div>

                <Button
                  variant="hero"
                  size="lg"
                  onClick={handleJoinRoom}
                  disabled={!roomIdInput.trim() || isConnecting}
                  className="w-full max-w-md"
                >
                  {isConnecting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                      Joining...
                    </>
                  ) : (
                    <>
                      Join Room
                      <LogIn className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  onClick={() => setMode('home')}
                  className="w-full max-w-md"
                >
                  Back
                </Button>
              </div>
            </Card>
          )}

          {/* Features - Only show on home */}
          {mode === 'home' && (
            <>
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
                  <h3 className="font-semibold text-foreground mb-2">Room-based Chats</h3>
                  <p className="text-sm text-muted-foreground">
                    Create rooms and share room IDs for instant group conversations
                  </p>
                </div>

                <div className="text-center p-6 bg-background/50 backdrop-blur-sm rounded-lg border border-border/50">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Zap className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">Instant Connection</h3>
                  <p className="text-sm text-muted-foreground">
                    Create or join rooms instantly and start chatting immediately
                  </p>
                </div>
              </div>

              {/* Tips */}
              <div className="mt-8 bg-accent/30 backdrop-blur-sm rounded-lg p-6 border border-accent/50">
                <h3 className="font-semibold text-foreground mb-3">💡 How to Use Chat Rooms</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Create a room and share the room ID with others to invite them</li>
                  <li>• Join existing rooms by entering the room ID shared with you</li>
                  <li>• Set your preferred language in your profile for accurate translations</li>
                  <li>• Use simple, clear sentences for better translation quality</li>
                </ul>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};