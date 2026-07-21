import { Zap, Bot, Calendar, MessageSquare, Phone, MapPin } from "lucide-react";
// @ts-ignore
import defaultLogo from "../assets/images/dom_automation_logo_1779783143322.png";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.06] bg-black/80 backdrop-blur-xl shadow-lg shadow-black/40">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl overflow-hidden bg-gradient-to-tr from-[#00FFF0] to-[#818cf8] p-[1.5px] shadow-lg shadow-[#00FFF0]/10">
            <img 
              src={defaultLogo} 
              alt="DOM AUTOMATION LOGO" 
              className="h-full w-full object-cover rounded-[10px]"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="min-w-0">
            <span className="font-display text-sm sm:text-base lg:text-lg font-bold tracking-wider text-white block truncate">
              DOM <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">AUTOMATION</span>
            </span>
            <div className="flex items-center gap-1 text-[9px] sm:text-[10px] text-slate-400 font-mono">
              <MapPin className="h-2 sm:h-2.5 w-2 sm:w-2.5 text-red-500 shrink-0" />
              <span className="truncate">Lomé, Togo</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <a href="#solutions" className="hover:text-cyan-400 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)] transition-all duration-300">Nos Solutions</a>
          <a href="#simulator" className="hover:text-cyan-400 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)] transition-all duration-300">Démonstrateur</a>
          <button 
            onClick={() => window.dispatchEvent(new CustomEvent('open-chat'))}
            className="hover:text-cyan-400 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)] transition-all duration-300 cursor-pointer bg-transparent border-none p-0 text-slate-300 font-medium text-sm text-left outline-none"
          >
            Testez l'IA
          </button>
          <a href="#devis" className="hover:text-cyan-400 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)] transition-all duration-300">Devis gratuit</a>
        </nav>

        {/* Action CTAs */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* WhatsApp Direct Action */}
          <a
            href="https://wa.me/22891696923"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-8 sm:h-9 items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2 sm:px-3 text-[10px] sm:text-xs font-semibold text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white transition-all shadow-sm duration-300"
          >
            <MessageSquare className="h-3.5 sm:h-4 w-3.5 sm:w-4 shrink-0" />
            <span className="hidden min-[400px]:inline">WhatsApp</span>
          </a>

          {/* Calendly Direct Appointement */}
          <a
            href="https://calendly.com/domautomation7/new-meeting"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-8 sm:h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-500 px-2 sm:px-3.5 text-[10px] sm:text-xs font-semibold text-white shadow-lg shadow-cyan-500/10 hover:shadow-cyan-500/25 border border-cyan-400/20 hover:brightness-110 transition-all duration-300"
          >
            <Calendar className="h-3.5 sm:h-4 w-3.5 sm:w-4 shrink-0" />
            <span>RDV</span>
          </a>
        </div>
      </div>
    </header>
  );
}
