import React from "react";
import { motion } from "motion/react";
import { Search, PenTool, Code, Rocket, Wrench, Sparkles } from "lucide-react";

interface TimelineStep {
  title: string;
  phase: string;
  desc: string;
  icon: React.ReactNode;
  details: string[];
}

const steps: TimelineStep[] = [
  {
    phase: "Étape 01",
    title: "Analyse Stratégique",
    desc: "Nous étudions l'ossature opérationnelle de votre entreprise pour identifier les pertes de temps et cartographier vos processus.",
    icon: <Search className="h-5 w-5 text-[#00FFF0]" />,
    details: ["Audit de vos outils actuels", "Cartographie des goulots d'étranglement", "Estimation du ROI potentiel"]
  },
  {
    phase: "Étape 02",
    title: "Conception & Architecture",
    desc: "Nous concevons les modèles de données, sélectionnons les APIs adéquates et dessinons vos futurs schémas de flux.",
    icon: <PenTool className="h-5 w-5 text-indigo-400" />,
    details: ["Spécifications techniques détaillées", "Maquettes de l'expérience utilisateur", "Sélection des briques logicielles"]
  },
  {
    phase: "Étape 03",
    title: "Développement & Intégration",
    desc: "Nos ingénieurs certifiés câblent les webhooks, configurent n8n/Make, et programment les agents IA conversationnels.",
    icon: <Code className="h-5 w-5 text-purple-400" />,
    details: ["Programmation des connecteurs d'APIs", "Entraînement des modèles Gemini/OpenAI", "Tests d'intégration robustes"]
  },
  {
    phase: "Étape 04",
    title: "Déploiement & Lancement",
    desc: "Nous mettons en production vos scénarios automatisés et connectons vos messageries instantanées de marque.",
    icon: <Rocket className="h-5 w-5 text-emerald-400" />,
    details: ["Mise en service sans interruption", "Recette opérationnelle finale", "Vérification des règles de sécurité"]
  },
  {
    phase: "Étape 05",
    title: "Maintenance & Optimisation",
    desc: "Nous suivons en temps réel la santé de vos flux et affinons continuellement vos modèles d'intelligence artificielle.",
    icon: <Wrench className="h-5 w-5 text-amber-400" />,
    details: ["Supervision active des serveurs", "Mises à jour de sécurité régulières", "Analyses régulières de performance"]
  }
];

export default function Timeline() {
  return (
    <section id="timeline" className="py-24 bg-[#070913] relative overflow-hidden">
      {/* Background decoration flares */}
      <div className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-[10px] font-mono font-bold tracking-[0.25em] text-[#00FFF0] bg-[#00FFF0]/10 px-3.5 py-1.5 rounded-full border border-[#00FFF0]/20 inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#00FFF0]" />
            NOTRE MÉTHODOLOGIE DE RÉUSSITE
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mt-6 mb-6">
            Votre transition vers l'autonomie en 5 étapes
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            De la première prise de contact à Lomé jusqu'au suivi de vos indicateurs clés, découvrez comment nous transformons votre entreprise.
          </p>
        </div>

        {/* Timeline representation */}
        <div className="relative max-w-4xl mx-auto py-8">
          
          {/* Vertical scroll-draw background line (Animated using Framer Motion) */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-[2px] bg-slate-800/60 -translate-x-1/2 z-0 overflow-hidden">
            <motion.div 
              initial={{ height: 0 }}
              whileInView={{ height: "100%" }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              className="w-full bg-gradient-to-b from-cyan-400 via-indigo-500 to-purple-600"
            />
          </div>

          {/* Timeline steps */}
          <div className="space-y-16 relative z-10">
            {steps.map((step, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <div 
                  key={idx} 
                  className={`flex flex-col md:flex-row items-stretch gap-8 ${
                    isEven ? "md:flex-row-reverse" : ""
                  }`}
                >
                  {/* Left or Right card block */}
                  <motion.div 
                    initial={{ opacity: 0, x: isEven ? 40 : -40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
                    className="w-full md:w-1/2 flex flex-col justify-center"
                  >
                    <div className="p-6 sm:p-8 rounded-3xl bg-[#0B0E17]/90 border border-slate-800/80 hover:border-slate-700 backdrop-blur-md hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-300 group">
                      <span className="font-mono text-xs font-bold text-cyan-400 tracking-wider">
                        {step.phase}
                      </span>
                      <h3 className="font-display font-bold text-lg sm:text-xl text-white mt-2 mb-3 group-hover:text-cyan-300 transition-colors">
                        {step.title}
                      </h3>
                      <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-6">
                        {step.desc}
                      </p>

                      {/* Small checklist details */}
                      <ul className="grid grid-cols-1 gap-2.5 pt-4 border-t border-slate-900">
                        {step.details.map((det, dIdx) => (
                          <li key={dIdx} className="flex items-center gap-2 text-xs text-slate-300">
                            <div className="w-1 h-1 rounded-full bg-[#00FFF0]" />
                            <span>{det}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>

                  {/* Icon Node Center block */}
                  <div className="absolute left-4 md:left-1/2 -translate-x-1/2 flex items-center justify-center z-20">
                    <motion.div 
                      initial={{ scale: 0.5, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
                      className="h-9 w-9 sm:h-11 sm:w-11 rounded-xl bg-slate-950 border-2 border-slate-800 flex items-center justify-center shadow-lg shadow-black group-hover:border-cyan-400 transition-colors"
                    >
                      {step.icon}
                    </motion.div>
                  </div>

                  {/* Empty placeholder to balance the grid layout */}
                  <div className="hidden md:block w-1/2" />
                </div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
}
