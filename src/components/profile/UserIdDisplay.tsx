import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Copy, Share, User, QrCode } from 'lucide-react';

export const UserIdDisplay: React.FC = () => {
  const [isCopied, setIsCopied] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const handleCopyId = async () => {
    if (!user?.uniqueId) return;
    
    try {
      await navigator.clipboard.writeText(user.uniqueId);
      setIsCopied(true);
      toast({
        title: "ID Copied!",
        description: "Your unique ID has been copied to clipboard.",
      });
      
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Failed to copy ID to clipboard.",
        variant: "destructive",
      });
    }
  };

  const handleShare = async () => {
    if (!user?.uniqueId) return;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My ChatGlobal ID',
          text: `Connect with me on ChatGlobal! My ID is: ${user.uniqueId}`,
        });
      } catch (error) {
        // User cancelled share or share failed
        handleCopyId();
      }
    } else {
      handleCopyId();
    }
  };

  return (
    <Card className="p-6 bg-gradient-card border-0 shadow-medium">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
          <User className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground">Your Unique ID</h3>
          <p className="text-sm text-muted-foreground">Share this ID with others to start conversations</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <div className="bg-muted/50 rounded-lg p-4 border-2 border-dashed border-primary/20">
            <div className="text-center">
              <div className="text-2xl font-mono font-bold text-primary mb-2 tracking-wider">
                {user?.uniqueId}
              </div>
              <p className="text-xs text-muted-foreground">
                Others can use this ID to start a chat with you
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            onClick={handleCopyId}
            className="flex items-center space-x-2"
          >
            {isCopied ? (
              <>
                <div className="w-4 h-4 rounded-full bg-success flex items-center justify-center">
                  <div className="w-2 h-2 bg-success-foreground rounded-full" />
                </div>
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy ID</span>
              </>
            )}
          </Button>

          <Button
            variant="outline"
            onClick={handleShare}
            className="flex items-center space-x-2"
          >
            <Share className="w-4 h-4" />
            <span>Share</span>
          </Button>
        </div>

        <div className="bg-accent/50 rounded-lg p-4 border border-accent">
          <div className="flex items-start space-x-3">
            <QrCode className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h4 className="font-medium text-foreground text-sm">How it works</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Share your unique ID with someone who speaks a different language. 
                They can enter your ID to start a conversation, and all messages will be 
                automatically translated in real-time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};