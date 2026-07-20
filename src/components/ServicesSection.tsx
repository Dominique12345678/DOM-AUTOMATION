import { motion } from "motion/react";
import { Zap, Bot, Database, BarChart3, CheckSquare, Sparkles } from "lucide-react";

const solutions = [
  {
    id: "process-automation",
    title: "Automatisation de Processus (Workflows)",
    description: "Éliminez les workflows manuels administratifs répétitifs. Nous modélisons et déployons des chaînes de transfert automatique de données.",
    icon: <Zap className="h-6 w-6 text-cyan-400" />,
    badge: "Productivité x10",
    techStack: ["Make.com", "Zapier", "n8n", "Google Script"],
    features: [
      "Synchronisation automatique de formulaires et de leads vers le CRM",
      "Émission et relances automatiques de facturation (Stripe, Pennylane)",
      "Alertes d'équipes instantanées sur Slack ou MS Teams",
      "Fichiers d'audit et reportings générés automatiquement chaque semaine"
    ],
    colorClass: "from-cyan-500/20 to-blue-500/5 border-cyan-500/30 text-cyan-400"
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
    colorClass: "from-purple-500/20 to-pink-500/5 border-purple-500/30 text-purple-400"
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
    colorClass: "from-amber-500/20 to-orange-500/5 border-amber-500/30 text-amber-400"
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
    colorClass: "from-emerald-500/20 to-teal-500/5 border-emerald-500/30 text-emerald-400"
  }
];

export default function ServicesSection() {
  return (
    <section id="solutions" className="py-20 bg-slate-950 relative overflow-hidden">
      {/* Background glow flares */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 mb-4 font-mono">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
            <span>SOLUTIONS DIGITALES DE POINTE</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-6">
            Optimisez vos opérations avec{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              l'Intelligence Artificielle
            </span>
          </h2>
          <p className="text-lg text-slate-400">
            Nous libérons vos collaborateurs des tâches lourdes pour qu'ils se consacrent à l'essentiel : votre croissance. Découvrez nos 4 axes majeurs d'intervention.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {solutions.map((sol, index) => (
            <motion.div
              key={sol.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group flex flex-col justify-between rounded-2xl border bg-slate-900/40 border-slate-800/80 hover:border-slate-700/80 p-6 sm:p-8 backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/5"
            >
              <div>
                {/* Header aspect / icon & badge */}
                <div className="flex items-center justify-between mb-6">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-b ${sol.colorClass} border`}>
                    {sol.icon}
                  </div>
                  <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
                    {sol.badge}
                  </span>
                </div>

                {/* Info Text */}
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-3 group-hover:text-cyan-300 transition-colors">
                  {sol.title}
                </h3>
                <p className="text-slate-400 text-sm sm:text-base mb-6 leading-relaxed">
                  {sol.description}
                </p>

                {/* Features list */}
                <div className="mb-8">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 font-mono">Fonctionnalités Clés:</h4>
                  <ul className="space-y-2.5">
                    {sol.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                        <CheckSquare className="h-4 w-4 text-cyan-400 mt-0.5 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Technologies footer */}
              <div className="pt-4 border-t border-slate-800/60 flex flex-wrap gap-2 items-center">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mr-2">Tech Stack:</span>
                {sol.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      {/* Animated Partners & Integrations Marquee Slider */}
      <div className="mt-20 border-t border-b border-white/5 py-8 bg-slate-950/50 backdrop-blur-sm overflow-hidden relative">
        <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-slate-950 to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-slate-950 to-transparent z-10 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 mb-4">
          <p className="text-center text-[10px] sm:text-xs font-mono tracking-widest text-[#00FFF0] uppercase">
            ORCHESTRATION ET SYNCHRONISATION MULTI-PLATEFORMES
          </p>
        </div>

        {/* Continuous horizontal slider using framer motion to loop infinitely */}
        <div className="relative flex overflow-x-hidden">
          <div className="animate-marquee whitespace-nowrap flex gap-12 items-center">
            {[
              "Make.com Integration", "Zapier Automation", "n8n Self-Hosted", "WhatsApp API", "HubSpot CRM Link", 
              "Airtable Databases", "OpenAI Advanced Chatbots", "Slack Core Notifications", "Google Workspace", "Notion Databases Sync",
              "Make.com Integration", "Zapier Automation", "n8n Self-Hosted", "WhatsApp API", "HubSpot CRM Link", 
              "Airtable Databases", "OpenAI Advanced Chatbots", "Slack Core Notifications", "Google Workspace", "Notion Databases Sync"
            ].map((techName, index) => (
              <div 
                key={index} 
                className="inline-flex items-center gap-2.5 font-mono text-xs sm:text-sm font-bold text-slate-400 py-2 px-4 rounded-xl bg-white/[0.02] border border-white/5 shadow-inner"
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
