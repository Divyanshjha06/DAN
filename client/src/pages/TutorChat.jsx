import { useState } from "react";
import { Bot, Send } from "lucide-react";
import { api } from "../services/api";

function formatTutorMessage(content) {
  return content
    .replace(/\r\n/g, "\n")
    .replace(/(\S)\s+(#{2,3}\s+)/g, "$1\n\n$2")
    .replace(/(\S)\s+(\d+\.\s+\*\*)/g, "$1\n\n$2")
    .replace(/(\S)\s+(\d+\.\s+)/g, "$1\n$2")
    .replace(/(\S)\s+(-\s+\*\*)/g, "$1\n$2")
    .replace(/(\S)\s+(-\s+)/g, "$1\n$2")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function ChatMessage({ item }) {
  const isUser = item.role === "user";
  return (
    <div className={`max-w-[85%] rounded-lg p-3 text-sm leading-6 ${isUser ? "ml-auto bg-brand text-white" : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"}`}>
      <div className="whitespace-pre-wrap break-words">
        {isUser ? item.content : formatTutorMessage(item.content)}
      </div>
    </div>
  );
}

export default function TutorChat() {
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const send = async (event) => {
    event.preventDefault();
    if (!message.trim()) return;
    const userMessage = { role: "user", content: message };
    setMessages((current) => [...current, userMessage]);
    setMessage("");
    setLoading(true);
    const { data } = await api.post("/chat", { topic: topic || "General", message });
    setMessages((current) => [...current, { role: "assistant", content: data.answer }]);
    setLoading(false);
  };

  return (
    <section className="grid min-h-[calc(100vh-160px)] gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <aside className="panel h-fit">
        <Bot className="text-brand" />
        <h2 className="mt-4 text-3xl font-black">AI tutor</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">Ask doubts against your uploaded syllabus context. Use topic names for sharper retrieval.</p>
        <input className="input mt-6" placeholder="Topic, e.g. Thermodynamics" value={topic} onChange={(e) => setTopic(e.target.value)} />
      </aside>
      <div className="panel flex min-h-[620px] flex-col">
        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {messages.length === 0 && <p className="text-sm text-slate-500">Start with a question like "Explain this topic with a solved example."</p>}
          {messages.map((item, index) => (
            <ChatMessage key={index} item={item} />
          ))}
          {loading && <div className="w-fit rounded-lg bg-slate-100 p-3 text-sm dark:bg-slate-800">Thinking...</div>}
        </div>
        <form onSubmit={send} className="mt-4 flex gap-2">
          <input className="input" placeholder="Ask a doubt..." value={message} onChange={(e) => setMessage(e.target.value)} />
          <button className="btn-primary px-3" aria-label="Send"><Send size={18} /></button>
        </form>
      </div>
    </section>
  );
}
