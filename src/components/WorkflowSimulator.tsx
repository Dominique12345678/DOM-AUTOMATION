import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, RotateCcw, Bot, Database, Mail, MessageSquare, 
  ArrowRight, Server, FileText, Check, Cpu, User, BarChart3, Zap 
} from "lucide-react";

interface Step {
  id: string;
  name: string;
  type: "client" | "whatsapp" | "n8n" | "ai" | "crm" | "email" | "dashboard";
  status: "idle" | "running" | "success";
  text: string;
  desc: string;
}

interface Scenario {
  title: string;
  desc: string;
  icon: string;
  steps: Step[];
}

const scenarios: Scenario[] = [
  {
    title: "Le Workflow de Référence DOM AUTOMATION",
    desc: "Découvrez notre chaîne d'automatisation complète de bout-en-bout. Du premier contact client jusqu'au reporting décisionnel.",
    icon: "⚙️",
    steps: [
      { id: "1", name: "Client", type: "client", status: "idle", text: "Prospect formule une demande d'accompagnement", desc: "Formulaire ou message initial" },
      { id: "2", name: "WhatsApp", type: "whatsapp", status: "idle", text: "Réception instantanée & validation webhook", desc: "Passerelle WhatsApp API" },
      { id: "3", name: "n8n", type: "n8n", status: "idle", text: "Routage, orchestration & traitement conditionnel", desc: "Orchestrateur central" },
      { id: "4", name: "Intelligence Artificielle", type: "ai", status: "idle", text: "Qualification, scoring & synthèse par Gemini AI", desc: "Analyse sémantique" },
      { id: "5", name: "CRM", type: "crm", status: "idle", text: "Fiche prospect synchronisée & opportunité créée", desc: "HubSpot / Airtable" },
      { id: "6", name: "Email", type: "email", status: "idle", text: "Proposition commerciale personnalisée expédiée", desc: "Envoi automatisé SMTP" },
      { id: "7", name: "Dashboard", type: "dashboard", status: "idle", text: "KPIs mis à jour & prédiction de ventes active", desc: "Suivi opérationnel" }
    ]
  },
  {
    title: "Support Client Intelligent WhatsApp",
    desc: "Répond aux requêtes de vos clients 24h/24, résout les objections courantes et gère la prise de rendez-vous.",
    icon: "💬",
    steps: [
      { id: "1", name: "Message Client", type: "client", status: "idle", text: "WhatsApp: 'Je souhaite un devis d'audit'", desc: "Entrant WhatsApp" },
      { id: "2", name: "WhatsApp", type: "whatsapp", status: "idle", text: "Webhook capture le message instantanément", desc: "WhatsApp API Link" },
      { id: "3", name: "n8n Engine", type: "n8n", status: "idle", text: "Déclenchement du scénario de discussion", desc: "Gestion des conditions" },
      { id: "4", name: "Analyse Clé & Sentiment", type: "ai", status: "idle", text: "Gemini identifie l'intention: Prise de contact", desc: "IA Cognitive" },
      { id: "5", name: "Interrogation Calendrier", type: "crm", status: "idle", text: "Recherche des créneaux libres sur l'agenda", desc: "Calendly API" },
      { id: "6", name: "Email de Rappel", type: "email", status: "idle", text: "Envoi des détails d'accès et confirmations", desc: "Mail de réservation" },
      { id: "7", name: "Dashboard de Rendez-vous", type: "dashboard", status: "idle", text: "Nouveau slot de diagnostic réservé", desc: "Statistiques" }
    ]
  },
  {
    title: "Facturation & Comptabilité Auto",
    desc: "Automatisez la facturation dès qu'un achat est effectué et synchronisez vos registres financiers instantanément.",
    icon: "💳",
    steps: [
      { id: "1", name: "Paiement Client", type: "client", status: "idle", text: "Stripe émet un évènement charge.succeeded", desc: "Achat validé" },
      { id: "2", name: "WhatsApp Notification", type: "whatsapp", status: "idle", text: "Alerte client envoyée : 'Paiement reçu'", desc: "Notification de paiement" },
      { id: "3", name: "n8n Flow", type: "n8n", status: "idle", text: "Lancement du pipeline de facturation", desc: "Orchestrateur" },
      { id: "4", name: "Génération Facture", type: "ai", status: "idle", text: "Génération automatisée des PDF de facture", desc: "Calculs de taxes" },
      { id: "5", name: "Comptabilité Sheets", type: "crm", status: "idle", text: "Ajout d'une ligne de journal de ventes", desc: "Sauvegarde sécurisée" },
      { id: "6", name: "Email Facturation", type: "email", status: "idle", text: "Email de remerciement envoyé avec PDF joint", desc: "SMTP Sécurisé" },
      { id: "7", name: "Dashboard Financier", type: "dashboard", status: "idle", text: "Mise à jour en temps réel des revenus mensuels", desc: "Graphiques comptables" }
    ]
  }
];

