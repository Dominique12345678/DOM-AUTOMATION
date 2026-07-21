import { useState, useEffect, useRef, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bot, MessageSquare, Send, Loader2, Trash2, X, Sparkles, Phone, Mail 
} from "lucide-react";
import { ChatMessage } from "../types";

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: "model",
      content: "Bonjour ! Je suis **DomBot**, le consultant IA de **DOM AUTOMATION** basé à Lomé, Togo. Comment puis-je vous aider aujourd'hui ? Je peux répondre à vos questions sur les chatbots alimentés par IA, concevoir une automatisation de flux de travail (workflows) ou vous aider à estimer votre ROI.",
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatLoading]);

  // Listen to custom 'open-chat' event to open widget from Header
  useEffect(() => {
    const handleOpenChat = () => {
      setIsOpen(true);
    };
    window.addEventListener("open-chat", handleOpenChat);
    return () => {
      window.removeEventListener("open-chat", handleOpenChat);
    };
  }, []);

  // Alert user of new messages if widget is closed
  useEffect(() => {
    if (!isOpen && chatMessages.length > 1) {
      setHasNewMessage(true);
    }
  }, [chatMessages, isOpen]);

  const handleSendMessage = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!userInput.trim() || chatLoading) return;

    const messageText = userInput;
    setUserInput("");
    setChatLoading(true);

    const userMsg: ChatMessage = {
      role: "user",
      content: messageText,
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);

    try {
      const history = chatMessages.map(msg => ({
        role: msg.role === "user" ? "user" : "model",
        content: msg.content
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: messageText, history })
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        if (res.status === 404 || text.includes("NOT_FOUND") || text.includes("404")) {
          throw new Error("SERVER_NOT_FOUND");
        }
        throw new Error(text || "Erreur de communication avec le serveur.");
      }

      const data = await res.json();
      const modelMsg: ChatMessage = {
        role: "model",
        content: data.text || "Désolé, je n'ai pas pu générer de réponse.",
        timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, modelMsg]);
    } catch (err: any) {
      console.error(err);
      
      let errorText = "Je rencontre actuellement une petite latence réseau. Pour avancer sur votre projet de chatbot ou de robotisation de processus, vous pouvez également me joindre directement par WhatsApp au **+228 91 69 69 23** ou m'envoyer un mail à **domautomation7@gmail.com** pour que nous planifiions un appel de diagnostic gratuit !";
      
      if (err.message === "SERVER_NOT_FOUND" || (err.message && err.message.includes("NOT_FOUND"))) {
        errorText = "Bonjour ! Je suis **DomBot** 🤖.\n\nJe détecte un problème de configuration d'hébergement : l'API `/api/chat` n'est pas trouvée (**Erreur 404 NOT_FOUND**). Cela signifie que votre plateforme d'hébergement (comme Vercel, Netlify ou GitHub Pages) est configurée en mode site purement statique et n'exécute pas le serveur Node backend `server.ts`.\n\n🛠️ **Comment résoudre cela en 1 minute ?**\nNous venons de créer les fonctions serverless compatibles Vercel dans le dossier `/api` de votre projet ! Pour les activer :\n1. **Poussez ces modifications sur votre GitHub** (les fichiers `/api/chat.ts` et `/api/submit-audit.ts` ont été créés et validés par nos soins).\n2. **Vercel déploiera automatiquement** ces fonctions serverless et votre chatbot fonctionnera instantanément !\n\n📞 En attendant, n'hésitez pas à nous contacter directement sur WhatsApp au **+228 91 69 69 23** ou par email à **domautomation7@gmail.com** pour lancer votre diagnostic gratuit !";
      }

      const failoverMsg: ChatMessage = {
        role: "model",
        content: errorText,
        timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, failoverMsg]);
    } finally {
      setChatLoading(false);
    }
  };

  const selectSuggestion = (text: string) => {
    setUserInput(text);
    // Submit suggestion on next tick
    setTimeout(() => {
      setUserInput("");
      setChatMessages(prev => [...prev, {
        role: "user",
        content: text,
        timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      }]);
      triggerSuggestionSend(text);
    }, 50);
  };

  const triggerSuggestionSend = async (text: string) => {
    setChatLoading(true);
    try {
      const history = chatMessages.map(msg => ({
        role: msg.role === "user" ? "user" : "model",
        content: msg.content
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history })
      });

      if (!res.ok) throw new Error("Server error");
      const data = await res.json();
      setChatMessages(prev => [...prev, {
        role: "model",
        content: data.text || "Désolé, je n'ai pas pu générer de réponse.",
        timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, {
        role: "model",
        content: "Je rencontre actuellement une petite latence réseau. Pour avancer sur votre projet de chatbot ou de robotisation de processus, rejoignez-nous directement sur WhatsApp au **+228 91 69 69 23** ou envoyez un mail à **domautomation7@gmail.com** !",
        timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      <AnimatePresence>
        {/* Toggle Floating Action Button */}
        {!isOpen && (
          <motion.button
            key="chat-toggle"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            whileHover={{ scale: 1.1, boxShadow: "0 0 25px rgba(6, 182, 212, 0.4)" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setIsOpen(true);
              setHasNewMessage(false);
            }}
            className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-600 text-slate-950 shadow-2xl border border-cyan-400/30 cursor-pointer"
          >
            <MessageSquare className="h-6 w-6 text-slate-950 animate-pulse" />
            
            {/* Status indicator */}
            <span className="absolute top-0 right-0 h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-slate-950" />
            
            {/* New message alert glow */}
            {hasNewMessage && (
              <span className="absolute -inset-1 rounded-full border-2 border-cyan-400 animate-ping opacity-60" />
            )}
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {/* Futuristic Chat Box Window */}
        {isOpen && (
          <motion.div
            key="chat-window"
            initial={{ opacity: 0, scale: 0.9, y: 50, x: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 50, x: 20 }}
            transition={{ type: "spring", stiffness: 260, damping: 25 }}
            className="w-[calc(100vw-32px)] max-w-[380px] sm:max-w-[420px] h-[520px] sm:h-[580px] rounded-3xl border border-white/10 bg-black/90 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_40px_rgba(6,182,212,0.15)] flex flex-col overflow-hidden"
          >
            {/* Header section inside widget */}
            <div className="bg-slate-950/80 px-5 py-4 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-400 to-indigo-500 p-[1px]">
                  <div className="flex h-full w-full items-center justify-center rounded-[9px] bg-slate-950">
                    <Bot className="h-5 w-5 text-cyan-400" />
                  </div>
                  {/* Pulsing online badge */}
                  <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 border border-slate-950 animate-pulse" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-xs sm:text-sm text-white flex items-center gap-1.5">
                    <span>DomBot</span>
                    <span className="text-[9px] bg-cyan-400/10 text-cyan-400 px-1.5 py-0.2 rounded font-mono">Conseiller IA</span>
                  </h4>
                  <p className="text-[10px] text-slate-500">
                    DOM AUTOMATION • Lomé, Togo
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                {/* Reset button */}
                <button
                  onClick={() => {
                    setChatMessages([
                      {
                        role: "model",
                        content: "Chat réinitialisé. Posez-moi vos questions sur nos intégrations Make, nos chatbots IA interactifs ou notre agence à Lomé, Togo !",
                        timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
                      }
                    ]);
                  }}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 border border-white/5 transition-all cursor-pointer"
                  title="Réinitialiser"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                {/* Close button */}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 border border-white/5 transition-all cursor-pointer"
                  title="Fermer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Chat conversation messages */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4 bg-black/40 custom-scrollbar">
              {chatMessages.map((msg, idx) => {
                const isModel = msg.role === "model";
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`flex ${isModel ? "justify-start" : "justify-end"}`}
                  >
                    <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                      isModel 
                        ? "bg-white/[0.04] text-slate-300 border border-white/5 rounded-tl-none shadow-md" 
                        : "bg-cyan-500 text-slate-950 font-medium rounded-tr-none shadow-lg shadow-cyan-500/10"
                    }`}>
                      {/* Bold words styling */}
                      <p className="whitespace-pre-line text-justify">
                        {msg.content.split("**").map((part, i) => 
                          i % 2 === 1 ? <strong key={i} className={isModel ? "text-cyan-400 font-bold" : "font-extrabold"}>{part}</strong> : part
                        )}
                      </p>
                      <div className={`text-[8px] font-mono mt-1.5 text-right ${
                        isModel ? "text-slate-500" : "text-slate-900/60"
                      }`}>
                        {msg.timestamp}
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {/* Loader when model thinks */}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/[0.02] rounded-2xl rounded-tl-none p-3.5 text-xs text-slate-400 border border-white/5 flex items-center gap-2">
                    <Loader2 className="h-3.5 w-3.5 text-cyan-400 animate-spin" />
                    <span className="font-mono text-[10px]">DomBot formule sa réponse...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Suggested quick chips */}
            <div className="bg-slate-950/80 px-4 py-2 flex gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none border-t border-white/5">
              {[
                "Coût d'un chatbot ?",
                "Démo WhatsApp ?",
                "Intégration Make ?",
                "Agence à Lomé ?"
              ].map((suggestion, sIdx) => (
                <button
                  key={sIdx}
                  onClick={() => selectSuggestion(suggestion)}
                  className="px-3 py-1 rounded-full bg-white/[0.03] hover:bg-cyan-500 hover:text-slate-950 border border-white/5 text-[10px] text-slate-400 transition-all duration-200 cursor-pointer shrink-0"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            {/* Input message form */}
            <form onSubmit={handleSendMessage} className="bg-slate-950 px-4 py-3.5 border-t border-white/5 flex gap-2">
              <input
                type="text"
                placeholder="Discutez en direct avec notre IA..."
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                disabled={chatLoading}
                className="flex-1 bg-black/60 border border-white/5 focus:border-cyan-500 text-xs sm:text-sm text-white placeholder-slate-500 rounded-xl px-4 py-2.5 outline-none focus:ring-1 focus:ring-cyan-500/20 transition-all font-sans"
              />
              <button
                type="submit"
                disabled={!userInput.trim() || chatLoading}
                className="w-10 h-10 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-900 text-slate-950 disabled:text-slate-600 rounded-xl font-bold flex items-center justify-center transition-all cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
