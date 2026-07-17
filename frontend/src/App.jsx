import React, { useState, useEffect } from 'react';
import { 
  Home, RefreshCw, Box, Search, Play, FileText, CheckCircle, Clock, Database, Layers, ArrowRight,
  Shield, Code, Link, Cpu, BarChart, ExternalLink, Moon, Sun, 
  Settings as SettingsIcon, LogOut, Check, ChevronDown, Download, AlertCircle, X, CheckSquare, Sparkles, Server, Map, GitMerge, List, BookOpen, Key, Eye, Layout, File, Target, FlaskConical,
  ChevronRight, Lock, Menu, Bell, HelpCircle, Headset
} from 'lucide-react';
import { getStatus, getWorkflowStatus, getSession } from './api';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { motion } from 'framer-motion';

// Import Pages
import Dashboard from './pages/Dashboard';
import Discovery from './pages/Discovery';
import ProjectRunner from './pages/ProjectRunner';
import FunctionalTesting from './pages/FunctionalTesting';
import Settings from './pages/Settings';
import ChatbotWidget from './components/ChatbotWidget';
import Login from './pages/Login';
import AITestRecommendation from './pages/AITestRecommendation';
import Summary from './pages/Summary';

// Design Tokens for App
const T = {
  bg:        '#F7F8FC',
  card:      '#FFFFFF',
  primary:   '#5B5FF6',
  secondary: '#7B61FF',
  success:   '#12B76A',
  danger:    '#F04438',
  textPri:   '#101828',
  textSec:   '#667085',
  border:    '#EAECF0',
  radius:    '24px',
  shadow:    '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
};

