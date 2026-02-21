import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, X, Bot, MapPin, Clock, DollarSign, Car } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  type?: 'text' | 'recommendation';
  data?: any;
}

interface AIAssistantProps {
  className?: string;
}

export function AIAssistant({ className }: AIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: '👋 Hi! I\'m your AI parking assistant. I can help you find the best parking spots, check availability, and answer questions about parking in Rajasthan cities. How can I assist you today?',
      sender: 'ai',
      timestamp: new Date(),
      type: 'text'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateAIResponse = async (userMessage: string): Promise<Message> => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Check for parking availability queries
    if (lowerMessage.includes('available') || lowerMessage.includes('slots') || lowerMessage.includes('space')) {
      const { data: locations } = await supabase
        .from('parking_locations')
        .select('*')
        .limit(5);
      
      return {
        id: Date.now().toString(),
        text: 'Here are some parking locations with current availability:',
        sender: 'ai',
        timestamp: new Date(),
        type: 'recommendation',
        data: locations?.map(loc => ({
          name: loc.name,
          city: loc.city,
          availableBikes: loc.available_bike_slots,
          availableCars: loc.available_car_slots,
          priceBike: loc.bike_price_app,
          priceCar: loc.car_price_app
        }))
      };
    }

    // Check for city-specific queries
    const cities = ['jaipur', 'udaipur', 'jodhpur', 'ajmer', 'kota', 'bikaner', 'jaisalmer'];
    const mentionedCity = cities.find(city => lowerMessage.includes(city));
    
    if (mentionedCity) {
      const { data: cityLocations } = await supabase
        .from('parking_locations')
        .select('*')
        .eq('city', mentionedCity.charAt(0).toUpperCase() + mentionedCity.slice(1));
      
      return {
        id: Date.now().toString(),
        text: `Found ${cityLocations?.length || 0} parking locations in ${mentionedCity.charAt(0).toUpperCase() + mentionedCity.slice(1)}:`,
        sender: 'ai',
        timestamp: new Date(),
        type: 'recommendation',
        data: cityLocations?.map(loc => ({
          name: loc.name,
          type: loc.type,
          availableBikes: loc.available_bike_slots,
          availableCars: loc.available_car_slots,
          priceBike: loc.bike_price_app,
          priceCar: loc.car_price_app
        }))
      };
    }

    // Check for pricing queries
    if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('rate')) {
      return {
        id: Date.now().toString(),
        text: 'Our parking rates vary by location and vehicle type:\n\n🏍️ Bike Parking: ₹10-20/hour (app users get 25% discount)\n🚗 Car Parking: ₹20-30/hour (app users get 17% discount)\n\nPremium locations like malls and tourist spots may have slightly higher rates. Would you like specific pricing for a particular location?',
        sender: 'ai',
        timestamp: new Date(),
        type: 'text'
      };
    }

    // Check for booking queries
    if (lowerMessage.includes('book') || lowerMessage.includes('reserve') || lowerMessage.includes('booking')) {
      return {
        id: Date.now().toString(),
        text: 'To book a parking spot:\n\n1. 📍 Search for your desired location\n2. 🎯 Select the parking spot\n3. ⏰ Choose your duration\n4. 💳 Make payment\n5. 📱 Receive QR code for entry\n\nYou can book up to 24 hours in advance. Need help finding a specific location?',
        sender: 'ai',
        timestamp: new Date(),
        type: 'text'
      };
    }

    // Default response
    const responses = [
      'I can help you find parking spots, check availability, compare prices, and assist with bookings. What specific information are you looking for?',
      'Try asking me about:\n• "Available parking in Jaipur"\n• "Parking rates in Udaipur"\n• "How to book a spot"\n• "Nearest parking to Hawa Mahal"',
      'I have access to real-time parking information across 7 major Rajasthan cities. What would you like to know?'
    ];

    return {
      id: Date.now().toString(),
      text: responses[Math.floor(Math.random() * responses.length)],
      sender: 'ai',
      timestamp: new Date(),
      type: 'text'
    };
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date(),
      type: 'text'
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI thinking time
    await new Promise(resolve => setTimeout(resolve, 1000));

    const aiResponse = await generateAIResponse(inputValue);
    setMessages(prev => [...prev, aiResponse]);
    setIsTyping(false);
  };

  const renderRecommendationCard = (data: any) => (
    <Card className="mb-2 border-l-4 border-l-primary">
      <CardContent className="p-3">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-semibold text-sm">{data.name}</h4>
          <Badge variant="secondary">{data.type || 'parking'}</Badge>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-1">
            <Car className="h-3 w-3 text-blue-500" />
            <span>{data.availableCars} cars</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="h-3 w-3 text-green-500" />
            <span>₹{data.priceCar}/hr</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className={cn("fixed bottom-4 right-4 z-50", className)}>
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="rounded-full w-14 h-14 shadow-lg bg-primary hover:bg-primary/90"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {isOpen && (
        <Card className="w-96 h-[600px] shadow-xl">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Bot className="h-5 w-5 text-primary" />
                AI Parking Assistant
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="p-0 flex flex-col h-[calc(100%-80px)]">
            <ScrollArea className="flex-1 px-4">
              <div className="space-y-3">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "flex",
                      message.sender === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[80%] rounded-lg px-3 py-2",
                        message.sender === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      )}
                    >
                      {message.type === 'recommendation' && message.data ? (
                        <div>
                          <p className="text-sm mb-2">{message.text}</p>
                          {message.data.map((item: any, index: number) => (
                            <div key={index}>
                              {renderRecommendationCard(item)}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                      )}
                      <p className="text-xs opacity-70 mt-1">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-muted rounded-lg px-3 py-2">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>
            
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask about parking..."
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isTyping}
                  size="sm"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
