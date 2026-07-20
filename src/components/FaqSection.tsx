import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { HelpCircle, ChevronDown, Sparkles } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

const faqData: FaqItem[] = [
  {
    question: "Quels types d'entreprises accompagnez-vous ?",
    answer: "Nous accompagnons les PME, startups, et grands groupes basés au Togo, en Afrique de l'Ouest et à l'international qui souhaitent numériser et optimiser leurs opérations répétitives, augmenter l'efficacité de leurs équipes et capter plus de clients."
  },
  {
    question: "Comment fonctionne le diagnostic initial offert ?",
    answer: "C'est un entretien d'analyse gratuit de 30 minutes sans engagement. Nous étudions l'ossature opérationnelle de votre entreprise pour identifier les tâches à faible valeur ajoutée et dresser votre plan d'automatisation sur mesure."
  },
  {
    question: "Quelles sont vos technologies de prédilection ?",
    answer: "Nous sommes experts sur n8n (hébergement souverain), Make.com, Zapier, WhatsApp Business API, ManyChat, Voiceflow, ainsi que sur l'intégration avancée des modèles d'IA générative (Google Gemini et OpenAI GPT)."
  },
  {
    question: "Combien de temps faut-il pour déployer une automatisation ?",
    answer: "Un prototype fonctionnel de chatbot ou un flux de qualification de leads simple peut être mis en production sous 48h à 72h. Pour des orchestrations multi-systèmes plus complexes de processus internes, le délai varie entre 2 et 4 semaines."
  },
  {
    question: "Proposez-vous un accompagnement après le déploiement ?",
    answer: "Oui, absolument. Nous assurons une maintenance active, une supervision continue de la santé de vos flux de données (monitoring d'erreurs d'APIs), ainsi que des sessions de formation de vos équipes à Lomé ou à distance."
  }
];

function AccordionItem({ question, answer, isOpen, onClick }: { question: string; answer: string; isOpen: boolean; onClick: () => void; key?: any }) {
  return (
    <div className="border border-slate-800/80 rounded-2xl bg-[#090B13]/60 backdrop-blur-sm overflow-hidden transition-all duration-300 hover:border-slate-700/60">
      <button
        onClick={onClick}
        className="w-full flex items-center justify-between p-5 sm:p-6 text-left text-white font-semibold text-sm sm:text-base gap-4 cursor-pointer"
      >
        <span className="font-display group-hover:text-cyan-300 transition-colors flex items-center gap-3">
          <HelpCircle className="h-5 w-5 text-cyan-400 shrink-0" />
          {question}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className="h-8 w-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400"
        >
          <ChevronDown className="h-4 w-4" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-slate-400 leading-relaxed border-t border-slate-900/60 font-sans">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 bg-[#070A13] relative overflow-hidden border-t border-slate-900">
      {/* Background soft lighting */}
      <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#00FFF0] bg-[#00FFF0]/10 px-3.5 py-1.5 rounded-full border border-[#00FFF0]/20 inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#00FFF0]" />
            RÉPONSES À VOS QUESTIONS COMMUNES
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white mt-6 mb-6">
            Des doutes ? Nous y répondons
          </h2>
          <p className="text-slate-400 text-sm">
            Retrouvez ici toutes les réponses concernant nos solutions logicielles d'automatisation, notre assistance et notre mode opératoire.
          </p>
        </div>

        {/* Accordions */}
        <div className="space-y-4">
          {faqData.map((item, idx) => (
            <AccordionItem
              key={idx}
              question={item.question}
              answer={item.answer}
              isOpen={openIndex === idx}
              onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
