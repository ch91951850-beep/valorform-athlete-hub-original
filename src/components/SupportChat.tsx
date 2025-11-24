import { useState, useEffect, useRef } from "react";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

interface Message {
  id: number;
  text: string;
  sender: "user" | "support";
  timestamp: Date;
}

const knowledgeBase = {
  pricing: {
    keywords: ["price", "cost", "how much", "pricing", "payment", "pay", "expensive", "cheap", "afford"],
    response: "We offer various pricing plans:\n\n**Fitness Enthusiast Plans:**\n- 1 Month: £30-£67.5\n- 3 Months: £80-£180\n- 6 Months: £150-£300\n- 12 Months: £280-£560\n\n**Football Training:**\n- Individual Session: £20\n- Monthly Plans: £80-£700\n\n**Elite Athlete Plans:**\n- Custom pricing based on your needs\n\n**Individual Services:**\n- Fat Analysis: £30\n- Lactate Test: £50\n- Performance Training: £25\n- VO2 Max Test: £60\n\nWould you like more details about a specific plan?"
  },
  plans: {
    keywords: ["plan", "package", "membership", "subscription", "choose", "which plan", "what plan", "recommend"],
    response: "We have three main training categories:\n\n**1. Fitness Enthusiast** - For those willing to improve but not fully committed. Choose 1-3 packs (Training, Nutrition, Psychology)\n\n**2. Elite Athlete** - For fully committed individuals wanting detailed changes and maximum results\n\n**3. Football Training** - Sport-specific training with 45-minute sessions, choose 1-8 focus areas (Speed, Agility, Conditioning, Power, Skills, Tactics, Game Intelligence, Mobility)\n\n**4. Team Training** - Group sessions for teams\n\nWhich category interests you most?"
  },
  services: {
    keywords: ["service", "offer", "what do you do", "training type", "evaluation", "test", "analysis"],
    response: "Our comprehensive services include:\n\n**Testing & Analysis:**\n- Performance Diagnostics - Scientific testing\n- Fat Analysis - Body fat % measurement\n- Lactate Test - Anaerobic threshold measurement\n- VO2 Max Test - Aerobic capacity assessment\n\n**Training:**\n- Gym Training - Strength and hypertrophy\n- Football Training - Sport-specific sessions\n- Private Training - 1-on-1 coaching\n- Team Training - Group sessions\n\n**Support Services:**\n- Nutrition - Personalized meal plans\n- Psychology - Mental performance support\n\nWhat service interests you?"
  },
  football: {
    keywords: ["football", "soccer", "footballer", "pitch", "match", "game"],
    response: "Our Football Training is designed specifically for football players:\n\n- **Duration:** 45-minute sessions\n- **Frequency:** Once per week per pack\n- **Focus Areas:** Choose 1-8 areas including Speed, Agility, Conditioning, Power, Skills, Tactics, Game Intelligence, and Mobility\n- **Pricing:** From £80 (1 pack) to £528 (8 packs) per month\n\nEach pack represents 1 session that must be used within a month. All training is tailored to enhance your on-field performance.\n\nInterested in football training?"
  },
  elite: {
    keywords: ["elite", "athlete", "professional", "advanced", "serious", "committed"],
    response: "Elite Athlete plans are for fully committed individuals who want:\n\n- Detailed performance analysis\n- Customized training programs\n- Advanced nutrition planning\n- Mental performance coaching\n- Regular progress tracking\n- Priority support\n\nThese plans are highly personalized based on your specific goals, sport, and commitment level. Would you like to discuss your specific needs?"
  },
  fitness: {
    keywords: ["fitness", "beginner", "start", "normal", "enthusiast", "general fitness"],
    response: "Fitness Enthusiast plans are perfect for those starting their journey or wanting structured training:\n\n**Choose Your Packs:**\n- 1-Pack: Training OR Nutrition OR Psychology\n- 2-Pack: Any two of the above\n- 3-Pack: All three combined\n\n**Durations:** 1, 3, 6, or 12 months\n\nThis flexible approach lets you focus on what matters most to you while maintaining affordability. Ready to get started?"
  },
  contact: {
    keywords: ["contact", "reach", "email", "phone", "speak", "talk", "human", "person"],
    response: "For personalized assistance, please visit our Contact Us section at the bottom of any page. We have dedicated forms for:\n\n- Fitness Enthusiasts\n- Elite Athletes\n- Footballers\n\nYou can also reach us at: startupidea2026@gmail.com\n\nWould you like me to help you with anything else before contacting us directly?"
  },
  howItWorks: {
    keywords: ["how", "work", "process", "start", "begin", "first step", "sign up"],
    response: "Getting started is easy:\n\n1. **Choose Your Plan** - Browse our Fitness Enthusiast, Elite Athlete, or Football Training options\n2. **Select Options** - Pick your training focus areas and duration\n3. **Add to Cart** - Review your selection\n4. **Complete Purchase** - Use our secure payment options\n5. **Get Started** - We'll contact you to schedule your first session\n\nNeed help choosing the right plan? I can guide you through it!"
  }
};

