import { useState, useEffect, useRef } from "react";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";

interface Message {
  id: number;
  text: string;
  sender: "user" | "support";
  timestamp: Date;
}

export const SupportChat = () => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  // Locks the chat session to the language active when the chat was opened.
  // Stays stable even if the user switches website language or currency mid-chat.
  const [sessionLang, setSessionLang] = useState<string | null>(null);
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Translator fixed to the session language (falls back to current language until session starts)
  const tt = (key: string): string =>
    i18n.getFixedT(sessionLang || i18n.language)(key);

  // Initialize welcome message + lock language when chat opens
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const lang = i18n.language;
      setSessionLang(lang);
      setMessages([
        {
          id: 1,
          text: i18n.getFixedT(lang)("supportChat.welcome"),
          sender: "support",
          timestamp: new Date(),
        },
      ]);
    }
    if (!isOpen && messages.length === 0) {
      // Allow next opening to pick up the then-current language
      setSessionLang(null);
    }
  }, [isOpen, i18n, messages.length]);

  // Manual reset when the user closes the chat fully
  const handleClose = () => {
    setIsOpen(false);
    setMessages([]);
    setSessionLang(null);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const knowledgeBase = {
    pricing: {
      keywords: ["price", "cost", "how much", "pricing", "payment", "pay", "expensive", "cheap", "afford", "preis", "kosten", "kostet", "cena", "kosztuje", "ile", "prijs", "kost"],
      response: tt("supportChat.pricingResponse")
    },
    plans: {
      keywords: ["plan", "package", "membership", "subscription", "choose", "which plan", "what plan", "recommend", "paket", "pakiet", "abonnement", "pläne", "plany", "plannen"],
      response: tt("supportChat.plansResponse")
    },
    services: {
      keywords: ["service", "offer", "what do you do", "training type", "evaluation", "test", "analysis", "dienst", "usługi", "angebot", "diensten"],
      response: tt("supportChat.servicesResponse")
    },
    football: {
      keywords: ["football", "soccer", "footballer", "pitch", "match", "game", "fußball", "piłka", "voetbal", "piłkarski"],
      response: tt("supportChat.footballResponse")
    },
    elite: {
      keywords: ["elite", "athlete", "professional", "advanced", "serious", "committed", "elitarny", "profi", "elitär", "atleet"],
      response: tt("supportChat.eliteResponse")
    },
    fitness: {
      keywords: ["fitness", "beginner", "normal", "enthusiast", "general fitness", "anfänger", "początkujący", "beginner"],
      response: tt("supportChat.fitnessResponse")
    },
    contact: {
      keywords: ["contact", "reach", "email", "phone", "speak", "talk", "human", "person", "kontakt", "kontaktieren", "kontaktformular"],
      response: tt("supportChat.contactResponse")
    },
    howItWorks: {
      keywords: ["how does it work", "how to start", "process", "first step", "sign up", "wie funktioniert", "jak zacząć", "hoe werkt", "anfangen", "starten", "beginnen"],
      response: tt("supportChat.howItWorksResponse")
    }
  };

  const findBestResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    for (const [key, value] of Object.entries(knowledgeBase)) {
      if (value.keywords.some(keyword => lowerMessage.includes(keyword))) {
        return value.response;
      }
    }
    
    return tt("supportChat.defaultResponse");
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
    }, 800 + Math.random() * 400);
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
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-accent-glow hover:scale-110 transition-transform z-50 animate-pulse"
          size="icon"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {isOpen && (
        <Card className="fixed bottom-6 right-6 w-[400px] h-[600px] shadow-2xl z-50 bg-card border-2 border-primary/20 flex flex-col backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-t-lg p-4 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 animate-pulse" />
              <div>
                <CardTitle className="text-lg">{t("supportChat.title")}</CardTitle>
                <Badge variant="secondary" className="text-xs mt-1">{t("supportChat.alwaysOnline")}</Badge>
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
            
            {messages.length <= 1 && (
              <div className="px-4 py-2 border-t border-border bg-muted/30">
                <p className="text-xs text-muted-foreground mb-2">{t("supportChat.quickQuestions")}</p>
                <div className="flex flex-wrap gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-xs h-7"
                    onClick={() => handleQuickAction(t("supportChat.whatPlansOffer"))}
                  >
                    {t("supportChat.plans")}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-xs h-7"
                    onClick={() => handleQuickAction(t("supportChat.howMuchCost"))}
                  >
                    {t("supportChat.pricing")}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-xs h-7"
                    onClick={() => handleQuickAction(t("supportChat.tellFootball"))}
                  >
                    {t("supportChat.football")}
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
                  placeholder={t("supportChat.askAnything")}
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
                {t("supportChat.poweredBy")}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
};
