import { useState, useEffect } from "react";
import { Play, RotateCcw, CheckCircle2, Bot, Database, Mail, MessageSquare, Plus, ArrowRight, Server, FileText, Check, Cpu } from "lucide-react";

interface Step {
  id: string;
  name: string;
  type: "webhook" | "ai" | "crm" | "notification" | "whatsapp" | "email" | "file";
  status: "idle" | "running" | "success";
  text: string;
}

interface Scenario {
  title: string;
  desc: string;
  icon: string;
  steps: Step[];
}

const scenarios: Scenario[] = [
  {
    title: "Capture & Qualification de Leads (CRM)",
    desc: "Achemine de façon intelligente un prospect depuis vos formulaires publicitaires directement dans vos applications de vente.",
    icon: "⚡",
    steps: [
      { id: "1", name: "Prospect Facebook / Web", type: "webhook", status: "idle", text: "Webhook capture le prospect" },
      { id: "2", name: "Analyse IA Triage", type: "ai", status: "idle", text: "Gemini qualifie l'intérêt & score à 92%" },
      { id: "3", name: "Création HubSpot CRM", type: "crm", status: "idle", text: "Nouveau contact enregistré avec tag #IA" },
      { id: "4", name: "WhatsApp Welcome", type: "whatsapp", status: "idle", text: "Message de bienvenue personnalisé expédié" },
      { id: "5", name: "Alerte Équipe Commerciale", type: "notification", status: "idle", text: "Notification d'opportunité postée" }
    ]
  },
  {
    title: "Support Client Intelligent WhatsApp",
    desc: "Répond aux requêtes de vos clients 24h/24, résout les objections courantes et gère la prise de rendez-vous.",
    icon: "💬",
    steps: [
      { id: "1", name: "Message Client Rentrant", type: "whatsapp", status: "idle", text: "WhatsApp: 'Je souhaite un devis d'audit'" },
      { id: "2", name: "Analyse Clé & Sentiment", type: "ai", status: "idle", text: "Identification de l'intention: Prise de contact" },
      { id: "3", name: "Interrogation Calendrier", type: "crm", status: "idle", text: "Recherche des créneaux libres sur Calendly" },
      { id: "4", name: "Réponse Planification Bot", type: "whatsapp", status: "idle", text: "Proposition automatique des 3 créneaux en français" }
    ]
  },
  {
    title: "Facturation & Comptabilité Auto",
    desc: "Automatisez la facturation dès qu'un achat est effectué et synchronisez vos registres financiers instantanément.",
    icon: "💳",
    steps: [
      { id: "1", name: "Paiement Validé Stripe", type: "webhook", status: "idle", text: "Stripe émet un évènement charge.succeeded" },
      { id: "2", name: "Génération Facture PDF", type: "file", status: "idle", text: "Création de facture PDF conforme" },
      { id: "3", name: "Comptabilité Google Sheets", type: "crm", status: "idle", text: "Ajout d'une ligne de journal de ventes" },
      { id: "4", name: "Email Facturation Client", type: "email", status: "idle", text: "Email de remerciement envoyé avec PDF joint" }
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
    setLogMessages(prev => [...prev, "[Démarrage] Initialisation des connexions API avec les passerelles...", "[Flux] Lancement du pipeline d'automatisation..."]);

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
      await new Promise(resolve => setTimeout(resolve, 1200));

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
      case "webhook": return <Server className="h-5 w-5 text-purple-400" />;
      case "ai": return <Cpu className="h-5 w-5 text-cyan-400" />;
      case "crm": return <Database className="h-5 w-5 text-amber-400" />;
      case "whatsapp": return <MessageSquare className="h-5 w-5 text-emerald-400" />;
      case "email": return <Mail className="h-5 w-5 text-sky-400" />;
      case "file": return <FileText className="h-5 w-5 text-rose-400" />;
      default: return <Server className="h-5 w-5 text-slate-400" />;
    }
  };

  return (
    <section id="simulator" className="py-20 bg-slate-900/60 border-y border-slate-800/80 relative">
      <div className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none -translate-y-1/2" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase bg-cyan-900/25 px-3 py-1 rounded-full border border-cyan-500/30">
            Démonstrateur Interactif
          </span>
          <h2 className="font-display text-2xl sm:text-3.5xl lg:text-4.5xl font-extrabold tracking-tight text-white mt-4 mb-4">
            Regardez nos robots travailler pour vous
          </h2>
          <p className="text-slate-400">
            Sélectionnez une recette d'automatisation ci-dessous et lancez notre simulateur visuel de scénarios pour comprendre la magie de l'intégration continue.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 mb-10">
          {scenarios.map((sc, scIdx) => (
            <button
              key={scIdx}
              onClick={() => {
                if (!running) setActiveScenarioIdx(scIdx);
              }}
              disabled={running}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all duration-300 ${
                activeScenarioIdx === scIdx
                  ? "bg-slate-800 text-cyan-400 border-cyan-400/50 shadow-md shadow-cyan-400/5"
                  : "bg-slate-950/60 text-slate-400 border-slate-800 hover:text-slate-300 hover:bg-slate-900"
              } ${running ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
            >
              <span className="text-sm">{sc.icon}</span>
              <span className="font-display">{sc.title}</span>
            </button>
          ))}
        </div>

        {/* Simulator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Node Canvas Editor */}
          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl bg-slate-950 border border-slate-800/80 p-6 shadow-xl relative overflow-hidden min-h-[420px]">
            {/* Background grid representation */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:24px_24px]" />
            
            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-6">
                <div>
                  <h3 className="font-display font-bold text-white text-base sm:text-lg">
                    {scenarios[activeScenarioIdx].title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-md">
                    {scenarios[activeScenarioIdx].desc}
                  </p>
                </div>
                {/* Control Panel */}
                <div className="flex gap-2">
                  <button
                    onClick={startSimulation}
                    disabled={running}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 font-bold text-xs cursor-pointer select-none transition-all duration-200"
                  >
                    <Play className="h-3.5 w-3.5 fill-slate-950" />
                    <span>Lancer</span>
                  </button>
                  <button
                    onClick={resetScenario}
                    disabled={running && currentStepIdx === null}
                    className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white cursor-pointer transition-all duration-200"
                    title="Réinitialiser"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Dynamic Connected Node Line Graph */}
              <div className="flex flex-col gap-6 py-4 relative">
                {steps.map((step, idx) => {
                  const isCurrent = currentStepIdx === idx;
                  let cardBorderClass = "border-slate-800 bg-slate-900/30 text-slate-500";
                  if (step.status === "running") cardBorderClass = "border-cyan-400 bg-cyan-950/25 ring-2 ring-cyan-500/20 text-cyan-300";
                  if (step.status === "success") cardBorderClass = "border-emerald-500/50 bg-emerald-950/20 text-slate-300";

                  return (
                    <div key={step.id} className="relative flex items-center">
                      {/* Connection Line */}
                      {idx < steps.length - 1 && (
                        <div className="absolute left-6 top-12 bottom-0 w-[2px] bg-slate-800 z-0">
                          {step.status === "success" && (
                            <div className="w-full h-full bg-gradient-to-b from-emerald-500 to-slate-800 animate-pulse" />
                          )}
                        </div>
                      )}

                      {/* Icon Container Node */}
                      <div className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl border transition-all duration-300 shadow-md ${
                        step.status === "running" ? "bg-cyan-950 border-cyan-400 scale-110" :
                        step.status === "success" ? "bg-emerald-950 border-emerald-500" : "bg-slate-900 border-slate-800"
                      }`}>
                        {step.status === "success" ? (
                          <Check className="h-5 w-5 text-emerald-400" />
                        ) : getIcon(step.type)}
                      </div>

                      {/* Info block */}
                      <div className={`ml-4 flex-1 rounded-xl border p-3.5 sm:px-4 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 transition-all duration-300 ${cardBorderClass}`}>
                        <div>
                          <h4 className="font-display font-semibold text-xs sm:text-sm text-white">
                            {idx + 1}. {step.name}
                          </h4>
                          <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                            {step.text}
                          </p>
                        </div>
                        
                        {/* Status Label badge */}
                        <div className="self-start sm:self-auto shrink-0 flex items-center font-mono text-[10px] font-semibold gap-1.5">
                          {step.status === "running" && (
                            <span className="flex items-center gap-1 text-cyan-400 bg-cyan-950/50 px-2 py-0.5 rounded border border-cyan-500/30">
                              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
                              Calcul...
                            </span>
                          )}
                          {step.status === "success" && (
                            <span className="text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/30">
                              Actif
                            </span>
                          )}
                          {step.status === "idle" && (
                            <span className="text-slate-500 bg-slate-900/50 px-2 py-0.5 rounded border border-slate-800">
                              En veille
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
            <div className="relative z-10 mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Dépôt Node: Lomé-Proxy-1
              </span>
              <span>RGA: 100% Autonome</span>
            </div>
          </div>

          {/* Log / Terminal Console Output */}
          <div className="lg:col-span-5 flex flex-col rounded-2xl bg-black border border-slate-900 p-4 font-mono text-xs text-slate-400 shadow-xl min-h-[300px]">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-500/70" />
                <div className="h-3 w-3 rounded-full bg-yellow-500/70" />
                <div className="h-3 w-3 rounded-full bg-green-500/70" />
              </div>
              <span className="text-[10px] tracking-wider text-slate-600 uppercase">Automation-Terminal_v1.0.4</span>
            </div>

            {/* Console output display */}
            <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[340px] pr-2">
              {logMessages.map((log, idx) => {
                let textClass = "text-slate-400";
                if (log.startsWith("[SUCCÈS]")) textClass = "text-emerald-400 font-semibold";
                if (log.startsWith("[FIN]")) textClass = "text-cyan-400 font-bold";
                if (log.startsWith("[Exécution]")) textClass = "text-slate-300";

                return (
                  <div key={idx} className={`leading-relaxed break-all ${textClass}`}>
                    <span className="text-slate-600 select-none">dom-auto@user$</span> {log}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-950 align-middle flex items-center justify-between text-[11px] text-slate-500">
              <span>Rapport de transaction</span>
              <span className="bg-slate-950 px-1.5 py-0.5 rounded text-[10px] text-cyan-400 border border-slate-900">
                Temps d'exécution moyen: 0.12s
              </span>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
}
