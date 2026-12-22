"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, MessageCircle, RotateCcw, Send, User, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { EASE_OUT, ICON_MORPH_VARIANTS, popoverPanel } from "../lib/animations";
import { CLOSE_CHAT_EVENT, OPEN_CHAT_EVENT } from "../lib/chatEvents";
import { useFocusTrap } from "../lib/useFocusTrap";

interface Message {
  role: "user" | "assistant";
  content: string;
  id: number;
}

const INITIAL_GREETING =
  "Hi! I'm Nicholas's portfolio assistant. Ask me about his client platforms, AI and systems builds, tech stack, or availability.";

const SUGGESTIONS = [
  "ClariPet & client work",
  "AI & systems projects",
  "Tech stack & tools",
  "Contact & availability",
];

let nextId = 1;

function readStream(
  body: ReadableStream<Uint8Array>,
  onText: (text: string) => void,
): Promise<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let acc = "";

  async function pump(): Promise<string> {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      acc += decoder.decode(value, { stream: true });
      onText(acc);
    }
    return acc;
  }

  return pump();
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => [
    { role: "assistant", content: INITIAL_GREETING, id: nextId++ },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const panelRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  useFocusTrap(panelRef, open, handleClose, { initialFocusRef: inputRef });

  useEffect(() => {
    const onCloseEvent = () => setOpen(false);
    window.addEventListener(CLOSE_CHAT_EVENT, onCloseEvent);
    return () => window.removeEventListener(CLOSE_CHAT_EVENT, onCloseEvent);
  }, []);

  useEffect(() => {
    const onOpenEvent = () => setOpen(true);
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
  }, []);

  useEffect(() => {
    const el = messagesRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  const syncTextareaHeight = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  };

  const resetChat = () => {
    if (loading) return;
    setMessages([{ role: "assistant", content: INITIAL_GREETING, id: nextId++ }]);
    setShowSuggestions(true);
    setInput("");
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.focus();
    }
  };

  const sendMessage = async (text: string) => {
    const userMsg: Message = { role: "user", content: text, id: nextId++ };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    if (inputRef.current) inputRef.current.style.height = "auto";
    setLoading(true);
    setShowSuggestions(false);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updated.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok || !res.body) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Sorry, I couldn't reach the assistant right now. Please try again in a moment.",
            id: nextId++,
          },
        ]);
        return;
      }

      const startedRef = { current: false };
      const assistantId = nextId++;
      const full = await readStream(res.body, (streamedText) => {
        if (!startedRef.current) {
          startedRef.current = true;
          setLoading(false);
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: streamedText, id: assistantId },
          ]);
        } else {
          setMessages((prev) => {
            const next = [...prev];
            next[next.length - 1] = { role: "assistant", content: streamedText, id: assistantId };
            return next;
          });
        }
      });

      if (!full) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Sorry, I couldn't generate a response. Please try asking again.",
            id: nextId++,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
          id: nextId++,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    sendMessage(input.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const form = (e.target as HTMLTextAreaElement).closest("form");
      if (form) form.requestSubmit();
    }
  };

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        className="chat-launcher"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="chat-widget-panel"
        aria-label={open ? "Close chat" : "Open chat with Nicholas's portfolio assistant"}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? "close" : "open"}
            className="icon-morph-slot"
            variants={ICON_MORPH_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {open ? (
              <X size={20} strokeWidth={1.85} />
            ) : (
              <MessageCircle size={20} strokeWidth={1.85} />
            )}
          </motion.span>
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            id="chat-widget-panel"
            className="chat-panel"
            role="dialog"
            aria-modal="false"
            aria-label="Chat with Nicholas's portfolio assistant"
            variants={popoverPanel}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="chat-panel-head">
              <div className="chat-panel-title">
                <span className="status-dot" aria-hidden="true" />
                <p className="mono-label mono-label--accent">Portfolio Assistant</p>
              </div>
              <div className="chat-panel-tools">
                {messages.length > 1 && (
                  <button
                    type="button"
                    className="chat-panel-btn"
                    onClick={resetChat}
                    disabled={loading}
                    aria-label="Reset conversation"
                    title="Reset chat"
                  >
                    <RotateCcw size={14} strokeWidth={1.8} />
                  </button>
                )}
                <button
                  type="button"
                  className="chat-panel-btn"
                  onClick={handleClose}
                  aria-label="Close chat"
                  title="Close"
                >
                  <X size={16} strokeWidth={1.8} />
                </button>
              </div>
            </div>

            <div className="chat-messages" ref={messagesRef} aria-live="polite">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  className={`chat-msg chat-msg--${msg.role}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT } }}
                >
                  <span className="chat-msg-avatar" aria-hidden="true">
                    {msg.role === "assistant" ? <Bot size={14} /> : <User size={14} />}
                  </span>
                  <div className="chat-msg-bubble">
                    <ReactMarkdown
                      components={{
                        a: ({ href, children }) => (
                          <a href={href} target="_blank" rel="noopener noreferrer">
                            {children}
                          </a>
                        ),
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                </motion.div>
              ))}

              {messages.length === 1 && showSuggestions && (
                <div className="chat-suggestions" aria-label="Suggested questions">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="chat-chip"
                      onClick={() => sendMessage(s)}
                      disabled={loading}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {loading && (
                <div className="chat-msg chat-msg--assistant" role="status" aria-label="Assistant is typing">
                  <span className="chat-msg-avatar" aria-hidden="true">
                    <Bot size={14} />
                  </span>
                  <div className="chat-msg-bubble">
                    <span className="chat-dots" aria-hidden="true">
                      <span className="chat-dot" />
                      <span className="chat-dot" />
                      <span className="chat-dot" />
                    </span>
                  </div>
                </div>
              )}
            </div>

            <form className="chat-input-row" onSubmit={handleSubmit}>
              <label className="sr-only" htmlFor="chat-widget-input">
                Message Nicholas&apos;s assistant
              </label>
              <textarea
                id="chat-widget-input"
                ref={inputRef}
                className="chat-input"
                placeholder="Ask about projects, stack, or availability..."
                rows={1}
                maxLength={600}
                value={input}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                  setInput(e.target.value);
                  syncTextareaHeight(e.target);
                }}
                onKeyDown={handleKeyDown}
              />
              <button
                className="chat-send-btn"
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
              >
                <Send size={15} strokeWidth={2} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