const Card = ({ children, style, className = '', ...props }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: 'easeOut' }}
    style={{
      background: T.card,
      borderRadius: T.radius,
      boxShadow: T.shadow,
      border: `1px solid ${T.border}`,
      ...style,
    }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(true);

  const [sessionId, setSessionId] = useState(() => localStorage.getItem('assistant_session_id') || null);
  const [sessionData, setSessionData] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    if (sessionId) {
      localStorage.setItem('assistant_session_id', sessionId);
    } else {
      localStorage.removeItem('assistant_session_id');
    }
  }, [sessionId]);

  // Repository Analysis Page states
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analysisRepoUrl, setAnalysisRepoUrl] = useState('');
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState(null);
  const [analysisStatusText, setAnalysisStatusText] = useState('');
  const [analysisElapsedTime, setAnalysisElapsedTime] = useState(0);
  const [analysisTimeTaken, setAnalysisTimeTaken] = useState(null);

  // Migration Center Page states
  const [migrationResult, setMigrationResult] = useState(null);
  const [migrationRepoUrl, setMigrationRepoUrl] = useState('');
  const [migrationTargetVersion, setMigrationTargetVersion] = useState('21');
  const [migrationLoading, setMigrationLoading] = useState(false);
  const [migrationError, setMigrationError] = useState(null);
  const [migrationStatusText, setMigrationStatusText] = useState('');
  const [migrationHistory, setMigrationHistory] = useState([]);
  const [migrationElapsedTime, setMigrationElapsedTime] = useState(0);
  const [migrationTimeTaken, setMigrationTimeTaken] = useState(null);

  // Ticking effect for migration loading timer
  useEffect(() => {
    let intervalId;
    if (migrationLoading) {
      const startTime = Date.now();
      setMigrationElapsedTime(0);
      intervalId = setInterval(() => {
        setMigrationElapsedTime(((Date.now() - startTime) / 1000).toFixed(1));
      }, 100);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [migrationLoading]);


  // Auto sync migration details when analysis result updates
  useEffect(() => {
    if (analysisResult && analysisResult.repoUrl) {
      setAnalysisRepoUrl(analysisResult.repoUrl);
      setMigrationRepoUrl(analysisResult.repoUrl);
      if (analysisResult.migrationRecommendation) {
        if (analysisResult.migrationRecommendation.includes('21')) {
          setMigrationTargetVersion('21');
        } else if (analysisResult.migrationRecommendation.includes('17')) {
          setMigrationTargetVersion('17');
        }
      }
    }
  }, [analysisResult]);

  // KPI STATE for persistent cards
  const [status, setStatus] = useState({ ragInitialized: false, ragMessage: '', provider: '' });
  const [stats, setStats] = useState({ reposAnalyzed: 0, migrationsRun: 0, filesConverted: 0 });
  const [migrations, setMigrations] = useState([]);

  const [workflowState, setWorkflowState] = useState({ analysisCompleted: false, runnerCompleted: false });

  // Session Hydration
  useEffect(() => {
    if (!sessionId) return;
    getSession(sessionId).then(data => {
      if (data) {
        setSessionData(data);
        if (data.analysisResult) setAnalysisResult(data.analysisResult);
        if (data.repoUrl) {
          setAnalysisRepoUrl(data.repoUrl);
          setMigrationRepoUrl(data.repoUrl);
        }
        if (data.workflowState) {
          setWorkflowState(prev => ({
             ...prev, 
             analysisCompleted: data.workflowState.analysisCompleted || prev.analysisCompleted,
             runnerCompleted: data.workflowState.runnerCompleted || prev.runnerCompleted
          }));
        }
        if (data.migrationResult) setMigrationResult(data.migrationResult);
        if (data.stats) setStats(data.stats);
        if (data.migrations) setMigrations(data.migrations);
      }
    }).catch(console.error);
  }, [sessionId, activeTab]);

  useEffect(() => {
    const fetchStatus = () => {
      getStatus()
        .then(data => setStatus(data))
        .catch(() => setStatus({ ragInitialized: false, ragMessage: 'Disconnected', provider: '' }));
    };
    
    const fetchWorkflow = async () => {
      if (analysisRepoUrl) {
        const repoName = analysisRepoUrl.split('/').pop().replace('.git', '');
        try {
          const ws = await getWorkflowStatus(repoName);
          setWorkflowState(prev => ({
            ...prev,
            analysisCompleted: ws.analysisCompleted || prev.analysisCompleted,
            runnerCompleted: ws.runnerCompleted || prev.runnerCompleted
          }));
        } catch (e) {
          // Ignore
        }
      }
    };

    fetchStatus();
    fetchWorkflow();
    const interval = setInterval(() => {
      fetchStatus();
      fetchWorkflow();
    }, 5000);
    return () => clearInterval(interval);
  }, [analysisRepoUrl, activeTab]);

  // Compute KPI values
  const normalizedMigrations = migrations.map(m => {
    if (m.repoUrl && !m.repo) {
      const repoName = m.repoUrl.split('/').pop()?.replace('.git', '') || m.repoUrl;
      const statusStr = (m.success || m.buildStatus === 'Success' || m.buildStatus === 'Build Success') ? 'Success' : (m.buildStatus === 'Running' || m.buildStatus === 'PENDING' ? 'Running' : 'Failed');
      return {
        ...m,
        repo: repoName,
        status: statusStr,
      };
    }
    return m;
  });

  const applied = normalizedMigrations.filter(m => m.status === 'Success').length || 0;
  const failed = normalizedMigrations.filter(m => m.status === 'Failed').length || 0;
  const inProgress = normalizedMigrations.filter(m => m.status === 'Running').length || 0;
  const total = applied + failed + inProgress;
  const successRate = total > 0 ? Math.round((applied / total) * 100) : 0;

  const sidebarItems = [
    { id: 'dashboard', label: 'Connect Repository', number: 1 },
    { id: 'discovery', label: 'Project Discovery', number: 2 },
    { id: 'test-recommendation', label: 'Testing Strategy', number: 3 },
    { id: 'testing', label: 'Execute Tests', number: 4 },
    { id: 'results', label: 'Test Results', number: 5 },
    { id: 'summary', label: 'Reports & Downloads', number: 6 }
  ];

  const renderContent = () => {
    return (
      <>
        <div className={activeTab === 'dashboard' ? 'block h-full w-full' : 'hidden'}>
          <Dashboard 
            setActiveTab={setActiveTab} 
            setAnalysisRepoUrl={setAnalysisRepoUrl}
            setAnalysisResult={setAnalysisResult}
            sessionId={sessionId}
            setSessionId={setSessionId}
            analysisRepoUrl={analysisRepoUrl}
          />
        </div>
        <div className={activeTab === 'settings' ? 'block h-full w-full' : 'hidden'}>
          <Settings />
        </div>
        <div className={activeTab === 'discovery' ? 'block h-full w-full' : 'hidden'}>
          <Discovery
            setActiveTab={setActiveTab}
            repoUrl={analysisRepoUrl}
            setRepoUrl={setAnalysisRepoUrl}
            loading={analysisLoading}
            setLoading={setAnalysisLoading}
            result={analysisResult}
            setResult={setAnalysisResult}
            error={analysisError}
            setError={setAnalysisError}
            statusText={analysisStatusText}
            setStatusText={setAnalysisStatusText}
            elapsedTime={analysisElapsedTime}
            timeTaken={analysisTimeTaken}
            setTimeTaken={setAnalysisTimeTaken}
            workflowState={workflowState}
            setWorkflowState={setWorkflowState}
            sessionId={sessionId}
            setSessionId={setSessionId}
          />
        </div>
        <div className={activeTab === 'test-recommendation' ? 'block h-full w-full' : 'hidden'}>
          <AITestRecommendation
            setActiveTab={setActiveTab}
            repoUrl={migrationRepoUrl}
            workflowState={workflowState}
            setWorkflowState={setWorkflowState}
            analysisResult={analysisResult}
            sessionId={sessionId}
          />
        </div>
        <div className={(activeTab === 'results' || activeTab === 'testing') ? 'block h-full w-full' : 'hidden'}>
          <FunctionalTesting
            setActiveTab={setActiveTab}
            repoUrl={migrationRepoUrl}
            analysisResult={analysisResult}
            result={migrationResult}
            workflowState={workflowState}
            setWorkflowState={setWorkflowState}
            sessionId={sessionId}
          />
        </div>
        <div className={activeTab === 'summary' ? 'block h-full w-full' : 'hidden'}>
          <Summary repoUrl={analysisRepoUrl || migrationRepoUrl} sessionId={sessionId} />
        </div>
      </>
    );
  };

  if (!isLoggedIn) {
    return <Login onLogin={(user) => { setIsLoggedIn(true); setCurrentUser(user); }} />;
  }

  return (
    <div className="flex h-screen bg-[#F9FAFB] font-sans text-[#111827] overflow-hidden">
      
      {/* ── LEFT VERTICAL SIDEBAR ── */}
      <aside className="w-[280px] bg-white border-r border-[#F3F4F6] flex flex-col flex-shrink-0 z-20 shadow-sm relative">
        <div className="h-[90px] px-8 flex items-center gap-3">
          <div className="text-[#5C36E0]">
            <Sparkles size={32} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="font-extrabold text-[26px] tracking-tight text-[#0F172A] leading-none">PROVA</h1>
            <p className="text-[12px] text-[#6B7280] font-medium mt-1 flex items-center gap-1">AI Testing Platform</p>
          </div>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-4 overflow-y-auto">
          {sidebarItems.map((item, index) => {
            const isActive = activeTab === item.id;
            
            let isLocked = false;
            let lockedReason = '';
            if ((item.id === 'test-recommendation' || item.id === 'testing' || item.id === 'results') && !workflowState.analysisCompleted) {
              isLocked = true;
              lockedReason = 'Complete Repository Analysis before accessing this phase.';
            }

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (isLocked) {
                    alert(lockedReason);
                    return;
                  }
                  setActiveTab(item.id);
                }}
                title={isLocked ? lockedReason : ''}
                disabled={isLocked}
                className={`w-full flex items-center gap-4 px-4 py-4 rounded-xl text-[15px] font-bold transition-all
                  ${isActive 
                    ? 'bg-[#F5F3FF] text-[#5C36E0]' 
                    : isLocked 
                      ? 'text-[#9CA3AF] cursor-not-allowed opacity-60'
                      : 'text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827]'
                  }
                `}
              >
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-black ${isActive ? 'bg-[#5C36E0] text-white shadow-sm' : isLocked ? 'bg-[#E5E7EB] text-[#9CA3AF]' : 'bg-[#F3F4F6] text-[#4B5563]'}`}>
                  {item.number}
                </div>
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Need Help Card */}
        <div className="p-6">
          <div className="bg-[#F9FAFB] border border-[#F3F4F6] rounded-2xl p-5 shadow-sm">
            <h3 className="text-[16px] font-bold text-[#111827] mb-2">Need Help?</h3>
            <p className="text-[13px] text-[#6B7280] mb-4 leading-relaxed">
              We're here to help you at every step.
            </p>
            <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-[#E5E7EB] rounded-xl text-[#5C36E0] text-sm font-bold shadow-sm hover:bg-[#F9FAFB] transition-colors">
              <Headset size={16} /> Contact Support
            </button>
          </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT AREA ── */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative bg-[#F9FAFB]">
        
        {/* ── TOP NAVIGATION ── */}
        <header className="h-[90px] flex-shrink-0 bg-transparent px-8 flex items-center justify-end z-10 w-full">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setActiveTab('settings')}
              className={`p-2 rounded-full transition-colors text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] ${activeTab === 'settings' ? 'text-[#5C36E0] bg-[#F5F3FF]' : ''}`}
              title="Settings"
            >
              <SettingsIcon size={22} strokeWidth={2} />
            </button>
            
            <div className="h-6 w-[1px] bg-[#E5E7EB]"></div>
            
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="w-10 h-10 rounded-full bg-[#5C36E0] flex items-center justify-center text-white font-bold text-sm shadow-sm uppercase">
                {currentUser ? currentUser.substring(0, 2) : 'A'}
              </div>
              <div className="hidden sm:flex flex-col">
                <div className="flex items-center gap-2">
                  <p className="text-[14px] font-bold text-[#111827] leading-none capitalize">{currentUser || 'Admin'}</p>
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <p className="text-[12px] text-[#6B7280] leading-none">Administrator</p>
                  <ChevronDown size={14} className="text-[#6B7280] group-hover:text-[#111827]" />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ── DYNAMIC CONTENT ── */}
        <main className="flex-1 overflow-y-auto bg-transparent flex flex-col relative px-8 pb-8">
          <div className="flex-1 w-full flex flex-col">
            {renderContent()}
          </div>
        </main>
      </div>
      
      <ChatbotWidget />
    </div>
  );
}

