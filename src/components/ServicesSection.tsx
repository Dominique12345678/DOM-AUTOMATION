import React, { useState, useRef, MouseEvent } from "react";
import { motion } from "motion/react";
import { Zap, Bot, Database, BarChart3, CheckSquare, Sparkles, ArrowRight } from "lucide-react";

interface SolutionItem {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  badge: string;
  techStack: string[];
  features: string[];
  colorClass: string;
  gradientColors: string;
}

const solutions: SolutionItem[] = [
  {
    id: "process-automation",
    title: "Automatisation de Processus (Workflows)",
    description: "Éliminez les workflows manuels administratifs répétitifs. Nous modélisons et déployons des chaînes de transfert automatique de données.",
    icon: <Zap className="h-6 w-6 text-[#00FFF0]" />,
    badge: "Productivité x10",
    techStack: ["Make.com", "Zapier", "n8n", "Google Script"],
    features: [
      "Synchronisation automatique de formulaires et de leads vers le CRM",
      "Émission et relances automatiques de facturation (Stripe, Pennylane)",
      "Alertes d'équipes instantanées sur Slack ou MS Teams",
      "Fichiers d'audit et reportings générés automatiquement chaque semaine"
    ],
    colorClass: "from-[#00FFF0]/20 to-blue-500/5 border-[#00FFF0]/30 text-[#00FFF0]",
    gradientColors: "from-[#00FFF0] via-blue-500 to-[#818cf8]"
  },
  {
    id: "ai-chatbots",
    title: "Chatbots IA Intelligents 24h/7",
    description: "Des agents conversationnels entraînés sur vos données d'entreprise pour capter, qualifier et convertir vos prospects jour et nuit.",
    icon: <Bot className="h-6 w-6 text-purple-400" />,
    badge: "Disponibilité Non-Stop",
    techStack: ["WhatsApp API", "Voiceflow", "ManyChat", "Gemini / OpenAI"],
    features: [
      "Chatbot WhatsApp connecté pour répondre aux FAQs instantanément",
      "Qualification automatique des prospects et prise de RDV directe",
      "Intégration transparente pour notifier un humain si nécessaire",
      "Support multilingue avancé personnalisé selon votre marque"
    ],
    colorClass: "from-purple-500/20 to-pink-500/5 border-purple-500/30 text-purple-400",
    gradientColors: "from-purple-500 via-fuchsia-400 to-pink-500"
  },
  {
    id: "system-integration",
    title: "Intégration de Systèmes & APIs",
    description: "Faites dialoguer vos outils logiciels en un écosystème unique. Plus de silos de données, juste une productivité collaborative fluide.",
    icon: <Database className="h-6 w-6 text-amber-400" />,
    badge: "Zéro Silo",
    techStack: ["HubSpot CRM", "Notion API", "Airtable", "Webhooks REST"],
    features: [
      "Passerelles bidirectionnelles d'APIs tierces ou propriétaires",
      "Centralisation de base de données prospects (Single Source of Truth)",
      "Liaisons automatiques d'inventaires e-commerce et de gestion",
      "Sauvegardes de sécurité cryptées automatiques dans le Cloud"
    ],
    colorClass: "from-amber-500/20 to-orange-500/5 border-amber-500/30 text-amber-400",
    gradientColors: "from-amber-500 via-orange-400 to-yellow-500"
  },
  {
    id: "audit-consulting",
    title: "Audit & Consultation Stratégique",
    description: "Nous étudions l'ossature opérationnelle de votre entreprise pour identifier les pertes de temps et dresser votre plan d'automatisation.",
    icon: <BarChart3 className="h-6 w-6 text-emerald-400" />,
    badge: "Diagnostic Offert",
    techStack: ["Analyse de flux", "Calcul ROI", "Conseil Ops", "Formation"],
    features: [
      "Cartographie précise de vos processus métiers",
      "Calcul des économies de coûts mensuelles et projet d'amortissement",
      "Prototype de flux câblé sous 48h de démonstration",
      "Formation et accompagnement au changement pour vos collaborateurs"
    ],
    colorClass: "from-emerald-500/20 to-teal-500/5 border-emerald-500/30 text-emerald-400",
    gradientColors: "from-emerald-500 via-teal-400 to-cyan-500"
  }
];

