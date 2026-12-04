import { Mail, Bot } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white/60 backdrop-blur-sm py-12 px-6 mt-auto">
      <div className="max-w-6xl mx-auto flex flex-col items-center justify-center text-center text-xs font-mono text-slate-500 gap-4">
        {/* Brand line */}
        <div className="flex items-center gap-2 text-slate-700 font-semibold">
          <Bot className="w-4 h-4 text-blue-600" />
          <span>hiretheagent.dev</span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-500 font-normal">Autonomous AI agents for software engineering teams</span>
        </div>

        {/* Author & Contact */}
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-slate-600">
          <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
            <span className="text-slate-500">Created by Łukasz Bacik</span>
            <a
              href="https://lukaszbacik.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-600 underline decoration-slate-300 underline-offset-2 hover:text-blue-600 hover:decoration-blue-400 transition-colors"
            >
              lukaszbacik.com
            </a>
          </span>
          <span className="text-slate-300" aria-hidden="true">•</span>
          <a
            href="mailto:contact@lukaszbacik.com"
            className="inline-flex items-center gap-1.5 hover:text-blue-600 transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>contact@lukaszbacik.com</span>
          </a>
        </div>

        {/* Copyright */}
        <div className="text-[11px] text-slate-400 mt-2">
          © {new Date().getFullYear()} hiretheagent.dev. Built for autonomous development workflows.
        </div>
      </div>
    </footer>
  );
}
