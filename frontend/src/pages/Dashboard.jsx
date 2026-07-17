import React, { useState } from 'react';
import { GitBranch, Shield, ShieldCheck, Lock, Eye, AlertCircle, ArrowRight, Code, Sparkles, Key, CheckCircle2, Link2 } from 'lucide-react';
import { validateRepository } from '../api';
import { motion, AnimatePresence } from 'framer-motion';

const Github = ({ size = 24, className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

export default function Dashboard({ setActiveTab, setAnalysisRepoUrl, setAnalysisResult, sessionId, setSessionId, analysisRepoUrl }) {
  const [repoUrl, setRepoUrl] = useState('');
  const [patToken, setPatToken] = useState('');
  const [validationState, setValidationState] = useState('initial'); // 'initial' | 'loading' | 'success' | 'error' | 'requires_auth'
  const [validationMessage, setValidationMessage] = useState('');
  const [isValidated, setIsValidated] = useState(false);
  const [showToken, setShowToken] = useState(false);

  // Trigger validation either automatically or by user action
  const handleValidate = async (e) => {
    if (e) e.preventDefault();
    if (isValidated) {
      handleContinue();
      return;
    }
    if (!repoUrl.trim()) return;

    setValidationState('loading');
    setValidationMessage('');
    setIsValidated(false);

    try {
      // Pass patToken only if we know we are authenticating
      const data = await validateRepository(repoUrl, patToken || null);
      
      if (data.requiresPat && !patToken) {
        setValidationState('requires_auth');
        setValidationMessage('This repository is private. Please provide a Personal Access Token (PAT) to continue.');
      } else if (data.isValid) {
        setValidationState('success');
        setValidationMessage(data.message || 'Repository successfully validated.');
        setIsValidated(true);
        // Automatically proceed after short delay on success
        setTimeout(() => handleContinue(repoUrl), 1000);
      } else {
        setValidationState('error');
        setValidationMessage(data.message || 'Failed to validate repository.');
      }
    } catch (err) {
      setValidationState('error');
      setValidationMessage('Network error or unable to connect to validation service.');
    }
  };

  // If user changes URL, reset validation
  const handleUrlChange = (e) => {
    setRepoUrl(e.target.value);
    setValidationState('initial');
    setValidationMessage('');
    setPatToken('');
    setIsValidated(false);
  };

  const handleContinue = (urlToUse) => {
    const finalUrl = urlToUse || repoUrl;
    if (setAnalysisRepoUrl) setAnalysisRepoUrl(finalUrl);
    if (setAnalysisResult) setAnalysisResult(null);
    // Only reset the session if the repository has changed
    if (analysisRepoUrl !== finalUrl && setSessionId) {
      setSessionId(null);
    }
    setActiveTab('discovery');
  };

  return (
    <div className="flex flex-col gap-10 w-full animate-fadeIn max-w-[1200px] mx-auto">
      
      {/* ── HERO SECTION ── */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-10">
        <div className="flex-1 space-y-4">
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#111827] tracking-tight">
            AI Functional Testing Platform
          </h1>
          <p className="text-[#4B5563] text-lg leading-relaxed max-w-2xl">
            Let PROVA analyze your application, generate smart test cases automatically and deliver professional test reports.
          </p>
        </div>
        
        {/* Illustration */}
        <div className="hidden lg:flex relative w-[280px] h-[200px] items-center justify-center">
          <div className="absolute inset-0 bg-gradient-to-br from-[#7C3AED]/10 to-[#8B5CF6]/5 rounded-[40px] blur-2xl" />
          
          <motion.div 
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="relative z-10 w-32 h-32 bg-gradient-to-br from-[#7C3AED] to-[#6D28D9] rounded-3xl shadow-xl flex items-center justify-center transform -rotate-6"
          >
            <Code size={56} className="text-white" strokeWidth={2} />
          </motion.div>
          
          <motion.div 
            initial={{ y: -10, opacity: 0, scale: 0.8 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="absolute bottom-6 right-8 z-20 w-16 h-16 bg-white rounded-2xl shadow-lg border border-[#E5E7EB] flex items-center justify-center"
          >
            <Github size={36} className="text-[#111827]" />
          </motion.div>
          
          {/* Sparkles */}
          <Sparkles className="absolute top-4 left-4 text-[#C4B5FD] w-6 h-6 animate-pulse" />
          <Sparkles className="absolute bottom-12 left-0 text-[#A78BFA] w-4 h-4 animate-pulse delay-75" />
          <Sparkles className="absolute top-1/2 right-0 text-[#C4B5FD] w-5 h-5 animate-pulse delay-150" />
        </div>
      </div>

      {/* ── MAIN CONNECT CARD ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="bg-white rounded-3xl p-8 lg:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#E5E7EB]"
      >
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-[#111827] mb-2">Connect</h2>
          <p className="text-[#6B7280]">
            Start by connecting your repository, PROVA will analyze your project and understand its structure.
          </p>
        </div>

        <form onSubmit={handleValidate} className="space-y-6">
          
          {/* Repo URL Input Group */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1 group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Link2 className="h-5 w-5 text-[#9CA3AF] group-focus-within:text-[#7C3AED] transition-colors" />
              </div>
              <input
                type="url"
                value={repoUrl}
                onChange={handleUrlChange}
                placeholder="https://github.com/username/repository"
                required
                disabled={validationState === 'loading'}
                className="w-full pl-11 pr-4 py-4 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] focus:ring-4 focus:ring-[#7C3AED]/10 focus:border-[#7C3AED] focus:bg-white outline-none transition-all text-[15px] font-medium text-[#111827] placeholder:font-normal placeholder:text-[#9CA3AF]"
              />
            </div>
            
            <button
              type="submit"
              disabled={!repoUrl.trim() || validationState === 'loading'}
              className="px-8 py-4 bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shadow-sm min-w-[140px] flex items-center justify-center"
            >
              {validationState === 'loading' ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Checking...</span>
                </div>
              ) : validationState === 'success' ? (
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={18} />
                  <span>Connected</span>
                </div>
              ) : (
                'Connect'
              )}
            </button>
          </div>

          {/* Error Message for URL */}
          {validationState === 'error' && (
            <div className="flex items-center gap-2 text-[#DC2626] text-sm font-medium mt-2">
              <AlertCircle size={16} />
              {validationMessage}
            </div>
          )}

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg text-sm font-medium text-[#166534]">
              <ShieldCheck size={16} className="text-[#22C55E]" />
              Public & Private Repositories
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg text-sm font-medium text-[#1E40AF]">
              <Lock size={16} className="text-[#3B82F6]" />
              Secure Connection
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#FFF7ED] border border-[#FED7AA] rounded-lg text-sm font-medium text-[#C2410C]">
              <Eye size={16} className="text-[#F97316]" />
              Read-Only Access
            </div>
          </div>

          {/* Private Repo Auth Field */}
          <AnimatePresence>
            {validationState === 'requires_auth' && (
              <motion.div 
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: 'auto', marginTop: 24 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                className="overflow-hidden"
              >
                <div className="p-6 border border-[#E5E7EB] border-dashed rounded-2xl bg-[#FAFAFA]">
                  <div className="flex items-center gap-2 mb-2">
                    <Lock size={18} className="text-[#111827]" />
                    <h3 className="text-base font-bold text-[#111827]">Private Repository Access</h3>
                  </div>
                  <p className="text-sm text-[#6B7280] mb-5">
                    This repository is private. Please provide a Personal Access Token (PAT) to continue.
                  </p>
                  
                  <div className="flex flex-col md:flex-row gap-4 mb-4">
                    <div className="relative flex-1 group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Key className="h-5 w-5 text-[#9CA3AF] group-focus-within:text-[#7C3AED] transition-colors" />
                      </div>
                      <input
                        type={showToken ? "text" : "password"}
                        value={patToken}
                        onChange={(e) => setPatToken(e.target.value)}
                        placeholder="Enter your Personal Access Token (PAT)"
                        required
                        className="w-full pl-11 pr-12 py-3.5 rounded-xl border border-[#E5E7EB] bg-white focus:ring-4 focus:ring-[#7C3AED]/10 focus:border-[#7C3AED] outline-none transition-all font-mono text-sm text-[#111827]"
                      />
                      <button 
                        type="button"
                        onClick={() => setShowToken(!showToken)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#9CA3AF] hover:text-[#4B5563] transition-colors"
                      >
                        <Eye className="h-5 w-5" />
                      </button>
                    </div>
                    
                    <button
                      type="submit"
                      disabled={!patToken.trim() || validationState === 'loading'}
                      className="px-6 py-3.5 bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] hover:border-[#D1D5DB] text-[#374151] font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap min-w-[140px]"
                    >
                      {validationState === 'loading' ? 'Validating...' : 'Validate Token'}
                    </button>
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs font-medium text-[#059669]">
                    <CheckCircle2 size={14} />
                    Your token is encrypted and stored securely. We only use it to access your repository.
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </form>
      </motion.div>
      
      {/* ── WORKFLOW EXPLANATION ── */}
      <div className="mt-4">
        <h3 className="text-xl font-bold text-[#111827] mb-8">How PROVA Works (Step-by-Step)</h3>
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 w-full">
          {[
            { label: 'Connect', desc: 'Link your GitHub repository', icon: <Link2 size={24} className="text-[#6D28D9]" />, color: 'bg-[#F3E8FF] border-[#E9D5FF]' },
            { label: 'Discovery', desc: 'AI analyzes your project', icon: <Eye size={24} className="text-[#0284C7]" />, color: 'bg-[#E0F2FE] border-[#BAE6FD]' },
            { label: 'Test Strategy', desc: 'Define testing approach', icon: <Code size={24} className="text-[#D97706]" />, color: 'bg-[#FEF3C7] border-[#FDE68A]' },
            { label: 'Execute Test', desc: 'Run tests in real browsers', icon: <ArrowRight size={24} className="text-[#059669]" />, color: 'bg-[#D1FAE5] border-[#A7F3D0]' },
            { label: 'Reports', desc: 'Get graphical data & analytics', icon: <Sparkles size={24} className="text-[#E11D48]" />, color: 'bg-[#FFE4E6] border-[#FECDD3]' }
          ].map((step, idx, arr) => (
            <React.Fragment key={idx}>
              <div className="flex flex-col items-center text-center flex-1">
                <div className={`w-16 h-16 rounded-full ${step.color} border-2 flex items-center justify-center mb-4 shadow-sm`}>
                  {step.icon}
                </div>
                <h4 className="text-sm font-bold text-[#111827] mb-1">{step.label}</h4>
                <p className="text-xs text-[#6B7280]">{step.desc}</p>
              </div>
              
              {idx < arr.length - 1 && (
                <div className="hidden md:flex text-[#D1D5DB] flex-shrink-0">
                  <ArrowRight size={20} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

    </div>
  );
}
