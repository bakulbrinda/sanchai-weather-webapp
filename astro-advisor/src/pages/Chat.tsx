import { useState, useRef, useEffect } from "react";
import { Message } from "@/types/chat";
import ChatMessage from "@/components/ChatMessage";
import ChatInput from "@/components/ChatInput";
import TypingIndicator from "@/components/TypingIndicator";
import { Cloud, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

// Simulated AI responses for demo
const weatherResponses = [
  "Based on current conditions, today will be mostly sunny with temperatures around 72°F (22°C). Perfect weather for outdoor activities! There's only a 10% chance of rain later this evening.",
  "The forecast for this week shows a warming trend. Expect temperatures to rise from 68°F to 78°F by Friday. Wednesday might see some scattered showers, so keep an umbrella handy!",
  "Currently, it's partly cloudy with a temperature of 65°F. Humidity is at 45%, making it feel quite comfortable. Wind speeds are light at around 8 mph from the northwest.",
  "Looking at the extended forecast, next week appears to be quite pleasant. Temperatures will hover around 70-75°F with mostly clear skies. Great conditions for any outdoor plans you might have!",
  "The UV index today is moderate (5 out of 11). I'd recommend sunscreen if you'll be outside for extended periods. The best time for outdoor activities would be before 10 AM or after 4 PM.",
];

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I'm Weatherly AI, your conversational weather assistant. Ask me anything about the weather - current conditions, forecasts, or what to wear today. How can I help you?",
      timestamp: new Date(),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    // Optimistic assistant placeholder while backend responds
    setIsTyping(true);
    const assistantId = (Date.now() + 1).toString();
    const assistantPlaceholder: Message = {
      id: assistantId,
      role: "assistant",
      content: "Thinking...",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, assistantPlaceholder]);

    try {
      const res = await fetch("http://127.0.0.1:8000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content }),
      });

      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();
      const answer = data.answer ?? "Sorry, no answer returned.";

      // Build merged assistant content: conversational answer + structured metrics/advice
      let mergedContent = answer;

      const aqiMap: Record<number, string> = {
        1: "Good",
        2: "Fair",
        3: "Moderate",
        4: "Poor",
        5: "Very Poor",
      };

      const buildMetricsFrom = (d: any) => {
        const parts: string[] = [];
        if (d.temperature !== undefined) parts.push(`Temperature: ${d.temperature}°C`);
        if (d.feels_like !== undefined) parts.push(`Feels like: ${d.feels_like}°C`);
        if (d.humidity !== undefined) parts.push(`Humidity: ${d.humidity}%`);
        if (d.wind_speed !== undefined) parts.push(`Wind: ${d.wind_speed} m/s`);
        if (d.uv_index !== undefined) parts.push(`UV index: ${d.uv_index}`);
        if (d.aqi !== undefined) parts.push(`Air quality (AQI): ${d.aqi} — ${aqiMap[d.aqi] ?? "Unknown"}`);
        return parts;
      };

      // Prefer Gemini structured output when available for richer fields
      if (data.structured) {
        const s = data.structured as any;
        const metrics = buildMetricsFrom(s);
        const advice = s.advice || s.recommendation || null;
        const confidence = s.confidence ?? null;

        if (metrics.length > 0) {
          mergedContent += `\n\nMetrics:\n` + metrics.join("\n");
        }
        if (advice) mergedContent += `\n\nAdvice:\n${advice}`;
        if (confidence) mergedContent += `\n\nConfidence: ${confidence}`;

        // Replace placeholder with merged content
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: mergedContent } : m)));

      } else if (data.details) {
        // Fallback to details returned from weather APIs
        const d = data.details as any;
        const metrics = buildMetricsFrom(d);
        if (metrics.length > 0) {
          mergedContent += `\n\nMetrics:\n` + metrics.join("\n");
        }

        setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: mergedContent } : m)));
      } else {
        // No extra data, just set the answer
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: answer } : m)));
      }
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, content: "Error contacting backend." } : m
        )
      );
    } finally {
      setIsTyping(false);
    }
  };

  const handleNewChat = () => {
    setMessages([
      {
        id: "welcome-new",
        role: "assistant",
        content:
          "Chat cleared! I'm ready to help you with any weather questions. What would you like to know?",
        timestamp: new Date(),
      },
    ]);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Minimal header */}
      <header className="flex items-center justify-between px-4 h-14 border-b border-border flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg brand-gradient flex items-center justify-center">
            <Cloud className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-foreground">Weatherly AI</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleNewChat}
          className="text-muted-foreground hover:text-foreground"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          New chat
        </Button>
      </header>

      {/* Main chat area */}
      <main className="flex-1 overflow-hidden flex flex-col">
        {/* Messages container */}
        <div className="flex-1 overflow-y-auto chat-scrollbar">
          <div className="max-w-3xl mx-auto px-4 py-6">
            <div className="space-y-6">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {isTyping && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          </div>
        </div>

        {/* Fixed input area at bottom */}
        <div className="border-t border-border bg-background">
          <div className="max-w-3xl mx-auto px-4 py-4">
            <ChatInput onSend={handleSend} disabled={isTyping} />
            <p className="text-xs text-muted-foreground text-center mt-3">
              Weatherly AI can make mistakes. Consider checking important weather information.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Chat;