export default function WorkflowSimulator() {
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(0);
  const [steps, setSteps] = useState<Step[]>(scenarios[0].steps);
  const [running, setRunning] = useState(false);
  const [currentStepIdx, setCurrentStepIdx] = useState<number | null>(null);
  const [logMessages, setLogMessages] = useState<string[]>([]);

  // Reset steps state when active scenario changes
  useEffect(() => {
    resetScenario();
  }, [activeScenarioIdx]);

  const resetScenario = () => {
    setRunning(false);
    setCurrentStepIdx(null);
    setSteps(scenarios[activeScenarioIdx].steps.map(s => ({ ...s, status: "idle" })));
    setLogMessages([`[Système] Prêt pour simuler le scénario : ${scenarios[activeScenarioIdx].title}`]);
  };

  const startSimulation = async () => {
    if (running) return;
    setRunning(true);
    setLogMessages(prev => [
      ...prev, 
      "[Démarrage] Initialisation des connexions API avec les passerelles...", 
      "[Flux] Lancement du pipeline d'automatisation..."
    ]);

    const currentScenarioSteps = [...scenarios[activeScenarioIdx].steps];

    for (let i = 0; i < currentScenarioSteps.length; i++) {
      setCurrentStepIdx(i);

      // Set state to running
      setSteps(prev => prev.map((s, idx) => {
        if (idx === i) return { ...s, status: "running" };
        return s;
      }));

      // Log the ongoing work
      setLogMessages(prev => [...prev, `[Exécution] Étape ${i + 1}/${currentScenarioSteps.length} : ${currentScenarioSteps[i].name}...`]);

      // Delay to simulate processing time
      await new Promise(resolve => setTimeout(resolve, 1400));

      // Mark step success
      setSteps(prev => prev.map((s, idx) => {
        if (idx === i) return { ...s, status: "success" };
        return s;
      }));

      // Log success output
      setLogMessages(prev => [
        ...prev,
        `[SUCCÈS] ✓ ${currentScenarioSteps[i].text}`
      ]);
    }

    setRunning(false);
    setCurrentStepIdx(null);
    setLogMessages(prev => [...prev, `[FIN] Scénario exécuté avec succès. Processus 100% autonome.`]);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "client": return <User className="h-5 w-5 text-[#00FFF0]" />;
      case "whatsapp": return <MessageSquare className="h-5 w-5 text-emerald-400" />;
      case "n8n": return <Server className="h-5 w-5 text-indigo-400" />;
      case "ai": return <Cpu className="h-5 w-5 text-purple-400" />;
      case "crm": return <Database className="h-5 w-5 text-amber-400" />;
      case "email": return <Mail className="h-5 w-5 text-sky-400" />;
      case "dashboard": return <BarChart3 className="h-5 w-5 text-cyan-400" />;
      default: return <Server className="h-5 w-5 text-slate-400" />;
    }
  };

  return (
    <section id="simulator" className="py-24 bg-[#0A0D18] border-y border-slate-900 relative overflow-hidden">
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.span 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-[10px] font-mono font-bold tracking-[0.2em] text-cyan-400 uppercase bg-cyan-950/40 px-3.5 py-1.5 rounded-full border border-cyan-500/30"
          >
            Démonstrateur Interactif de Flux
          </motion.span>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mt-6 mb-6"
          >
            Regardez nos robots travailler pour vous
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-slate-400 text-sm sm:text-base leading-relaxed"
          >
            Sélectionnez une recette d'automatisation ci-dessous et lancez notre simulateur visuel de scénarios pour comprendre la magie de l'intégration continue.
          </motion.p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
          {scenarios.map((sc, scIdx) => (
            <button
              key={scIdx}
              onClick={() => {
                if (!running) setActiveScenarioIdx(scIdx);
              }}
              disabled={running}
              className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl border text-xs sm:text-sm font-semibold transition-all duration-300 ${
                activeScenarioIdx === scIdx
                  ? "bg-slate-900 text-cyan-400 border-cyan-400/50 shadow-lg shadow-cyan-400/5"
                  : "bg-slate-950/40 text-slate-400 border-slate-900/60 hover:text-slate-300 hover:bg-slate-900/40"
              } ${running ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:scale-[1.02] active:scale-[0.98]"}`}
            >
              <span className="text-base">{sc.icon}</span>
              <span className="font-display">{sc.title}</span>
            </button>
          ))}
        </div>

        {/* Simulator Visualizer Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Node Canvas / Flow map */}
          <div className="lg:col-span-8 flex flex-col justify-between rounded-3xl bg-[#090B13] border border-slate-800/80 p-6 sm:p-8 shadow-2xl relative overflow-hidden min-h-[500px]">
            {/* Background grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
            
            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-5 mb-8 gap-4">
                <div>
                  <h3 className="font-display font-bold text-white text-lg sm:text-xl">
                    {scenarios[activeScenarioIdx].title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-xl leading-relaxed">
                    {scenarios[activeScenarioIdx].desc}
                  </p>
                </div>
                {/* Simulator Control Trigger */}
                <div className="flex gap-2.5 shrink-0">
                  <button
                    onClick={startSimulation}
                    disabled={running}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-800/80 text-slate-950 disabled:text-slate-500 font-bold text-xs cursor-pointer select-none transition-all duration-200 shadow-md shadow-cyan-500/10 hover:shadow-cyan-500/20 active:scale-[0.97]"
                  >
                    <Play className="h-4 w-4 fill-slate-950" />
                    <span>Lancer le flux</span>
                  </button>
                  <button
                    onClick={resetScenario}
                    disabled={running && currentStepIdx === null}
                    className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white cursor-pointer transition-all duration-200 hover:scale-[1.03] active:scale-[0.97]"
                    title="Réinitialiser"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Dynamic Interactive Node Diagram with animated connector lines */}
              <div className="grid grid-cols-1 md:grid-cols-7 gap-4 md:gap-2 py-4 relative">
                {steps.map((step, idx) => {
                  const isCurrent = currentStepIdx === idx;
                  let cardBorderClass = "border-slate-900 bg-slate-950/40 text-slate-500";
                  if (step.status === "running") cardBorderClass = "border-cyan-400 bg-cyan-950/25 ring-2 ring-cyan-500/10 text-cyan-300";
                  if (step.status === "success") cardBorderClass = "border-emerald-500/40 bg-emerald-950/15 text-slate-300";

                  return (
                    <div key={step.id} className="relative flex md:flex-col items-center flex-1">
                      
                      {/* Connection Line with animated flowing particles (on Desktop: Horizontal; Mobile: Vertical) */}
                      {idx < steps.length - 1 && (
                        <>
                          {/* Desktop Connection line */}
                          <div className="hidden md:block absolute top-6 left-[calc(50%+24px)] w-[calc(100%-48px)] h-[2px] bg-slate-800/80 z-0 overflow-hidden">
                            {(step.status === "success" || step.status === "running") && (
                              <div className="w-full h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-slate-800 animate-pulse" />
                            )}
                            {/* Running particle flow */}
                            {(step.status === "success" || isCurrent) && (
                              <div className="absolute top-0 bottom-0 left-0 w-12 bg-gradient-to-r from-transparent via-[#00FFF0] to-transparent animate-flow-move" />
                            )}
                          </div>
                          
                          {/* Mobile Connection line */}
                          <div className="md:hidden absolute left-6 top-12 bottom-0 w-[2px] bg-slate-800/80 z-0 overflow-hidden">
                            {(step.status === "success" || step.status === "running") && (
                              <div className="w-full h-full bg-gradient-to-b from-cyan-400 via-indigo-500 to-slate-800 animate-pulse" />
                            )}
                            {/* Running particle flow */}
                            {(step.status === "success" || isCurrent) && (
                              <div className="absolute top-0 bottom-0 left-0 w-full h-12 bg-gradient-to-b from-transparent via-[#00FFF0] to-transparent animate-flow-move" />
                            )}
                          </div>
                        </>
                      )}

                      {/* Icon Container Node */}
                      <motion.div 
                        whileHover={{ scale: 1.05 }}
                        className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl border transition-all duration-300 shadow-lg ${
                          step.status === "running" ? "bg-cyan-950 border-cyan-400 scale-110 shadow-cyan-500/15" :
                          step.status === "success" ? "bg-emerald-950 border-emerald-500 shadow-emerald-500/10" : "bg-slate-900 border-slate-800/80"
                        }`}
                      >
                        {step.status === "success" ? (
                          <Check className="h-5 w-5 text-emerald-400" />
                        ) : getIcon(step.type)}
                      </motion.div>

                      {/* Info block */}
                      <div className={`mt-3 md:mt-4 ml-4 md:ml-0 flex-1 rounded-2xl border p-4 flex flex-col md:text-center items-start md:items-center justify-between gap-2 transition-all duration-300 w-full ${cardBorderClass}`}>
                        <div className="md:w-full">
                          <h4 className="font-display font-bold text-xs sm:text-sm text-white truncate">
                            {step.name}
                          </h4>
                          <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1 md:block hidden">
                            {step.desc}
                          </p>
                        </div>
                        
                        {/* Status Label badge */}
                        <div className="shrink-0 flex items-center font-mono text-[9px] font-semibold gap-1">
                          {step.status === "running" && (
                            <span className="flex items-center gap-1 text-cyan-400 bg-cyan-950/50 px-2 py-0.5 rounded-lg border border-cyan-500/30">
                              <span className="h-1 w-1 rounded-full bg-cyan-400 animate-ping" />
                              ACTIF
                            </span>
                          )}
                          {step.status === "success" && (
                            <span className="text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded-lg border border-emerald-500/30">
                              PRÊT
                            </span>
                          )}
                          {step.status === "idle" && (
                            <span className="text-slate-500 bg-slate-900/50 px-2 py-0.5 rounded-lg border border-slate-800">
                              VEILLE
                            </span>
                          )}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>

            {/* Total Efficiency Banner */}
            <div className="relative z-10 mt-8 pt-4 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-500 font-mono">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Serveur cloud : Lomé-Hub-Proxy
              </span>
              <span>RGA: 100% Autonome</span>
            </div>
          </div>

          {/* Log / Terminal Console Output */}
          <div className="lg:col-span-4 flex flex-col rounded-3xl bg-[#03050a] border border-slate-900 p-5 font-mono text-xs text-slate-400 shadow-2xl min-h-[300px]">
            <div className="flex items-center justify-between border-b border-slate-900 pb-4 mb-4">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-500/50" />
                <div className="h-3 w-3 rounded-full bg-yellow-500/50" />
                <div className="h-3 w-3 rounded-full bg-green-500/50" />
              </div>
              <span className="text-[10px] tracking-wider text-slate-600 uppercase font-bold">Automation-Terminal_v1.2</span>
            </div>

            {/* Console output display */}
            <div className="flex-1 overflow-y-auto space-y-3 max-h-[360px] pr-2 text-[11px] leading-relaxed">
              {logMessages.map((log, idx) => {
                let textClass = "text-slate-400";
                if (log.startsWith("[SUCCÈS]")) textClass = "text-emerald-400 font-semibold";
                if (log.startsWith("[FIN]")) textClass = "text-cyan-400 font-bold";
                if (log.startsWith("[Exécution]")) textClass = "text-slate-300";

                return (
                  <div key={idx} className={`${textClass} break-all`}>
                    <span className="text-slate-600 select-none">dom-auto@root$</span> {log}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-3 border-t border-slate-900 flex items-center justify-between text-[11px] text-slate-500">
              <span>Rapport de transaction</span>
              <span className="bg-slate-950 px-2 py-0.5 rounded-lg text-[9px] text-[#00FFF0] border border-slate-900 font-bold">
                Temps de routage: 0.14s
              </span>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
}