// Interactive 3D Tilt Card component
function ServiceCard({ sol, index }: { sol: SolutionItem; index: number; key?: any }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    
    // Calculate cursor positions relative to card middle
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left - width / 2;
    const mouseY = e.clientY - rect.top - height / 2;
    
    // Warping factor
    const tiltX = -(mouseY / height) * 12; // tilt depth max 12 deg
    const tiltY = (mouseX / width) * 12;

    setRotateX(tiltX);
    setRotateY(tiltY);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, delay: index * 0.15, ease: "easeOut" }}
      className="perspective-[1000px] w-full"
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transformStyle: "preserve-3d",
          transition: isHovered ? "none" : "all 0.5s cubic-bezier(0.25, 1, 0.5, 1)",
        }}
        className="group relative flex flex-col justify-between rounded-3xl border bg-[#0B0F1B]/90 border-slate-800 p-6 sm:p-8 backdrop-blur-md shadow-xl hover:shadow-2xl hover:shadow-cyan-500/5 overflow-hidden h-full cursor-pointer select-none"
      >
        {/* Glow Hover background effect */}
        <div 
          style={{
            transform: "translateZ(30px)",
            transition: "all 0.3s ease",
          }}
          className="absolute inset-0 bg-radial-gradient from-cyan-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 duration-500 pointer-events-none"
        />

        <div style={{ transform: "translateZ(20px)" }} className="relative z-10">
          {/* Header row: Icon, Badge */}
          <div className="flex items-center justify-between mb-8">
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-b ${sol.colorClass} border shadow-lg`}>
              {sol.icon}
            </div>
            <span className="text-[10px] font-mono font-bold tracking-wider px-3 py-1 rounded-full bg-slate-950/80 border border-slate-800 text-slate-300">
              {sol.badge}
            </span>
          </div>

          {/* Heading */}
          <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-4 group-hover:text-cyan-300 transition-colors">
            {sol.title}
          </h3>
          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-6">
            {sol.description}
          </p>

          {/* Features checkmarks list */}
          <div className="mb-8">
            <h4 className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-4 font-mono">Fonctionnalités Clés :</h4>
            <ul className="space-y-3">
              {sol.features.map((feat, fIdx) => (
                <li key={fIdx} className="flex items-start gap-3 text-xs text-slate-300">
                  <CheckSquare className="h-4 w-4 text-cyan-400 mt-0.5 shrink-0" />
                  <span className="leading-relaxed">{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Technologies footer */}
        <div style={{ transform: "translateZ(10px)" }} className="pt-6 border-t border-slate-800/80 flex flex-wrap gap-2 items-center relative z-10">
          <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500 mr-1.5">Tech Stack:</span>
          {sol.techStack.map((tech) => (
            <span
              key={tech}
              className="text-[10px] font-mono px-2.5 py-1 rounded-lg bg-slate-950 text-slate-400 border border-slate-800/60"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Glow outline on active hover */}
        <div className={`absolute inset-0 border border-cyan-500/20 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`} />
      </div>
    </motion.div>
  );
}

export default function ServicesSection() {
  return (
    <section id="solutions" className="py-24 bg-[#070A13] relative overflow-hidden">
      {/* Aurora glow flare backdrop */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header content section with elegant reveals */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-semibold text-slate-300 mb-6 font-mono tracking-widest"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
            <span>SOLUTIONS DIGITALES DE POINTE</span>
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-6"
          >
            Optimisez vos opérations avec{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              l'Intelligence Artificielle
            </span>
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-slate-400 text-sm sm:text-base leading-relaxed"
          >
            Nous libérons vos collaborateurs des tâches lourdes pour qu'ils se consacrent à l'essentiel : votre croissance. Découvrez nos 4 axes majeurs d'intervention d'ingénierie.
          </motion.p>
        </div>

        {/* Services Grid with 3D Tilt Card implementation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-24">
          {solutions.map((sol, index) => (
            <ServiceCard key={sol.id} sol={sol} index={index} />
          ))}
        </div>
      </div>

      {/* Partners Marquee */}
      <div className="border-t border-b border-white/5 py-10 bg-[#06080F]/60 backdrop-blur-sm overflow-hidden relative">
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-[#070A13] to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[#070A13] to-transparent z-10 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 mb-6">
          <p className="text-center text-[10px] font-mono tracking-[0.25em] text-[#00FFF0] uppercase font-semibold">
            ORCHESTRATION ET SYNCHRONISATION MULTI-PLATEFORMES
          </p>
        </div>

        {/* Infinite Looping Marquee */}
        <div className="relative flex overflow-x-hidden">
          <div className="animate-marquee whitespace-nowrap flex gap-10 items-center">
            {[
              "Make.com Integration", "Zapier Automation", "n8n Enterprise", "WhatsApp Business API", "HubSpot CRM Connect", 
              "Airtable Advanced", "OpenAI Chatbots", "Slack Notification Core", "Google Workspace App", "Notion Workflow Sync",
              "Make.com Integration", "Zapier Automation", "n8n Enterprise", "WhatsApp Business API", "HubSpot CRM Connect", 
              "Airtable Advanced", "OpenAI Chatbots", "Slack Notification Core", "Google Workspace App", "Notion Workflow Sync"
            ].map((techName, index) => (
              <div 
                key={index} 
                className="inline-flex items-center gap-3 font-mono text-xs font-bold text-slate-400 py-2.5 px-5 rounded-2xl bg-white/[0.02] border border-white/5 shadow-lg shadow-black/20 hover:border-cyan-500/20 hover:text-white transition-all cursor-default"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>{techName}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
