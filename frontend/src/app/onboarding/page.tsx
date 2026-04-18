"use client";

import { useState, useEffect } from "react";
import { User, MapPin, Phone, Mail, Building, FileText, CheckCircle2, Plus, Briefcase, UserCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function VaultOnboarding() {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedStatus, setSavedStatus] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/vault/profiles")
      .then(res => res.json())
      .then(data => {
        if(data.profiles && data.profiles.length > 0) {
            setProfiles(data.profiles);
        } else {
            // Default empty profile
            setProfiles([{
                profile_id: "Personal",
                name: "", email: "", phone: "", address: "", city: "", state: "", pin_code: "", context: ""
            }]);
        }
        setIsLoading(false);
      });
  }, []);

  const currentProfile = profiles[activeIndex] || {};

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const updatedProfiles = [...profiles];
    updatedProfiles[activeIndex] = {
        ...updatedProfiles[activeIndex],
        [e.target.name]: e.target.value
    };
    setProfiles(updatedProfiles);
    setSavedStatus(false);
  };

  const handleAddProfile = () => {
      const newProfileId = `Profile_${profiles.length + 1}`;
      const newProfile = {
          profile_id: newProfileId,
          name: "", email: "", phone: "", address: "", city: "", state: "", pin_code: "", context: ""
      };
      setProfiles([...profiles, newProfile]);
      setActiveIndex(profiles.length);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/vault/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentProfile)
      });
      if(res.ok) setSavedStatus(true);
    } catch(err) {
      console.error(err);
    } finally {
      setIsSaving(false);
      setTimeout(() => setSavedStatus(false), 3000);
    }
  };

  if(isLoading) {
      return (
          <div className="flex items-center justify-center min-h-[500px]">
              <div className="w-8 h-8 rounded-full border-2 border-pink-400 border-t-transparent animate-spin"></div>
          </div>
      );
  }

  return (
    <div className="max-w-5xl mx-auto py-12 px-6 relative z-10">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-light tracking-tight text-white/90 mb-2">
          Identity <span className="font-normal text-pink-200 drop-shadow-[0_0_15px_rgba(244,114,182,0.2)]">Vault</span>
        </h1>
        <p className="text-purple-200/60 font-light tracking-wide max-w-xl mx-auto">
          Configure multiple contexts (Personal, LLC). E.D.I.T.H automatically decides which profile to use based on the document it reads.
        </p>
      </header>

      <div className="flex flex-col md:flex-row gap-6">
          
          {/* Sidebar Tabs */}
          <div className="w-full md:w-64 flex flex-col gap-2">
              <div className="text-[10px] uppercase tracking-widest text-purple-300/50 mb-2 px-2">Active Profiles</div>
              {profiles.map((p, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setActiveIndex(idx)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-left transition-all ${activeIndex === idx ? 'bg-pink-500/20 border border-pink-500/30 text-pink-100 shadow-[0_0_15px_rgba(244,114,182,0.1)]' : 'bg-white/5 border border-white/5 text-purple-200/60 hover:bg-white/10'}`}
                  >
                      {p.profile_id.toLowerCase().includes('business') || p.profile_id.toLowerCase().includes('llc') ? <Briefcase className="w-4 h-4 opacity-70" /> : <UserCircle className="w-4 h-4 opacity-70" />}
                      {p.profile_id}
                  </button>
              ))}
              
              <button 
                  onClick={handleAddProfile}
                  className="flex items-center gap-2 px-4 py-3 mt-2 rounded-lg text-sm text-center border border-dashed border-purple-500/30 text-purple-300/70 hover:bg-purple-500/10 hover:text-purple-200 transition-all justify-center"
              >
                  <Plus className="w-4 h-4" /> Add Configuration
              </button>
          </div>

          {/* Form Editor */}
          <div className="flex-1 glass-panel p-8 min-h-[500px] border border-purple-500/20 bg-purple-900/10">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
                <div className="flex items-center gap-4 w-full max-w-sm">
                    <label className="text-[10px] uppercase tracking-widest text-pink-300/80 shrink-0">Profile ID:</label>
                    <input 
                        type="text" name="profile_id" value={currentProfile.profile_id} onChange={handleChange}
                        className="bg-transparent border-b border-white/20 px-2 py-1 text-xl font-light text-white w-full focus:outline-none focus:border-pink-400"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Column 1 */}
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-pink-300/80 flex items-center gap-2">
                            <User className="w-3 h-3" /> Full Name / Entity Name
                        </label>
                        <input 
                            type="text" name="name" value={currentProfile.name} onChange={handleChange}
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white/90 font-light focus:outline-none focus:border-pink-500/50 transition-colors"
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-purple-300/80 flex items-center gap-2">
                            <Mail className="w-3 h-3" /> Email Address
                        </label>
                        <input 
                            type="email" name="email" value={currentProfile.email} onChange={handleChange}
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white/90 font-light focus:outline-none focus:border-pink-500/50 transition-colors"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-purple-300/80 flex items-center gap-2">
                            <Phone className="w-3 h-3" /> Phone Number
                        </label>
                        <input 
                            type="tel" name="phone" value={currentProfile.phone} onChange={handleChange}
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white/90 font-light focus:outline-none focus:border-pink-500/50 transition-colors"
                        />
                    </div>
                </div>

                {/* Column 2 */}
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-purple-300/80 flex items-center gap-2">
                            <MapPin className="w-3 h-3" /> Address
                        </label>
                        <input 
                            type="text" name="address" value={currentProfile.address} onChange={handleChange}
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white/90 font-light focus:outline-none focus:border-pink-500/50 transition-colors"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-widest text-purple-300/80 flex items-center gap-2">
                                <Building className="w-3 h-3" /> City
                            </label>
                            <input 
                                type="text" name="city" value={currentProfile.city} onChange={handleChange}
                                className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white/90 font-light focus:outline-none focus:border-pink-500/50 transition-colors"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-widest text-purple-300/80">State / Prov</label>
                            <input 
                                type="text" name="state" value={currentProfile.state} onChange={handleChange}
                                className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white/90 font-light focus:outline-none focus:border-pink-500/50 transition-colors"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-purple-300/80">PIN / Zip Code</label>
                        <input 
                            type="text" name="pin_code" value={currentProfile.pin_code} onChange={handleChange}
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white/90 font-light focus:outline-none focus:border-pink-500/50 transition-colors"
                        />
                    </div>
                </div>

                <div className="md:col-span-2 space-y-2 mt-2">
                    <label className="text-[10px] uppercase tracking-widest text-pink-300/80 flex items-center gap-2">
                        <FileText className="w-3 h-3" /> Context Vector
                    </label>
                    <textarea 
                        name="context" value={currentProfile.context} onChange={handleChange} rows={4}
                        className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white/90 font-light text-sm focus:outline-none focus:border-pink-500/50 transition-colors resize-none"
                    />
                </div>
                
                <div className="md:col-span-2 flex items-center justify-end gap-6 pt-6 border-t border-white/5 mt-2">
                    {savedStatus && (
                       <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 text-emerald-400 text-xs tracking-widest uppercase">
                           <CheckCircle2 className="w-4 h-4" /> Synced to Vault
                       </motion.div>
                    )}
                    <button 
                      onClick={handleSave} 
                      disabled={isSaving}
                      className="bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/40 text-pink-100 px-8 py-3 rounded-xl tracking-widest uppercase text-xs font-medium transition-all shadow-[0_0_15px_rgba(244,114,182,0.15)] hover:shadow-[0_0_25px_rgba(244,114,182,0.3)] disabled:opacity-50"
                    >
                      {isSaving ? "Synchronizing..." : `Save '${currentProfile.profile_id}'`}
                    </button>
                </div>
            </div>
          </div>
      </div>
    </div>
  );
}
