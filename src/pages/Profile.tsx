import React from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { UserIdDisplay } from '@/components/profile/UserIdDisplay';
import { LanguageSelector } from '@/components/profile/LanguageSelector';
import { useNavigate } from 'react-router-dom';
import { 
  LogOut, 
  MessageCircle, 
  User, 
  Settings,
  ArrowRight
} from 'lucide-react';

export const Profile: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleStartChat = () => {
    navigate('/chat');
  };

  return (
    <div className="min-h-screen bg-gradient-accent">
      {/* Header */}
      <header className="bg-background/50 backdrop-blur-sm border-b border-border/50 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-primary-foreground" />
              </div>
              <h1 className="text-xl font-bold text-foreground">ChatGlobal</h1>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button
                variant="hero"
                onClick={handleStartChat}
                className="hidden sm:flex"
              >
                Start Chat
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8 text-center">
          <div className="w-20 h-20 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow">
            <User className="w-10 h-10 text-primary-foreground" />
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-2">
            Welcome, {user?.name || user?.email}!
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Your profile is all set up. You can now start conversations with people 
            around the world in any language.
          </p>
        </div>

        {/* Profile Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <UserIdDisplay />
          <LanguageSelector />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            onClick={handleStartChat}
            className="p-6 bg-gradient-card border-0 rounded-lg shadow-medium hover:shadow-large transition-all duration-300 hover:scale-105 group"
          >
            <MessageCircle className="w-8 h-8 text-primary mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-semibold text-foreground mb-2">Start New Chat</h3>
            <p className="text-sm text-muted-foreground">
              Enter someone's unique ID to begin a conversation
            </p>
          </button>

          <div className="p-6 bg-gradient-card border-0 rounded-lg shadow-medium opacity-75">
            <Settings className="w-8 h-8 text-muted-foreground mb-3" />
            <h3 className="font-semibold text-foreground mb-2">Settings</h3>
            <p className="text-sm text-muted-foreground">
              Advanced settings and preferences (Coming Soon)
            </p>
          </div>

          <div className="p-6 bg-gradient-card border-0 rounded-lg shadow-medium opacity-75">
            <User className="w-8 h-8 text-muted-foreground mb-3" />
            <h3 className="font-semibold text-foreground mb-2">Chat History</h3>
            <p className="text-sm text-muted-foreground">
              View your recent conversations (Coming Soon)
            </p>
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-12 bg-background/50 backdrop-blur-sm rounded-lg p-6 border border-border/50">
          <h3 className="text-lg font-semibold text-foreground mb-4">How to Use ChatGlobal</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-primary font-bold">1</span>
              </div>
              <h4 className="font-medium text-foreground mb-2">Share Your ID</h4>
              <p className="text-sm text-muted-foreground">
                Give your unique ID to someone you want to chat with
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-primary font-bold">2</span>
              </div>
              <h4 className="font-medium text-foreground mb-2">Start Chatting</h4>
              <p className="text-sm text-muted-foreground">
                Enter their ID and begin your conversation
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-primary font-bold">3</span>
              </div>
              <h4 className="font-medium text-foreground mb-2">Auto-Translation</h4>
              <p className="text-sm text-muted-foreground">
                Messages are automatically translated in real-time
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};