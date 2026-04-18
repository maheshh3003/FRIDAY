"use client";

import { useState } from "react";
import { UploadCloud, File, CheckCircle2, ChevronRight, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function FormAssist() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<Record<string, string> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      // Send to FastAPI Forms intelligence pipeline
      const res = await fetch("/api/forms/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      
      if (res.ok && data.status === "success") {
        setResults(data.fields);
      } else {
        setError(data.detail || "Failed to process document");
      }
    } catch (err) {
      console.error(err);
      setError("Network or pipeline error occurred.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
      <div className="max-w-6xl mx-auto py-12 px-6 relative z-10">
      <header className="mb-12 border-b border-white/5 pb-6">
        <h1 className="text-5xl font-light tracking-tight text-white/90 mb-2">
          Form <span className="font-normal text-pink-200 drop-shadow-[0_0_15px_rgba(244,114,182,0.2)]">Assist</span>
        </h1>
        <p className="text-purple-200/60 font-light text-lg tracking-wide max-w-2xl">
          Drop any documents. E.D.I.T.H will securely cross-reference your MongoDB Identity Vault and automatically draft the answers.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Upload Zone */}
        <div className="space-y-6">
          <div 
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`glass-panel border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center p-12 text-center h-[350px]
              ${isDragging ? 'border-pink-400 bg-pink-500/10' : 'border-purple-500/30 hover:border-purple-400/50 hover:bg-purple-900/10'}
            `}
          >
            {file ? (
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center mb-4 border border-purple-500/30 shadow-[0_0_20px_rgba(168,85,247,0.2)]">
                  <File className="w-8 h-8 text-purple-300 drop-shadow-[0_0_8px_rgba(216,180,254,0.5)]" />
                </div>
                <p className="text-pink-100 font-medium tracking-wide mb-1">{file.name}</p>
                <p className="text-xs text-purple-300/60 uppercase tracking-widest">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                <button 
                  onClick={() => { setFile(null); setResults(null); setError(null); }}
                  className="mt-6 text-xs font-light text-pink-400/80 hover:text-pink-300 uppercase tracking-widest flex items-center gap-1 transition-colors"
                >
                  <X className="w-3 h-3" /> Remove File
                </button>
              </div>
            ) : (
              <>
                <UploadCloud className={`w-16 h-16 mb-6 transition-colors duration-300 ${isDragging ? 'text-pink-400 drop-shadow-[0_0_15px_rgba(244,114,182,0.5)]' : 'text-purple-400/50'}`} />
                <p className="text-lg text-purple-100/90 font-light mb-2">Drag & Drop document here</p>
                <p className="text-xs text-purple-300/50 uppercase tracking-widest">Supports PDF, JPG, PNG</p>
                <label className="mt-8 cursor-pointer bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-200 px-6 py-2 rounded-lg text-xs tracking-widest uppercase transition-colors">
                  Browse Files
                  <input type="file" className="hidden" accept=".pdf,image/*" onChange={(e) => {
                    if (e.target.files && e.target.files[0]) setFile(e.target.files[0]);
                  }} />
                </label>
              </>
            )}
          </div>

          <button 
            disabled={!file || isProcessing}
            onClick={handleUpload}
            className={`w-full py-4 rounded-xl font-light tracking-widest uppercase text-sm transition-all duration-300 flex items-center justify-center gap-2
              ${!file || isProcessing ? 'bg-purple-900/40 text-purple-200/30 cursor-not-allowed border border-white/5 opacity-50' : 'bg-pink-500/20 text-pink-100 hover:bg-pink-500/30 border border-pink-500/40 shadow-[0_0_20px_rgba(244,114,182,0.2)] hover:shadow-[0_0_30px_rgba(244,114,182,0.4)]'}
            `}
          >
            {isProcessing ? (
               <><span className="w-4 h-4 rounded-full border-2 border-pink-300 border-t-transparent animate-spin"></span> Extracting Vault Intelligence...</>
            ) : (
               <>Draft Answers <ChevronRight className="w-4 h-4" /></>
            )}
          </button>
          
          {error && <p className="text-xs text-red-400/80 uppercase tracking-widest text-center mt-2">{error}</p>}
        </div>

        {/* Results Visualizer */}
        <div className="glass-panel p-8 bg-purple-900/5 min-h-[450px] relative border-l border-t border-purple-500/20">
          <h2 className="text-xs font-light tracking-widest uppercase text-purple-200/80 mb-8 border-b border-purple-500/10 pb-4 flex justify-between">
            <span>Intelligence Draft</span>
            {results && <span className="text-emerald-400/80">Pending Approval</span>}
          </h2>

          {!results && !isProcessing && (
            <div className="h-64 flex flex-col items-center justify-center text-center opacity-40">
              <CheckCircle2 className="w-12 h-12 text-purple-300 mb-4" />
              <p className="text-sm font-light tracking-wide text-purple-100">Upload a document to project automated field mappings.</p>
            </div>
          )}

          {isProcessing && (
            <div className="space-y-6 mt-4">
               {[1, 2, 3].map((i) => (
                 <div key={i} className="animate-pulse flex flex-col gap-2">
                   <div className="h-2 w-20 bg-pink-500/20 rounded"></div>
                   <div className="h-12 w-full bg-purple-500/10 rounded-lg border border-purple-500/20"></div>
                 </div>
               ))}
            </div>
          )}

          <AnimatePresence>
            {results && !isProcessing && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-5 overflow-y-auto max-h-[450px] pr-2 custom-scrollbar pb-6"
              >
                {Object.entries(results).map(([key, val], idx) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    key={key} 
                    className="flex flex-col gap-1 border border-pink-500/20 p-4 rounded-xl bg-pink-500/5 relative overflow-hidden group hover:border-pink-400/40 transition-colors"
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/10 blur-xl group-hover:bg-pink-500/20 transition-colors pointer-events-none"></div>
                    <label className="text-[10px] text-pink-300/80 uppercase tracking-widest mb-1">{key}</label>
                    <input 
                       type="text" 
                       defaultValue={val as string} 
                       className="bg-transparent border-b border-white/10 outline-none text-white/90 font-light text-lg tracking-wide w-full focus:border-pink-400/80 transition-colors pb-1"
                    />
                  </motion.div>
                ))}

                <button 
                   onClick={() => alert("Form Data securely exported!")}
                   className="w-full mt-8 py-4 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-xl uppercase tracking-widest text-xs font-light transition-all shadow-[0_0_15px_rgba(16,185,129,0.1)] hover:shadow-[0_0_25px_rgba(16,185,129,0.2)]"
                >
                  Approve & Export Mappings
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
