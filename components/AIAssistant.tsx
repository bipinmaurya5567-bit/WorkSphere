"use client";
import { useState, useRef, useEffect } from "react";
import { Send, Bot, Sparkles, MapPin, RefreshCw, Navigation } from "lucide-react";
import { Venue } from "@/types";

interface Message {
  role: "user" | "assistant";
  content: string;
  recommendations?: Array<{
    id: string;
    score: number;
    reason: string;
  }>;
}

interface AIAssistantProps {
  venues: Venue[];
  onSelectVenue: (v: Venue) => void;
  onFilterRecommended: (ids: string[] | null) => void;
  onNavigate?: (v: Venue) => void;
  userLocation: [number, number] | null;
}

export default function AIAssistant({
  venues,
  onSelectVenue,
  onFilterRecommended,
  onNavigate,
  userLocation,
}: AIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I am your AI Workspace Assistant. Ask me to find standard quiet workspaces, late-night spots, or cafes with high-speed WiFi around you!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    try {
      // Map history format
      const history = messages.map((m) => ({
        role: m.role === "user" ? "user" as const : "assistant" as const,
        content: m.content,
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          venues,
          history,
        }),
      });

      if (!response.ok) throw new Error("Chat request failed");

      const data = await response.json();
      
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response,
          recommendations: data.recommendations,
        },
      ]);

      // Automatically highlight recommended venues on the map if there are any
      if (data.recommendations && data.recommendations.length > 0) {
        const ids = data.recommendations.map((r: any) => r.id);
        onFilterRecommended(ids);
      }
    } catch (error) {
      console.error("AI Assistant Chat Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I encountered a temporary issue connecting to my AI processor. Please verify your connection or try again shortly!",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    onFilterRecommended(null);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "var(--bg-secondary)",
      }}
    >
      {/* Header */}
      <div
        className="glass"
        style={{
          padding: "1rem",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--accent), var(--teal))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 12px var(--accent-glow)",
          }}
        >
          <Bot size={16} color="#fff" />
        </div>
        <div>
          <h3 style={{ fontSize: "0.9rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>
            AI Workspace Expert
          </h3>
          <span style={{ fontSize: "0.7rem", color: "var(--teal)", fontWeight: 500 }}>
            Powered by Groq Llama3
          </span>
        </div>
        <button
          onClick={handleResetFilters}
          title="Reset map filter"
          style={{
            marginLeft: "auto",
            background: "var(--bg-glass)",
            border: "1px solid var(--border)",
            color: "var(--text-secondary)",
            fontSize: "0.7rem",
            padding: "4px 8px",
            borderRadius: 6,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 4,
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
        >
          <RefreshCw size={10} /> Reset Filter
        </button>
      </div>

      {/* Messages */}
      <div
        style={{
          flex: 1,
          padding: "1rem",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        {messages.map((m, i) => {
          const isUser = m.role === "user";
          return (
            <div
              key={i}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: isUser ? "flex-end" : "flex-start",
                width: "100%",
              }}
            >
              <div
                className={!isUser ? "glass" : undefined}
                style={{
                  maxWidth: "85%",
                  padding: "0.75rem 1rem",
                  borderRadius: isUser ? "16px 16px 2px 16px" : "16px 16px 16px 2px",
                  background: isUser
                    ? "linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)"
                    : "#1A1A2E",
                  border: isUser ? "none" : "1px solid var(--border)",
                  color: "#fff",
                  fontSize: "0.85rem",
                  lineHeight: 1.4,
                  boxShadow: isUser ? "0 4px 12px var(--accent-glow)" : "none",
                }}
              >
                {m.content}
              </div>

              {/* Recommendations dropdown details */}
              {!isUser && m.recommendations && m.recommendations.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    width: "90%",
                    marginTop: "8px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: "0.72rem",
                      color: "var(--teal)",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    <Sparkles size={11} /> AI Match Rankings:
                  </div>

                  {m.recommendations.map((rec) => {
                    const matchedVenue = venues.find((v) => v.id === rec.id);
                    if (!matchedVenue) return null;

                    return (
                      <div
                        key={rec.id}
                        className="glass-hover"
                        style={{
                          background: "rgba(255,255,255,0.01)",
                          border: "1px solid var(--border)",
                          borderRadius: "var(--radius-md)",
                          padding: "8px 12px",
                          transition: "all 0.25s ease",
                        }}
                      >
                        <div
                          onClick={() => onSelectVenue(matchedVenue)}
                          style={{ cursor: "pointer" }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              marginBottom: 4,
                            }}
                          >
                            <span
                              style={{
                                fontSize: "0.8rem",
                                fontWeight: 600,
                                color: "var(--text-primary)",
                              }}
                            >
                              {matchedVenue.name}
                            </span>
                            <span
                              style={{
                                background: rec.score >= 8.5 ? "rgba(20,184,166,0.15)" : "rgba(139,92,246,0.15)",
                                color: rec.score >= 8.5 ? "var(--teal)" : "var(--accent-light)",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                padding: "2px 6px",
                                borderRadius: 99,
                                border: `1px solid ${rec.score >= 8.5 ? "rgba(20,184,166,0.2)" : "rgba(139,92,246,0.2)"}`,
                              }}
                            >
                              Score {rec.score}/10
                            </span>
                          </div>
                          <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.3 }}>
                            {rec.reason}
                          </p>
                        </div>

                        {/* Navigate button */}
                        {onNavigate && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectVenue(matchedVenue);
                              onNavigate(matchedVenue);
                            }}
                            style={{
                              marginTop: "8px",
                              width: "100%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "5px",
                              padding: "6px 10px",
                              borderRadius: "7px",
                              border: "1px solid rgba(59,130,246,0.3)",
                              background: "rgba(59,130,246,0.1)",
                              color: "#93c5fd",
                              fontSize: "0.75rem",
                              fontWeight: 600,
                              cursor: "pointer",
                              transition: "all 0.2s",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = "rgba(59,130,246,0.2)";
                              e.currentTarget.style.borderColor = "rgba(59,130,246,0.5)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = "rgba(59,130,246,0.1)";
                              e.currentTarget.style.borderColor = "rgba(59,130,246,0.3)";
                            }}
                          >
                            <Navigation size={12} />
                            Navigate
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Loading Bubble */}
        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              className="glass"
              style={{
                padding: "0.75rem 1rem",
                borderRadius: "16px 16px 16px 2px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  border: "2px solid rgba(139,92,246,0.2)",
                  borderTop: "2px solid var(--accent)",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                }}
              />
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                AI is scoring workspaces...
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input panel */}
      <form
        onSubmit={handleSend}
        className="glass"
        style={{
          padding: "0.75rem 1rem",
          borderTop: "1px solid var(--border)",
          display: "flex",
          gap: "8px",
          alignItems: "center",
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g., quiet cafe with high speed wifi..."
          style={{
            flex: 1,
            background: "rgba(255,255,255,0.03)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "8px 12px",
            color: "#fff",
            fontSize: "0.85rem",
            outline: "none",
            transition: "all 0.25s",
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
          onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          style={{
            width: 36,
            height: 36,
            borderRadius: "var(--radius-md)",
            background: "linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)",
            color: "#fff",
            border: "none",
            cursor: input.trim() && !loading ? "pointer" : "not-allowed",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s",
            opacity: input.trim() && !loading ? 1 : 0.6,
          }}
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
}
