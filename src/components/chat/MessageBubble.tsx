import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Languages, Clock } from 'lucide-react';

interface MessageBubbleProps {
  senderId: string;
  senderName: string;
  originalText: string;
  translatedText: string;
  timestamp: Date;
  isOwn: boolean;
  userLanguage: string;
  senderLanguage: string;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  senderId,
  senderName,
  originalText,
  translatedText,
  timestamp,
  isOwn,
  userLanguage,
  senderLanguage,
}) => {
  const [showOriginal, setShowOriginal] = useState(false);
  
  const displayText = showOriginal ? originalText : translatedText;
  const hasTranslation = originalText !== translatedText;

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[70%] ${isOwn ? 'order-1' : 'order-2'}`}>
        <Card className={`p-4 ${
          isOwn 
            ? 'bg-gradient-primary text-primary-foreground' 
            : 'bg-background border-border'
        }`}>
          {!isOwn && (
            <div className="text-xs text-muted-foreground mb-1 font-medium">
              {senderName}
            </div>
          )}
          
          <p className="text-sm leading-relaxed mb-2">
            {displayText}
          </p>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-xs opacity-70 flex items-center">
                <Clock className="w-3 h-3 mr-1" />
                {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              
              {hasTranslation && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowOriginal(!showOriginal)}
                  className={`text-xs h-6 px-2 ${
                    isOwn 
                      ? 'text-primary-foreground/80 hover:bg-primary-foreground/20' 
                      : 'text-muted-foreground hover:bg-accent'
                  }`}
                >
                  <Languages className="w-3 h-3 mr-1" />
                  {showOriginal ? userLanguage : senderLanguage}
                </Button>
              )}
            </div>
          </div>
        </Card>
        
        {hasTranslation && (
          <div className={`text-xs text-muted-foreground mt-1 ${
            isOwn ? 'text-right' : 'text-left'
          }`}>
            {showOriginal 
              ? `Original in ${senderLanguage}` 
              : `Translated to ${userLanguage}`
            }
          </div>
        )}
      </div>
    </div>
  );
};