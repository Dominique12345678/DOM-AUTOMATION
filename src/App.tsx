import { useState, useEffect, useRef, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Zap, Bot, Calendar, MessageSquare, Phone, MapPin, Sparkles, 
  Send, Loader2, DollarSign, Clock, CheckCircle2, Building2, 
  ArrowRight, Shield, RefreshCw, Star, Trash2, HelpCircle, 
  ArrowUpRight, Mail, PhoneCall, Cpu, Database
} from "lucide-react";
import Header from "./components/Header";
import ServicesSection from "./components/ServicesSection";
import WorkflowSimulator from "./components/WorkflowSimulator";
import Timeline from "./components/Timeline";
import CaseStudies from "./components/CaseStudies";
import FaqSection from "./components/FaqSection";
import ParticleBackground from "./components/ParticleBackground";
import AiNetwork from "./components/AiNetwork";
import { ChatMessage, ProjectAuditForm } from "./types";
// @ts-ignore
import defaultLogo from "./assets/images/dom_automation_logo_1779783143322.png";

export default function App() {
  // Chat State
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

  // Contact form state
  const [formData, setFormData] = useState<ProjectAuditForm>({
    company: "",
    email: "",
    phone: "",
    manualHours: 12,
    hourlyRate: 25,
    focusedTopic: "both",
    additionalDetails: ""
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitMethod, setSubmitMethod] = useState<string>("gmail_smtp");
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatLoading]);

  // Send message to Gemini server API
  const handleSendMessage = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!userInput.trim() || chatLoading) return;

    const messageText = userInput;
    setUserInput("");
    setChatLoading(true);

    // Save prompt in conversation history
    const userMsg: ChatMessage = {
      role: "user",
      content: messageText,
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);

    try {
      // Map frontend messages into history structure expected by backend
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

  // Submit contact form to Gmail via backend
  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.company) return;
    setFormLoading(true);
    setFormError(null);

    try {
      const res = await fetch("/api/submit-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      let result: any = {};
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        result = await res.json();
      } else {
        const text = await res.text();
        if (res.status === 404 || text.includes("NOT_FOUND") || text.includes("404")) {
          throw new Error("SERVER_NOT_FOUND");
        }
        throw new Error(text || `Erreur serveur (${res.status})`);
      }

      if (!res.ok) {
        throw new Error(result.error || "Impossible d'envoyer la demande. Veuillez vérifier vos identifiants.");
      }

      console.log("Transmission réussie avec la méthode:", result.method);
      setSubmitMethod(result.method || "gmail_smtp");
      setFormSubmitted(true);
    } catch (err: any) {
      console.error("Erreur lors de la soumission de l'audit:", err);
      if (err.message === "SERVER_NOT_FOUND" || (err.message && err.message.includes("NOT_FOUND"))) {
        setFormError("SERVER_NOT_FOUND");
      } else {
        setFormError(err.message || "Erreur de connexion. Veuillez réessayer.");
      }
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0B10] text-slate-200 font-sans antialiased overflow-x-hidden relative">
      
      {/* Particle Background */}
      <ParticleBackground />
      
      {/* Dynamic Blurred Circles from "Sleek Interface" Theme */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-900/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-[800px] left-0 w-[450px] h-[450px] bg-cyan-900/10 blur-[130px] rounded-full pointer-events-none" />
      
      {/* Global Navigation Header Component */}
      <Header />

      {/* Hero Section following "Sleek Interface" spacing & italic design highlights */}
      <motion.section 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="relative px-4 sm:px-6 lg:px-8 py-20 sm:py-28 max-w-7xl mx-auto z-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero text branding */}
          <motion.div 
            initial={{ opacity: 0, x: -60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }}
            className="lg:col-span-7 flex flex-col gap-6"
          >
            <div className="inline-flex max-w-max items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400 text-xs font-bold tracking-widest uppercase mb-2">
              <Sparkles className="h-3 w-3 text-cyan-400 animate-pulse" />
              <span>INNOVATION & ROBOTISATION INDUSTRIELLE</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white leading-[1.1] tracking-tight">
              L'intelligence intuitive<br/>pour vos <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500 italic-none">processus</span>.
            </h1>

            <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-xl">
              DOM AUTOMATION redéfinit l'efficacité de vos opérations quotidiennes au Togo et à l'international. Nous concevons des écosystèmes sur mesure : chatbots IA conversationnels, orchestrations d'APIs tierces, et connexions automatiques d'outils cloud pour libérer votre croissance.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <a 
                href="#devis" 
                className="px-8 py-4 bg-cyan-500 text-slate-950 rounded-2xl font-bold tracking-wide shadow-xl shadow-cyan-500/15 hover:shadow-cyan-500/30 hover:scale-[1.02] transition-all text-center duration-200"
              >
                Lancer mon diagnostic
              </a>
              <a 
                href="#solutions" 
                className="px-8 py-4 bg-white/5 border border-white/10 text-white rounded-2xl font-semibold hover:bg-white/10 text-center transition-all duration-200"
              >
                Découvrir nos solutions
              </a>
            </div>

            {/* Quick trust metric badges with border-white/5 */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="grid grid-cols-3 gap-4 sm:gap-6 mt-12 bg-slate-950/40 border border-white/5 rounded-3xl p-4 sm:p-6 backdrop-blur-sm"
            >
              <div className="flex flex-col hover:scale-[1.03] transition-transform duration-300 cursor-default">
                <div className="text-2xl sm:text-3xl font-extrabold text-[#00FFF0] mb-1">90%</div>
                <div className="text-[10px] sm:text-xs text-slate-500 uppercase tracking-wider font-mono">De temps gagné</div>
              </div>
              <div className="flex flex-col border-x border-white/5 px-4 sm:px-6 hover:scale-[1.03] transition-transform duration-300 cursor-default">
                <div className="text-2xl sm:text-3xl font-extrabold text-indigo-400 mb-1">3 M+</div>
                <div className="text-[10px] sm:text-xs text-slate-500 uppercase tracking-wider font-mono">Actions exécutées</div>
              </div>
              <div className="flex flex-col hover:scale-[1.03] transition-transform duration-300 cursor-default">
                <div className="text-2xl sm:text-3xl font-extrabold text-purple-400 mb-1">24/7</div>
                <div className="text-[10px] sm:text-xs text-slate-500 uppercase tracking-wider font-mono">Disponibilité Bots</div>
              </div>
            </motion.div>
          </motion.div>

          {/* Interactive Hero Side Demonstration card (using Sleek Interface layout patterns) */}
          <motion.div 
            initial={{ opacity: 0, x: 60, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
            className="lg:col-span-5 flex justify-center lg:justify-end z-10 w-full"
          >
            <div className="w-full max-w-md bg-gradient-to-br from-[#131520] to-[#0D0E14] rounded-[40px] border border-white/10 p-6 sm:p-8 shadow-2xl relative overflow-hidden group">
              {/* Interactive Neural Network Background */}
              <div className="absolute inset-0 opacity-40 group-hover:opacity-60 transition-opacity duration-500 pointer-events-none">
                <AiNetwork />
              </div>
              <div className="flex justify-between items-center mb-8">
                <div className="flex flex-col">
                  <span className="text-xs text-slate-400 font-mono">Flux en Temps Réel</span>
                  <span className="text-xl font-bold text-white mt-0.5">Automate Triage client</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                  <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping" />
                </div>
              </div>

              {/* Steps overview */}
              <div className="space-y-4">
                <motion.div 
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                  whileHover={{ x: 6, scale: 1.01 }}
                  className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between hover:bg-white/[0.08] hover:border-emerald-500/20 transition-all duration-300 cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center text-xs font-mono text-emerald-400">
                      API
                    </div>
                    <div className="flex flex-col">
                      <span className="font-semibold text-xs sm:text-sm">Webhook Leads</span>
                      <span className="text-[10px] text-slate-500">Formulaire Web / Pubs</span>
                    </div>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                </motion.div>

                <motion.div 
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.65 }}
                  whileHover={{ x: 6, scale: 1.01 }}
                  className="p-4 bg-blue-600/10 rounded-2xl border border-cyan-500/20 flex items-center justify-between hover:bg-blue-600/15 hover:border-cyan-400/40 transition-all duration-300 cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center text-xs font-mono text-cyan-400">
                      IA
                    </div>
                    <div className="flex flex-col">
                      <span className="font-semibold text-xs sm:text-sm">Triage & Scoring</span>
                      <span className="text-[10px] text-cyan-400">Evalué par Gemini AI</span>
                    </div>
                  </div>
                  <div className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-500/30 animate-pulse">
                    95% Match
                  </div>
                </motion.div>

                <motion.div 
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.8 }}
                  whileHover={{ x: 6, scale: 1.01 }}
                  className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between hover:bg-white/[0.08] hover:border-purple-500/20 transition-all duration-300 cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center text-xs font-mono text-purple-400">
                      TXT
                    </div>
                    <div className="flex flex-col">
                      <span className="font-semibold text-xs sm:text-sm">Relance WhatsApp</span>
                      <span className="text-[10px] text-slate-500">Prendre RDV auto</span>
                    </div>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                </motion.div>
              </div>

              {/* Total performance metrics */}
              <div className="mt-8 pt-6 border-t border-white/5">
                <div className="flex justify-between text-xs text-slate-400 mb-2 font-mono">
                  <span>Temps d'exécution total</span>
                  <span className="text-emerald-400 font-bold">1.4 secondes</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "91.66%" }}
                    transition={{ duration: 1.5, ease: "easeOut", delay: 1 }}
                    className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Services Grid Section (Process, Chatbots, Integration, Audits) */}
      <ServicesSection />

      {/* Premium Client Case Studies */}
      <CaseStudies />

      {/* Eco-system Autonomizations & Tool Integrations Map */}
      <section id="solutions" className="py-20 bg-slate-950 relative overflow-hidden border-b border-white/5">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-indigo-500/5 rounded-full blur-[140px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-mono font-bold tracking-widest text-[#00FFF0] uppercase bg-[#00FFF0]/10 px-4 py-1.5 rounded-full border border-[#00FFF0]/20 inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00FFF0] animate-ping" />
              INTEGRATION HUB 360°
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white mt-4 mb-4">
              Connectez vos outils,<br/>automatisez votre croissance.
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              DOM AUTOMATION conçoit des pipelines robustes associant les plus grandes API pour fluidifier votre quotidien. Fini la ressaisie manuelle de données entre vos formulaires, CRM et outils de messagerie.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Col: Core values with clean micro-animations */}
            <div className="lg:col-span-5 space-y-8">
              <div className="flex flex-col gap-2">
                <h3 className="text-2xl font-bold text-white tracking-tight">Notre expertise d'intégration</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Nous sommes certifiés sur les plateformes d'orchestration de référence. Nous connectons tout logiciel possédant une API (REST, GraphQL, Webhook) pour automatiser vos tâches fastidieuses et fiabiliser vos flux de données.
                </p>
              </div>

              <div className="space-y-4">
                {[
                  {
                    title: "Make.com (ex-Integromat)",
                    desc: "Création de scénarios visuels complexes avec gestion d'erreurs en cascade et synchronisations en temps réel.",
                    badge: "Partenaire Expert"
                  },
                  {
                    title: "WhatsApp Business API",
                    desc: "Déploiement de bots intelligents auto-apprenants et de messagerie transactionnelle pour une relation client instantanée.",
                    badge: "Messageries IA"
                  },
                  {
                    title: "n8n & Zapier",
                    desc: "Hébergement de flux souverains hautement sécurisés et automatisation polyvalente pour s'adapter à toutes vos contraintes.",
                    badge: "Souveraineté des données"
                  }
                ].map((item, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, x: -25 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1, duration: 0.4 }}
                    className="p-5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-cyan-500/30 transition-all duration-300 group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-bold text-white text-base group-hover:text-cyan-400 transition-colors">{item.title}</span>
                      <span className="text-[10px] uppercase tracking-wider font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-500/20">
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Right Col: High Tech Live Workflow Canvas Visualizer */}
            <div className="lg:col-span-7">
              <div className="p-1 rounded-3xl bg-gradient-to-tr from-cyan-500/20 via-indigo-500/10 to-transparent">
                <div className="bg-[#0D0E15] border border-white/10 rounded-[22px] p-6 sm:p-8 relative overflow-hidden shadow-2xl">
                  
                  {/* Grid background effect */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f29370a_1px,transparent_1px),linear-gradient(to_bottom,#1f29370a_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />

                  <div className="flex justify-between items-center mb-8 relative z-10">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs text-slate-400 font-mono uppercase tracking-widest">Générateur de flux actif</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">DOM_ORCHESTRATOR_V2</span>
                  </div>

                  {/* Flow Map Visualizer */}
                  <div className="space-y-8 relative z-10">
                    
                    {/* Source row */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 bg-[#131522] border border-white/10 rounded-2xl p-3.5 pr-6 shadow-lg">
                        <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold">
                          W
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-mono text-[#00FFF0]">DÉCLENCHEUR</span>
                          <span className="text-sm font-semibold text-white">Prospect WhatsApp</span>
                        </div>
                      </div>

                      {/* Connection lines anim */}
                      <div className="flex-1 h-[2px] mx-4 bg-gradient-to-r from-cyan-500 to-indigo-500 relative overflow-hidden">
                        <div className="absolute top-0 bottom-0 left-0 w-8 bg-white/80 blur-sm animate-[move_2s_infinite_linear]" />
                      </div>

                      <div className="flex items-center gap-3 bg-[#131522] border border-white/10 rounded-2xl p-3.5 pr-6 shadow-lg">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold font-mono">
                          M
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-mono text-purple-400">ROUTEUR</span>
                          <span className="text-sm font-semibold text-white">Scénario Make.com</span>
                        </div>
                      </div>
                    </div>

                    {/* Vertical path divider to branches */}
                    <div className="w-full flex justify-center py-1">
                      <div className="h-8 w-[2px] bg-gradient-to-b from-purple-500 to-indigo-500 relative">
                        <div className="absolute left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
                      </div>
                    </div>

                    {/* Target branches grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      
                      <div className="p-4 rounded-xl bg-slate-900 border border-white/5 hover:border-emerald-500/30 transition-colors">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-3">
                          <Database className="h-4 w-4" />
                        </div>
                        <span className="block text-xs font-semibold text-white">Airtable CRM</span>
                        <span className="text-[10px] text-slate-500 block mt-0.5">Données synchronisées</span>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-900 border border-white/5 hover:border-blue-500/30 transition-colors">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-400 flex items-center justify-center mb-3">
                          <Mail className="h-4 w-4" />
                        </div>
                        <span className="block text-xs font-semibold text-white">Facturation</span>
                        <span className="text-[10px] text-slate-500 block mt-0.5">Devis généré & par mail</span>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-900 border border-white/5 hover:border-purple-500/30 transition-colors">
                        <div className="w-8 h-8 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center mb-3">
                          <Cpu className="h-4 w-4" />
                        </div>
                        <span className="block text-xs font-semibold text-white">Gemini IA</span>
                        <span className="text-[10px] text-slate-500 block mt-0.5">Analyse IA qualifiée</span>
                      </div>

                    </div>

                    {/* Performance metrics banner */}
                    <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                          <Zap className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="block text-xs font-semibold text-white">Vitesse d'exécution moyenne</span>
                          <span className="text-[10px] text-slate-400">Délai moyen de transmission d'événements</span>
                        </div>
                      </div>
                      <span className="text-lg font-bold font-mono text-[#00FFF0] bg-[#00FFF0]/10 px-3 py-1 rounded-xl border border-[#00FFF0]/10 shrink-0">
                        &lt; 0.8 Sec
                      </span>
                    </div>

                  </div>

                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Interactive Drag & Drop Workflow Simulator Section */}
      <div id="simulator">
        <WorkflowSimulator />
      </div>

      {/* Real-time Interactive Sandbox Console / Chatbot Trial (Client sandbox) */}
      <section id="chat-assistant" className="py-20 bg-slate-900/40 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase bg-cyan-950/40 px-3 py-1 rounded-full border border-cyan-500/20">
              INTERFACE PILOTE IA
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white mt-4 mb-4">
              Discutez avec notre Assistant Virtuel
            </h2>
            <p className="text-slate-400">
              Testez en direct notre technologie d'assistant intelligent. Posez-lui vos questions sur l'automatisation, nos tarifs, notre expertise ou planifiez directement un devis.
            </p>
          </div>

          {/* Sandbox Mock iPhone Desktop Console Wrapper */}
          <div className="max-w-4xl mx-auto">
            <div className="rounded-3xl border border-white/10 bg-slate-950/90 shadow-2xl relative overflow-hidden">
              
              {/* Header inside device */}
              <div className="bg-slate-950 px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-400 to-indigo-500 p-[1px]">
                    <div className="flex h-full w-full items-center justify-center rounded-[9px] bg-slate-950">
                      <Bot className="h-5 w-5 text-cyan-400" />
                    </div>
                    {/* Pulsing online badge */}
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-slate-950" />
                  </div>
                  <div>
                    <h4 className="font-display font-medium text-sm text-white flex items-center gap-1.5">
                      <span>DomBot</span>
                      <span className="text-[10px] bg-cyan-400/10 text-cyan-400 px-1.5 py-0.2 rounded font-mono">Expert</span>
                    </h4>
                    <p className="text-[10px] sm:text-xs text-slate-500">
                      Conseiller virtuel • DOM AUTOMATION
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Action stats */}
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Gemini 3.5 Flash Active
                  </span>
                  
                  {/* Reset chat button */}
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
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 border border-slate-800 transition-all cursor-pointer"
                    title="Réinitialiser"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Chat messages canvas container */}
              <div className="h-[380px] overflow-y-auto px-6 py-6 space-y-4 bg-[#0B0D16]">
                {chatMessages.map((msg, idx) => {
                  const isModel = msg.role === "model";
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                      className={`flex ${isModel ? "justify-start" : "justify-end"}`}
                    >
                      <div className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                        isModel 
                          ? "bg-slate-900/60 text-slate-300 border border-slate-800/80 rounded-tl-none" 
                          : "bg-cyan-500 text-slate-950 font-medium rounded-tr-none"
                      }`}>
                        {/* Process simple markdown like bolding */}
                        <p className="whitespace-pre-line">
                          {msg.content.split("**").map((part, i) => 
                            i % 2 === 1 ? <strong key={i} className={isModel ? "text-cyan-400" : "font-extrabold"}>{part}</strong> : part
                          )}
                        </p>
                        <div className={`text-[9px] font-mono mt-2 text-right ${
                          isModel ? "text-slate-500" : "text-slate-900/70"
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
                    <div className="bg-slate-900/60 rounded-2xl rounded-tl-none p-4 text-xs text-slate-400 border border-slate-800/80 flex items-center gap-2">
                      <Loader2 className="h-4 w-4 text-cyan-400 animate-spin" />
                      <span>DomBot étudie votre requête...</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input section form */}
              <form onSubmit={handleSendMessage} className="bg-slate-950/70 border-t border-slate-800/80 p-4 flex gap-2">
                <input
                  type="text"
                  placeholder="Posez votre question (ex: Combien coûte un chatbot ? Comment intégrer Make ?)"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  disabled={chatLoading}
                  className="flex-1 bg-[#0A0B10] border border-slate-800/80 focus:border-cyan-500 text-xs sm:text-sm text-white placeholder-slate-500 rounded-xl px-4 py-3 outline-none focus:ring-1 focus:ring-cyan-500/20 transition-all"
                />
                
                <button
                  type="submit"
                  disabled={!userInput.trim() || chatLoading}
                  className="px-4 bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 rounded-xl font-bold flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>

            {/* Suggested prompts buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs">
              <span className="text-slate-500 font-mono">Suggestions:</span>
              {[
                "Quel est le coût moyen ?",
                "Faites-vous des chatbots WhatsApp ?",
                "Quels outils automatisez-vous ?",
                "Êtes-vous situé à Lomé ?"
              ].map((suggestion, sIdx) => (
                <button
                  key={sIdx}
                  onClick={() => {
                    setUserInput(suggestion);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-all duration-250 cursor-pointer hover:scale-[1.03] active:scale-[0.97] hover:border-cyan-500/20"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Premium Methodology 5-step timeline */}
      <Timeline />

      {/* Professional Devis Section & Booking Hub */}
      <section id="devis" className="py-20 bg-[#0A0B10] relative overflow-hidden border-t border-slate-900/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            
            {/* Information direct details */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <span className="text-xs font-mono font-bold tracking-widest text-cyan-400 bg-cyan-900/25 px-3 py-1 rounded-full border border-cyan-500/30">
                  DISCUTER DE VOTRE PROJET
                </span>
                
                <h2 className="font-display text-3xl sm:text-4.5xl font-extrabold tracking-tight text-white mt-4 mb-4">
                  Prêt à libérer votre productivité ?
                </h2>
                
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-6">
                  Remplissez notre formulaire de diagnostic rapide à droite ou réservez un créneau directement dans notre agenda en sélectionnant l'option adéquate. Nos ingénieurs basés à Lomé étudient votre besoin sous 24h.
                </p>

                {/* Real interactive contacts link cards */}
                <div className="space-y-4">
                  <a
                    href="mailto:domautomation7@gmail.com"
                    className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-cyan-400/40 hover:bg-slate-900/70 transition-all duration-300"
                  >
                    <div className="h-10 w-10 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-xl flex items-center justify-center shrink-0">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-500">EMAIL PROFESSIONNEL</span>
                      <span className="text-sm text-white font-semibold">domautomation7@gmail.com</span>
                    </div>
                  </a>

                  <a
                    href="https://wa.me/22891696923"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-emerald-400/40 hover:bg-slate-900/70 transition-all duration-300"
                  >
                    <div className="h-10 w-10 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl flex items-center justify-center shrink-0">
                      <PhoneCall className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-500">TÉLÉPHONE / WHATSAPP</span>
                      <span className="text-sm text-white font-semibold">+228 91 69 69 23</span>
                    </div>
                  </a>

                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 shrink-0">
                    <div className="h-10 w-10 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl flex items-center justify-center shrink-0">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-500">SIÈGE SOCIAL</span>
                      <span className="text-sm text-white font-semibold">Lomé, Togo • Hub Opérations</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Fast guarantee notes */}
              <div className="border-t border-slate-900 pt-6 mt-6 flex items-center gap-2.5 text-xs text-slate-500">
                <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                <span>Diagnostic gratuit sans engagement de votre part</span>
              </div>
            </div>

            {/* Interactive Request Form */}
            <div className="lg:col-span-7 bg-slate-900/20 border border-slate-800/80 rounded-3xl p-6 sm:p-8 backdrop-blur-sm relative">
              
              <AnimatePresence mode="wait">
                {!formSubmitted ? (
                  <motion.form 
                    key="dev-form"
                    onSubmit={handleContactSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="border-b border-white/5 pb-4">
                      <h3 className="font-display font-extrabold text-xl text-white">Demande d'Audit Opérationnel</h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Évaluez avec précision vos opportunités d'économie d'échelle. Un ingénieur prendra contact.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-mono text-slate-400 mb-1.5 font-bold">NOM COMPLET / ENTREPRISE</label>
                        <input
                          type="text"
                          required
                          placeholder="Ex: Dominique KOTOYA"
                          value={formData.company}
                          onChange={(e) => setFormData({...formData, company: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 text-xs sm:text-sm text-slate-200 rounded-xl px-4 py-3 outline-none focus:border-cyan-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-mono text-slate-400 mb-1.5 font-bold">ADRESSE DE CONTACT EMAIL</label>
                        <input
                          type="email"
                          required
                          placeholder="Ex: service@domaine.com"
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 text-xs sm:text-sm text-slate-200 rounded-xl px-4 py-3 outline-none focus:border-cyan-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-mono text-slate-400 mb-1.5 font-bold">TÉLÉPHONE (AVEC INDICATIF)</label>
                        <input
                          type="text"
                          required
                          placeholder="Ex: +228 91 69 69 23"
                          value={formData.phone}
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 text-xs sm:text-sm text-slate-200 rounded-xl px-4 py-3 outline-none focus:border-cyan-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-mono text-slate-400 mb-1.5 font-bold">SERVICE REQUIS</label>
                        <select
                          value={formData.focusedTopic}
                          onChange={(e: any) => setFormData({...formData, focusedTopic: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 text-xs sm:text-sm text-slate-200 rounded-xl px-4 py-3 outline-none focus:border-cyan-500 h-[46px]"
                        >
                          <option value="both">Both (Chatbot + Workflows)</option>
                          <option value="chatbot">Chatbot IA WhatsApp</option>
                          <option value="automation">Automatisation de Flux Make</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-mono text-slate-400 mb-1.5 font-bold">DÉCRIVEZ VOS TÂCHES À AUTOMATISER</label>
                      <textarea
                        rows={4}
                        placeholder="Quels logiciels clés utilisez-vous ? Ex: Je veux connecter mes leads Facebook Ads à Google Sheets et envoyer un WhatsApp instantané."
                        value={formData.additionalDetails}
                        onChange={(e) => setFormData({...formData, additionalDetails: e.target.value})}
                        className="w-full bg-slate-950 border border-slate-800 text-xs sm:text-sm text-slate-200 rounded-xl p-4 outline-none focus:border-cyan-500 resize-none"
                      />
                    </div>

                    {formError && (
                      formError === "SERVER_NOT_FOUND" ? (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="p-5 bg-amber-500/10 border border-amber-500/30 text-slate-300 text-xs rounded-2xl flex flex-col gap-3"
                        >
                          <span className="font-bold text-amber-400 block text-sm">⚠️ SERVICE BACKEND NON TROUVÉ (Erreur 404 NOT_FOUND)</span>
                          <p className="leading-relaxed text-[11px] text-slate-400">
                            Votre site est actuellement hébergé en mode statique (ex: Vercel, Netlify) et ne fait pas tourner notre serveur backend Node.js. 
                          </p>
                          <div className="p-3 bg-slate-950/80 rounded-xl font-mono text-[10px] text-amber-500/80 border border-amber-500/10 space-y-1">
                            <span className="font-bold block text-white">🛠️ RÉSOLUTION VERCEL SERVERLESS :</span>
                            <p>1. Poussez ce code sur votre dépôt GitHub.</p>
                            <p>2. Vercel détectera automatiquement le nouveau dossier <code className="text-white">/api</code> que nous venons de créer pour vous !</p>
                            <p>3. Vos formulaires et votre chatbot fonctionneront instantanément en production.</p>
                          </div>
                          <p className="font-bold text-white text-[12px] mt-1">
                            Envoyez directement votre demande d'audit en un clic :
                          </p>
                          
                          <div className="flex flex-col sm:flex-row gap-3">
                            <a
                              href={`https://wa.me/22891696923?text=${encodeURIComponent(
                                `Bonjour DOM AUTOMATION, je viens de remplir un formulaire d'audit :\n\n- Société : ${formData.company}\n- Email : ${formData.email}\n- Téléphone : ${formData.phone || "Non spécifié"}\n- Service : ${formData.focusedTopic}\n- Détails : ${formData.additionalDetails || "Aucun"}`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 py-3 px-4 bg-emerald-500 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-1.5 hover:bg-emerald-600 transition-all text-center text-xs select-none shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20"
                            >
                              <Phone className="h-3.5 w-3.5 animate-bounce" />
                              <span>WhatsApp (Instant)</span>
                            </a>
                            
                            <a
                              href={`mailto:domautomation7@gmail.com?subject=${encodeURIComponent(
                                `Audit DOM AUTOMATION - ${formData.company}`
                              )}&body=${encodeURIComponent(
                                `Bonjour DOM AUTOMATION,\n\nVoici ma demande d'audit de processus :\n\n- Entreprise : ${formData.company}\n- Email : ${formData.email}\n- Téléphone : ${formData.phone || "Non spécifié"}\n- Service requis : ${formData.focusedTopic}\n\nTâches à automatiser :\n${formData.additionalDetails || "Aucune description"}\n\nMerci.`
                              )}`}
                              className="flex-1 py-3 px-4 bg-cyan-500 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-1.5 hover:bg-cyan-600 transition-all text-center text-xs select-none shadow-md shadow-cyan-500/10 hover:shadow-cyan-500/20"
                            >
                              <Mail className="h-3.5 w-3.5" />
                              <span>Envoyer par Email</span>
                            </a>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl flex flex-col gap-1 font-mono"
                        >
                          <span className="font-bold">⚠️ ÉCHEC DE TRANSMISSION GMAIL SMTP:</span>
                          <p>{formError}</p>
                          <span className="text-[10px] text-rose-400/70 mt-1">
                            💡 Conseil : Vérifiez que l'adresse Gmail et le mot de passe d'application généré dans votre fichier .env sont bien corrects et sans quotes.
                          </span>
                        </motion.div>
                      )
                    )}

                    <button
                      type="submit"
                      disabled={formLoading}
                      className="w-full h-12 bg-cyan-500 text-slate-950 font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-cyan-600 disabled:bg-slate-800 disabled:text-slate-500 cursor-pointer select-none transition-all duration-200"
                    >
                      {formLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Calcul de simulation en cours...</span>
                        </>
                      ) : (
                        <>
                          <span>Soumettre ma demande d'audit</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </motion.form>
                ) : (
                  <motion.div
                    key="success-form"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="h-full flex flex-col justify-center items-center text-center py-12"
                  >
                    <div className="relative mb-6">
                      <div className="h-16 w-16 bg-gradient-to-tr from-[#00FFF0] to-[#818cf8] p-[1px] rounded-2xl flex items-center justify-center shadow-lg shadow-[#00FFF0]/10">
                        <img 
                          src={defaultLogo} 
                          alt="DOM AUTOMATION" 
                          className="h-full w-full object-cover rounded-[15px]"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="absolute -right-2 -bottom-2 h-7 w-7 bg-emerald-500 border-4 border-slate-950 rounded-full flex items-center justify-center">
                        <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                      </div>
                    </div>

                    <h3 className="font-display font-extrabold text-2xl text-white">✓ Demande d'audit reçue</h3>
                    <p className="text-slate-400 text-sm mt-3 max-w-sm">
                      Merci pour votre confiance, <strong className="text-white">{formData.company}</strong> ! Notre système d'automatisation a traité votre demande pour le service <strong className="text-cyan-400 uppercase">{formData.focusedTopic}</strong>.
                    </p>

                    {/* If SMTP was blocked/reused fallback, show CTA buttons */}
                    {(submitMethod === "failover_simulation" || submitMethod === "preview_simulation") ? (
                      <div className="mt-6 p-5 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl text-xs text-slate-300 text-left max-w-md space-y-3">
                        <span className="font-bold text-yellow-400 block mb-1">💡 ACTION COMPLÉMENTAIRE RECOMMANDÉE</span>
                        <p className="leading-relaxed text-[11px] text-slate-400">
                          L'envoi automatique direct par email SMTP est actuellement indisponible (par exemple, si vos secrets GMAIL ne sont pas configurés ou si l'hébergeur bloque les ports e-mail de sortie). 
                        </p>
                        <p className="font-bold text-white text-[12px]">
                          Veuillez transmettre votre demande d'audit en un clic via l'une de ces méthodes instantanées :
                        </p>
                        
                        <div className="flex flex-col sm:flex-row gap-3 pt-1">
                          <a
                            href={`https://wa.me/22891696923?text=${encodeURIComponent(
                              `Bonjour DOM AUTOMATION, je viens de remplir un formulaire d'audit :\n\n- Société : ${formData.company}\n- Email : ${formData.email}\n- Téléphone : ${formData.phone || "Non spécifié"}\n- Service : ${formData.focusedTopic}\n- Détails : ${formData.additionalDetails || "Aucun"}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 py-3 px-4 bg-emerald-500 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-1.5 hover:bg-emerald-600 transition-all text-center text-xs select-none shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            <span>WhatsApp (Recommandé)</span>
                          </a>
                          
                          <a
                            href={`mailto:domautomation7@gmail.com?subject=${encodeURIComponent(
                              `Audit DOM AUTOMATION - ${formData.company}`
                            )}&body=${encodeURIComponent(
                              `Bonjour DOM AUTOMATION,\n\nVoici ma demande d'audit de processus :\n\n- Entreprise : ${formData.company}\n- Email : ${formData.email}\n- Téléphone : ${formData.phone || "Non spécifié"}\n- Service requis : ${formData.focusedTopic}\n\nTâches à automatiser :\n${formData.additionalDetails || "Aucune description"}\n\nMerci.`
                            )}`}
                            className="flex-1 py-3 px-4 bg-cyan-500 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-1.5 hover:bg-cyan-600 transition-all text-center text-xs select-none shadow-md shadow-cyan-500/10 hover:shadow-cyan-500/20"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            <span>Envoyer par Email</span>
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-8 p-5 bg-slate-950/80 border border-white/5 rounded-2xl text-xs font-mono text-slate-400 text-left max-w-md space-y-2">
                        <span className="font-bold text-[#00FFF0] block mb-1">=== RAPPORT DE ROUTAGE IA & GMAIL ===</span>
                        <p>• <span className="text-slate-500">Statut :</span> Transmis au serveur avec succès</p>
                        <p>• <span className="text-slate-500">Destination :</span> <span className="text-[#00FFF0]">domautomation7@gmail.com</span> et <span className="text-indigo-400">kotoyaodominique@gmail.com</span></p>
                        <p>• <span className="text-slate-500">Ticket de suivi :</span> <span className="text-emerald-400 font-bold">DOM_FLOW_${(Math.random() * 1000).toFixed(0)}</span></p>
                        <div className="mt-3 pt-3 border-t border-white/5 text-[10px] text-slate-500 leading-relaxed">
                          💡 <strong>Config GMAIL active :</strong> Les requêtes de votre site web sont directement relayées dans votre boîte de réception Gmail.
                        </div>
                      </div>
                    )}

                    <button
                      onClick={() => setFormSubmitted(false)}
                      className="mt-8 text-xs font-mono underline text-slate-500 hover:text-white cursor-pointer transition-colors"
                    >
                      Soumettre une nouvelle demande
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
          </div>
        </div>
      </section>

      {/* Premium FAQ accordion section */}
      <FaqSection />

      {/* Footer matching exactly the "Sleek Interface" look & feel */}
      <footer className="px-4 sm:px-12 py-10 border-t border-white/5 bg-[#0D0E14] relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex flex-col sm:flex-row gap-8 sm:gap-12">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Email Professionnel</span>
              <a href="mailto:domautomation7@gmail.com" className="text-xs sm:text-sm text-white hover:text-cyan-400 transition-colors">
                domautomation7@gmail.com
              </a>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Localisation</span>
              <span className="text-xs sm:text-sm text-white">Lomé, Togo (Afrique de l'Ouest)</span>
            </div>
          </div>
          
          <div className="flex flex-col items-center sm:items-end gap-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 relative">
                <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping" />
              </span>
              <span className="text-xs font-medium text-slate-400">Systèmes opérationnels - Mise à jour 2026</span>
            </div>
            <span className="text-[10px] font-mono text-slate-600">
              © 2026 DOM AUTOMATION. Tous droits réservés.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
