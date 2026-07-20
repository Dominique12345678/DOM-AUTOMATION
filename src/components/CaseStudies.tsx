import { motion } from "motion/react";
import { Sparkles, ArrowUpRight, TrendingUp, Cpu, Database, Check } from "lucide-react";

interface CaseStudy {
  title: string;
  client: string;
  desc: string;
  techStack: string[];
  results: string[];
  gradient: string;
}

const cases: CaseStudy[] = [
  {
    client: "Lomé Distribution S.A.",
    title: "Automatisation de Logistique et Suivi WhatsApp",
    desc: "Intégration transparente entre l'ERP propriétaire et WhatsApp Business API pour la validation et le suivi en temps réel des tournées de livraison.",
    techStack: ["n8n", "WhatsApp Cloud API", "PostgreSQL", "Google Sheets"],
    results: [
      "Temps de traitement réduit de 15 min à 4 s",
      "Élimination complète des saisies manuelles",
      "Taux de satisfaction client en hausse de 28%"
    ],
    gradient: "from-[#00FFF0]/20 via-blue-600/10 to-transparent border-cyan-500/20"
  },
  {
    client: "Afriq'Consult Group",
    title: "Qualification et Triage Intelligent de Leads par IA",
    desc: "Déploiement d'un agent de consultation virtuel multilingue connecté pour capter, qualifier et stocker de manière autonome les demandes d'audit.",
    techStack: ["OpenAI GPT-4", "ManyChat", "WhatsApp API", "Notion API"],
    results: [
      "45% de prospects qualifiés supplémentaires",
      "Disponibilité non-stop de l'assistant",
      "Données centralisées en temps réel"
    ],
    gradient: "from-purple-500/10 via-indigo-500/5 to-transparent border-purple-500/20"
  },
  {
    client: "Togo Transports S.A.",
    title: "Rapprochement Comptable et Facturation Auto",
    desc: "Synchronisation automatique bidirectionnelle des paiements bancaires et Stripe vers les registres de QuickBooks avec émission de reçus fiscaux.",
    techStack: ["Make.com", "Stripe API", "QuickBooks API", "Gmail SMTP"],
    results: [
      "30 heures de travail comptable économisées par mois",
      "Taux d'erreur de transaction à 0%",
      "Factures générées en moins de 3 secondes"
    ],
    gradient: "from-emerald-500/15 via-teal-500/5 to-transparent border-emerald-500/20"
  }
];

export default function CaseStudies() {
  return (
    <section id="cases" className="py-24 bg-[#0A0D18] relative overflow-hidden border-t border-slate-900">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header section */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-[10px] font-mono font-bold tracking-[0.25em] text-cyan-400 bg-cyan-950/40 px-3.5 py-1.5 rounded-full border border-cyan-500/30 inline-flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-[#00FFF0]" />
            NOS SUCCÈS CLIENTS ET IMPACTS EN CHIFFRES
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mt-6 mb-6">
            Études de cas : Résultats concrets
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Découvrez comment nous aidons nos partenaires au Togo et à l'international à passer à la vitesse supérieure en éliminant les tâches répétitives.
          </p>
        </div>

        {/* Case Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {cases.map((cs, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: index * 0.15, ease: "easeOut" }}
              whileHover={{ y: -8, scale: 1.01 }}
              className="group flex flex-col justify-between rounded-3xl border bg-[#080B13]/80 border-slate-800 p-6 sm:p-8 hover:border-slate-700/80 transition-all duration-300 relative overflow-hidden h-full cursor-pointer"
            >
              {/* Sleek Gradient Overlay behind */}
              <div className={`absolute inset-0 bg-gradient-to-tr ${cs.gradient} opacity-20 group-hover:opacity-40 transition-opacity duration-500 pointer-events-none`} />

              <div>
                {/* Tech graphical illustration box inside card */}
                <div className="w-full h-32 rounded-2xl bg-slate-950/80 border border-slate-900 mb-6 relative overflow-hidden flex items-center justify-center">
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:16px_16px]" />
                  <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-[#00FFF0] shadow-xl group-hover:scale-110 transition-transform duration-300">
                    <Cpu className="h-5 w-5 animate-pulse" />
                  </div>
                  {/* Connected visual lines */}
                  <div className="absolute left-6 right-6 h-[1px] bg-slate-800/80 top-1/2 -translate-y-1/2 z-0" />
                </div>

                <span className="font-mono text-[10px] uppercase tracking-widest text-[#00FFF0] bg-[#00FFF0]/10 px-2.5 py-0.5 rounded border border-[#00FFF0]/10 font-bold">
                  {cs.client}
                </span>

                <h3 className="font-display font-bold text-lg sm:text-xl text-white mt-4 mb-3 group-hover:text-cyan-300 transition-colors">
                  {cs.title}
                </h3>
                
                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-6 line-clamp-3">
                  {cs.desc}
                </p>

                {/* Checklist Results Obtained */}
                <div className="mb-6 pt-4 border-t border-slate-900/60">
                  <h4 className="text-[10px] font-mono font-bold tracking-widest text-slate-500 uppercase mb-3">RÉSULTATS OBTENUS :</h4>
                  <ul className="space-y-2">
                    {cs.results.map((res, rIdx) => (
                      <li key={rIdx} className="flex items-center gap-2.5 text-xs text-emerald-400 font-medium">
                        <Check className="h-4 w-4 shrink-0" />
                        <span>{res}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Technologies List */}
              <div className="pt-4 border-t border-slate-900/40 flex flex-wrap gap-1.5 items-center">
                {cs.techStack.map((tech, tIdx) => (
                  <span
                    key={tIdx}
                    className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-slate-950 text-slate-400 border border-slate-800"
                  >
                    {tech}
                  </span>
                ))}
              </div>

            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