export const SupportChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "👋 Welcome to Valorform AI Support! I'm here to help you find the perfect training plan and answer any questions. What would you like to know?",
      sender: "support",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const findBestResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Check each knowledge base entry
    for (const [key, value] of Object.entries(knowledgeBase)) {
      if (value.keywords.some(keyword => lowerMessage.includes(keyword))) {
        return value.response;
      }
    }
    
    // Default response if no match found
    return "I'd be happy to help you with that! For detailed information about your specific needs, I recommend visiting our Contact Us form where our team can provide personalized assistance.\n\nYou can also browse:\n- **View Plans** - See all available training options\n- **What We Do** - Learn about our services\n- **Reviews** - See what our clients say\n\nIs there anything specific about our plans or services I can help clarify?";
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const newMessage: Message = {
      id: messages.length + 1,
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages([...messages, newMessage]);
    setInputValue("");
    setIsTyping(true);

    // Simulate AI thinking time
    setTimeout(() => {
      const aiResponse = findBestResponse(inputValue);
      const supportResponse: Message = {
        id: messages.length + 2,
        text: aiResponse,
        sender: "support",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, supportResponse]);
      setIsTyping(false);
    }, 800 + Math.random() * 400); // Random delay between 800-1200ms for realism
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleQuickAction = (action: string) => {
    setInputValue(action);
    setTimeout(() => handleSendMessage(), 100);
  };

  return (
    <>
      {/* Chat Toggle Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-accent-glow hover:scale-110 transition-transform z-50 animate-pulse"
          size="icon"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card className="fixed bottom-6 right-6 w-[400px] h-[600px] shadow-2xl z-50 bg-card border-2 border-primary/20 flex flex-col backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-t-lg p-4 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 animate-pulse" />
              <div>
                <CardTitle className="text-lg">AI Support</CardTitle>
                <Badge variant="secondary" className="text-xs mt-1">Always Online</Badge>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="text-primary-foreground hover:bg-primary-foreground/20 hover:rotate-90 transition-transform"
            >
              <X className="h-5 w-5" />
            </Button>
          </CardHeader>
          
          <CardContent className="flex-1 p-0 flex flex-col overflow-hidden">
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.sender === "user" ? "justify-end" : "justify-start"
                    } animate-in fade-in slide-in-from-bottom-2 duration-300`}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div
                      className={`max-w-[85%] rounded-lg p-3 ${
                        message.sender === "user"
                          ? "bg-primary text-primary-foreground shadow-lg"
                          : "bg-muted/80 text-foreground border border-border"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-line leading-relaxed">{message.text}</p>
                      <span className="text-xs opacity-70 mt-1 block">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-muted/80 text-foreground rounded-lg p-3 border border-border">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={scrollRef} />
              </div>
            </ScrollArea>
            
            {/* Quick Actions */}
            {messages.length === 1 && (
              <div className="px-4 py-2 border-t border-border bg-muted/30">
                <p className="text-xs text-muted-foreground mb-2">Quick questions:</p>
                <div className="flex flex-wrap gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-xs h-7"
                    onClick={() => handleQuickAction("What plans do you offer?")}
                  >
                    Plans
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-xs h-7"
                    onClick={() => handleQuickAction("How much does it cost?")}
                  >
                    Pricing
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-xs h-7"
                    onClick={() => handleQuickAction("Tell me about football training")}
                  >
                    Football
                  </Button>
                </div>
              </div>
            )}
            
            <div className="p-4 border-t border-border bg-background/50">
              <div className="flex gap-2">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me anything..."
                  className="bg-background border-border focus:border-primary transition-colors"
                  disabled={isTyping}
                />
                <Button 
                  onClick={handleSendMessage} 
                  size="icon" 
                  className="shadow-accent-glow hover:scale-105 transition-transform"
                  disabled={isTyping || !inputValue.trim()}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Powered by AI • For complex queries, visit Contact Us
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
};