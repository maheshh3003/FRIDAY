"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, Activity, Brain, FileText, Bell, Database, Clock, ChevronDown } from "lucide-react";

type AuditEvent = {
  timestamp: string;
  action: string;
  details: Record<string, any> | null;
};

const actionConfig: Record<string, { icon: any; color: string; label: string }> = {
  intelligence_pipeline_run: { icon: Brain, color: "text-purple-400", label: "Intelligence Pipeline" },
  reminders_generated: { icon: Bell, color: "text-pink-400", label: "Reminders Generated" },
  reminders_fired: { icon: Bell, color: "text-amber-400", label: "Reminders Fired" },
  form_extraction: { icon: FileText, color: "text-cyan-400", label: "Form Extraction" },
  vault_updated: { icon: Database, color: "text-emerald-400", label: "Vault Updated" },
};

export default function AuditPage() {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/audit")
      .then(res => res.json())
      .then(data => {
        setEvents(data.events || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="w-8 h-8 rounded-full border-2 border-pink-400 border-t-transparent animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-6 relative z-10">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-light tracking-tight text-white/90 mb-2">
          Audit <span className="font-normal text-pink-200 drop-shadow-[0_0_15px_rgba(244,114,182,0.2)]">Log</span>
        </h1>
        <p className="text-purple-200/60 font-light tracking-wide max-w-xl mx-auto">
          Complete transparency. Every action E.D.I.T.H has autonomously executed is recorded here.
        </p>
      </header>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="glass-panel p-4 text-center bg-purple-900/10">
          <p className="text-[10px] uppercase tracking-widest text-purple-300/50 mb-1">Total Actions</p>
          <p className="text-2xl font-light font-mono text-pink-100/90">{events.length}</p>
        </div>
        <div className="glass-panel p-4 text-center bg-purple-900/10">
          <p className="text-[10px] uppercase tracking-widest text-purple-300/50 mb-1">Pipeline Runs</p>
          <p className="text-2xl font-light font-mono text-pink-100/90">
            {events.filter(e => e.action === "intelligence_pipeline_run").length}
          </p>
        </div>
        <div className="glass-panel p-4 text-center bg-purple-900/10">
          <p className="text-[10px] uppercase tracking-widest text-purple-300/50 mb-1">Reminders Fired</p>
          <p className="text-2xl font-light font-mono text-pink-100/90">
            {events.filter(e => e.action === "reminders_fired").length}
          </p>
        </div>
      </div>

      {/* Timeline */}
      <div className="glass-panel p-6 bg-purple-900/10 border border-purple-500/20">
        <div className="flex items-center gap-2 mb-6">
          <Shield className="w-4 h-4 text-pink-400/80" />
          <h2 className="text-[11px] font-light tracking-widest uppercase text-purple-200/80">Action Timeline</h2>
        </div>

        {events.length === 0 ? (
          <p className="text-sm text-purple-200/40 text-center py-12 font-light">No audit events recorded yet. Actions will appear as E.D.I.T.H processes your data.</p>
        ) : (
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-[19px] top-2 bottom-2 w-[1px] bg-gradient-to-b from-pink-500/30 via-purple-500/20 to-transparent"></div>
            
            <ul className="space-y-1">
              {events.map((event, idx) => {
                const config = actionConfig[event.action] || { icon: Activity, color: "text-purple-300", label: event.action };
                const IconComponent = config.icon;
                const isExpanded = expandedIdx === idx;
                const ts = new Date(event.timestamp);

                return (
                  <motion.li 
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="relative pl-12"
                  >
                    {/* Timeline dot */}
                    <div className={`absolute left-2 top-3 w-6 h-6 rounded-full bg-black/40 border border-white/10 flex items-center justify-center`}>
                      <IconComponent className={`w-3 h-3 ${config.color}`} />
                    </div>

                    <button 
                      onClick={() => setExpandedIdx(isExpanded ? null : idx)}
                      className="w-full text-left p-3 rounded-lg hover:bg-white/5 transition-colors group"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className={`text-sm font-light ${config.color}`}>{config.label}</span>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Clock className="w-2.5 h-2.5 text-purple-400/40" />
                            <span className="text-[10px] font-mono text-purple-300/40">
                              {ts.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {ts.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                          </div>
                        </div>
                        {event.details && (
                          <ChevronDown className={`w-3.5 h-3.5 text-purple-300/30 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        )}
                      </div>
                      
                      {isExpanded && event.details && (
                        <motion.pre
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          className="mt-3 text-[11px] font-mono text-purple-200/50 bg-black/20 rounded-lg p-3 overflow-x-auto border border-white/5"
                        >
                          {JSON.stringify(event.details, null, 2)}
                        </motion.pre>
                      )}
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
