"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { AlertCircle, CalendarClock, CreditCard, FileText, CheckCircle2, ChevronRight, Zap, Bell, Clock, X } from "lucide-react";

type LifeItem = {
  id: string;
  item_type: string;
  title: string;
  due_date: string | null;
  amount: number | null;
  attention_score: number;
};

type Commitment = {
  id: string;
  name: string;
  amount: number;
  cadence: string;
  next_due_date: string;
};

type ReminderItem = {
  id: string;
  title: string;
  type: string;
  due_date: string | null;
  trigger_time: string;
  status: string;
};

export default function Dashboard() {
  const [briefing, setBriefing] = useState<LifeItem[]>([]);
  const [commitments, setCommitments] = useState<Commitment[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        const [briefingRes, commitmentsRes, remindersRes] = await Promise.all([
          fetch("/api/briefing", { cache: "no-store" }),
          fetch("/api/commitments", { cache: "no-store" }),
          fetch("/api/reminders", { cache: "no-store" })
        ]);
        
        if (briefingRes.ok) {
          const data = await briefingRes.json();
          setBriefing(data.attention_today || []);
        }
        if (commitmentsRes.ok) {
          const data = await commitmentsRes.json();
          setCommitments(data || []);
        }
        if (remindersRes.ok) {
          const data = await remindersRes.json();
          setReminders(data || []);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        // Only set loading false on the first fetch
        setTimeout(() => setLoading(false), 800);
      }
    }
    fetchData();
    
    // LIVE DEMO MODE: Poll rapidly every 3 seconds for snappy updates
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "bill": return <CreditCard className="w-6 h-6 text-pink-300 drop-shadow-[0_0_8px_rgba(244,114,182,0.3)]" />;
      case "appointment": return <CalendarClock className="w-6 h-6 text-purple-300 drop-shadow-[0_0_8px_rgba(216,180,254,0.3)]" />;
      case "form": return <FileText className="w-6 h-6 text-fuchsia-300 drop-shadow-[0_0_8px_rgba(240,171,252,0.3)]" />;
      case "renewal": return <CheckCircle2 className="w-6 h-6 text-purple-200 drop-shadow-[0_0_8px_rgba(233,213,255,0.3)]" />;
      default: return <AlertCircle className="w-6 h-6 text-pink-400 drop-shadow-[0_0_8px_rgba(244,114,182,0.3)]" />;
    }
  };

  const container: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemAnim: Variants = {
    hidden: { opacity: 0, y: 30, filter: "blur(10px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { type: "spring", stiffness: 100, damping: 15 } }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-6">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 border-4 border-purple-500/30 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Zap className="w-5 h-5 text-purple-300 animate-pulse" />
          </div>
        </div>
        <p className="text-purple-300 tracking-widest text-sm uppercase animate-pulse">Initializing Ops</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.8 }}
      className="space-y-12"
    >
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
        <div>
          <h1 className="text-5xl font-medium tracking-tight text-white/90 mb-2">
            {getGreeting()}, <span className="font-normal text-pink-200 drop-shadow-[0_0_15px_rgba(244,114,182,0.2)]">Chief</span>
          </h1>
          <p className="text-purple-100/90 font-medium text-lg tracking-wide">Here is your customized operational map.</p>
        </div>
        <div className="glass-panel px-6 py-3 shrink-0 bg-purple-900/10">
          <p className="font-mono text-2xl font-medium tracking-widest text-pink-100">{time}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Daily Briefing Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium tracking-widest uppercase flex items-center gap-3 text-purple-50">
              <Zap className="w-4 h-4 text-pink-400/80" /> Attention Today
            </h2>
            {briefing.length > 0 && (
              <span className="text-[10px] font-mono tracking-widest bg-pink-500/10 text-pink-300 px-3 py-1 rounded-full border border-pink-500/20 uppercase">
                {briefing.length} Items Actionable
              </span>
            )}
          </div>
          
          {briefing.length === 0 ? (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel p-16 text-center text-gray-400">
              <CheckCircle2 className="w-16 h-16 mx-auto mb-6 text-emerald-400/30 drop-shadow-[0_0_15px_rgba(52,211,153,0.2)]" />
              <p className="text-lg font-medium tracking-wide">You're all caught up. No urgent items in the pipeline.</p>
            </motion.div>
          ) : (
            <motion.div variants={container} initial="hidden" animate="show" className="space-y-4">
              <AnimatePresence>
                {briefing.map((item, idx) => (
                  <motion.div 
                    key={item.id || `briefing-${idx}`} 
                    variants={itemAnim}
                    whileHover={{ scale: 1.02 }}
                    className="glass-panel group p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6 transition-all"
                  >
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 group-hover:border-purple-500/30 transition-colors">
                      {getIcon(item.item_type)}
                    </div>
                    
                    <div className="flex-1 w-full">
                      <h3 className="font-medium text-xl leading-tight text-white mb-2">{item.title}</h3>
                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        {item.due_date && (
                          <span className="flex items-center text-purple-50 bg-purple-500/10 px-3 py-1 rounded-md">
                            Due {new Date(item.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                        {item.amount && (
                          <span className="flex items-center text-pink-200/90 font-mono bg-pink-500/10 px-3 py-1 rounded-md">
                            ${item.amount.toFixed(2)}
                          </span>
                        )}
                        <span className="text-[10px] text-purple-300/40 uppercase tracking-widest px-2 py-1 border border-purple-500/20 rounded-md">
                          {item.item_type}
                        </span>
                      </div>
                    </div>

                    <div className="w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between gap-4 mt-4 sm:mt-0 pt-4 sm:pt-0 border-t border-white/5 sm:border-t-0">
                      <div className="flex flex-col items-center sm:items-end gap-1">
                        <span className="text-[10px] text-purple-300/40 uppercase tracking-widest">Score</span>
                        <div className="text-lg font-mono text-pink-200/80">
                          {item.attention_score.toFixed(1)}
                        </div>
                      </div>
                      <button className="flex items-center gap-1 text-xs tracking-widest uppercase font-medium bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/20 text-pink-100 px-4 py-2 rounded-lg transition-colors shrink-0">
                        Resolve <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>

        {/* Commitments Column */}
        <div className="space-y-6 lg:pl-4">
          <h2 className="text-lg font-medium tracking-widest uppercase flex items-center gap-3 text-purple-50">
            <CreditCard className="w-4 h-4 text-purple-400/80" /> Active Radar
          </h2>
          
          <div className="glass-panel p-6 bg-purple-900/5">
            {commitments.length === 0 ? (
              <p className="text-sm text-purple-100/90 text-center py-8 font-medium">No commitments detected in the network.</p>
            ) : (
              <ul className="space-y-5">
                {commitments.map((comm, idx) => (
                  <li key={comm.id || `comm-${idx}`} className="group flex justify-between items-center pb-5 border-b border-purple-500/10 last:border-0 last:pb-0 cursor-pointer">
                    <div>
                      <p className="font-medium text-purple-50 group-hover:text-pink-200 transition-colors">{comm.name}</p>
                      <p className="text-[10px] text-purple-300/40 uppercase tracking-widest mt-1">{comm.cadence} renewal</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-pink-100 text-lg font-medium">${comm.amount.toFixed(2)}</p>
                      <p className="text-[10px] text-purple-400/60 font-mono mt-1">
                        {new Date(comm.next_due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            
            <button className="w-full mt-8 py-3 bg-purple-500/5 hover:bg-purple-500/10 rounded-lg text-xs font-medium tracking-widest uppercase text-purple-200/70 transition-colors border border-purple-500/20 border-dashed hover:border-solid hover:border-pink-400/40">
              Add Manual Commitment
            </button>
          </div>

          {/* Reminders / Notifications Panel */}
          <div className="glass-panel p-6 bg-purple-900/5">
            <h2 className="text-[11px] font-medium tracking-widest uppercase flex items-center gap-2 text-purple-50 mb-5">
              <Bell className="w-3.5 h-3.5 text-pink-400/80" /> Upcoming Reminders
              {reminders.length > 0 && (
                <span className="ml-auto text-[10px] font-mono bg-pink-500/10 text-pink-300 px-2 py-0.5 rounded-full border border-pink-500/20">
                  {reminders.length}
                </span>
              )}
            </h2>

            {reminders.length === 0 ? (
              <p className="text-sm text-purple-100/90 text-center py-6 font-medium">No pending reminders.</p>
            ) : (
              <ul className="space-y-3">
                {reminders.slice(0, 5).map((r, idx) => (
                  <li key={r.id || `rem-${idx}`} className="flex items-start gap-3 pb-3 border-b border-purple-500/10 last:border-0 last:pb-0">
                    <div className={`mt-1 p-1.5 rounded-lg ${r.status === 'sent' ? 'bg-pink-500/20' : 'bg-purple-500/10'}`}>
                      {r.status === 'sent' ? <Bell className="w-3 h-3 text-pink-300" /> : <Clock className="w-3 h-3 text-purple-300/60" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-purple-50 font-medium truncate">{r.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9px] uppercase tracking-widest text-purple-300/40">{r.type}</span>
                        {r.due_date && (
                          <span className="text-[9px] font-mono text-pink-300/60">
                            {new Date(r.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>
                    </div>
                    <button 
                      onClick={async () => {
                        await fetch(`/api/reminders/${r.id}?action=dismiss`, { method: 'PATCH' });
                        setReminders(prev => prev.filter(x => x.id !== r.id));
                      }}
                      className="mt-1 p-1 rounded-md hover:bg-white/10 transition-colors"
                    >
                      <X className="w-3 h-3 text-purple-300/40 hover:text-pink-300" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="glass-panel p-6 relative overflow-hidden group bg-purple-900/10">
            <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/10 blur-3xl group-hover:bg-pink-500/20 transition-colors"></div>
            <h3 className="text-[10px] font-medium text-purple-300/50 uppercase tracking-widest mb-2">Total Monthly Est.</h3>
            <div className="text-4xl font-medium font-mono text-pink-100 tracking-tight">
              ${commitments.reduce((acc, curr) => acc + curr.amount, 0).toFixed(2)}
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
