"use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ChatResponse = {
  response: string;
  history: ChatMessage[];
  summary: string;
};

const starters = [
  "Tell me a surprising fact about Zendaya",
  "Compare Leonardo DiCaprio and Brad Pitt",
  "Give me a celebrity trivia challenge",
];

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
      <path
        d="M5 12h14M13 6l6 6-6 6"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
      <path
        d="M12 3l1.35 4.15A5 5 0 0 0 16.85 10L21 11.35l-4.15 1.35a5 5 0 0 0-3.5 3.5L12 20.35l-1.35-4.15a5 5 0 0 0-3.5-3.5L3 11.35 7.15 10a5 5 0 0 0 3.5-3.5L12 3Z"
        fill="currentColor"
      />
    </svg>
  );
}

function AssistantMessage({ content }: { content: string }) {
  return (
    <ReactMarkdown
      components={{
        p: ({ children }) => (
          <p className="mb-3 last:mb-0">{children}</p>
        ),
        strong: ({ children }) => (
          <strong className="font-semibold text-white">{children}</strong>
        ),
        em: ({ children }) => (
          <em className="text-zinc-300">{children}</em>
        ),
        ul: ({ children }) => (
          <ul className="mb-3 list-disc space-y-1 pl-5 last:mb-0">
            {children}
          </ul>
        ),
        ol: ({ children }) => (
          <ol className="mb-3 list-decimal space-y-1 pl-5 last:mb-0">
            {children}
          </ol>
        ),
        li: ({ children }) => <li>{children}</li>,
        h2: ({ children }) => (
          <h2 className="mb-2 mt-4 font-semibold text-white first:mt-0">
            {children}
          </h2>
        ),
        h3: ({ children }) => (
          <h3 className="mb-2 mt-3 font-semibold text-white first:mt-0">
            {children}
          </h3>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [summary, setSummary] = useState("");
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function sendMessage(message: string) {
    const cleanMessage = message.trim();
    if (!cleanMessage || isLoading) return;

    setMessages((current) => [
      ...current,
      { role: "user", content: cleanMessage },
    ]);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: cleanMessage,
          history: messages,
          summary,
        }),
      });
      const data: ChatResponse & { error?: string } = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Celebsam could not answer.");
      }

      setMessages(data.history);
      setSummary(data.summary);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Celebsam could not answer.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  }

  function clearChat() {
    setMessages([]);
    setSummary("");
    setError("");
  }

  return (
    <main className="app-background relative min-h-screen overflow-hidden px-4 py-5 sm:px-6 sm:py-8">
      <div className="grid-overlay pointer-events-none absolute inset-0" />

      <div className="relative mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-5xl flex-col sm:min-h-[calc(100vh-4rem)]">
        <nav className="mb-5 flex items-center justify-between px-1 sm:mb-8">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl border border-lime-300/20 bg-lime-300/10 text-lime-300">
              <SparkIcon />
            </div>
            <div>
              <p className="font-semibold tracking-tight text-white">Celebsam</p>
              <p className="text-xs text-zinc-500">Celebrity intelligence, reimagined</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/8 bg-white/[0.04] px-3 py-2 text-xs text-zinc-400">
            <span className="size-2 rounded-full bg-lime-300 shadow-[0_0_12px_rgba(190,242,100,0.8)]" />
            Online
          </div>
        </nav>

        <section className="flex flex-1 flex-col overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/80 shadow-[0_24px_100px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          <header className="flex items-center justify-between border-b border-white/8 px-5 py-4 sm:px-7">
            <div>
              <h1 className="text-base font-semibold text-zinc-100">Chat with Celebsam</h1>
              <p className="mt-1 text-xs text-zinc-500">
                Ask about careers, facts, stories, and trivia
              </p>
            </div>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={clearChat}
                className="rounded-lg border border-white/8 px-3 py-2 text-xs text-zinc-400 transition hover:border-white/15 hover:bg-white/5 hover:text-zinc-200"
              >
                Clear chat
              </button>
            )}
          </header>

          <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
            {messages.length === 0 ? (
              <div className="mx-auto flex min-h-[360px] max-w-xl flex-col items-center justify-center text-center">
                <div className="mb-5 grid size-16 place-items-center rounded-2xl border border-lime-300/20 bg-lime-300/10 text-lime-300 shadow-[0_0_50px_rgba(163,230,53,0.12)]">
                  <SparkIcon />
                </div>
                <p className="mb-2 text-sm font-medium text-lime-300">Hello, I&apos;m Celebsam</p>
                <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  What do you want to know?
                </h2>
                <p className="mt-4 max-w-md text-sm leading-6 text-zinc-400">
                  Explore celebrity careers, surprising facts, and culture with a
                  chatbot that keeps the conversation flowing.
                </p>

                <div className="mt-8 flex w-full flex-col gap-2">
                  {starters.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => void sendMessage(starter)}
                      className="rounded-xl border border-white/8 bg-white/[0.035] px-4 py-3 text-left text-sm text-zinc-300 transition hover:border-lime-300/25 hover:bg-lime-300/[0.06] hover:text-white"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-5">
                {messages.map((message, index) => (
                  <div
                    key={`${message.role}-${index}`}
                    className={`message-enter flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[75%] ${
                        message.role === "user"
                          ? "rounded-br-md bg-lime-300 text-zinc-950"
                          : "rounded-bl-md border border-white/8 bg-white/[0.055] text-zinc-200"
                      }`}
                    >
                      {message.role === "assistant" ? (
                        <AssistantMessage content={message.content} />
                      ) : (
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      )}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="message-enter flex justify-start">
                    <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-white/8 bg-white/[0.055] px-4 py-4">
                      {[0, 1, 2].map((dot) => (
                        <span
                          key={dot}
                          className="typing-dot size-1.5 rounded-full bg-lime-300"
                        />
                      ))}
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>
            )}
          </div>

          <div className="border-t border-white/8 p-4 sm:p-5">
            {error && (
              <p role="alert" className="mb-3 text-center text-xs text-red-300">
                {error}
              </p>
            )}
            <form
              onSubmit={handleSubmit}
              className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.055] p-2 focus-within:border-lime-300/35 focus-within:ring-2 focus-within:ring-lime-300/10"
            >
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Celebsam anything..."
                aria-label="Chat message"
                rows={1}
                maxLength={1_000}
                disabled={isLoading}
                className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-lime-300 text-zinc-950 transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-500"
              >
                <SendIcon />
              </button>
            </form>
            <p className="mt-3 text-center text-[11px] text-zinc-600">
              Celebsam can make mistakes. Check important facts.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
