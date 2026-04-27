import React, { useState, useEffect } from 'react';
import { ToastProvider } from './components/Toast';
import Sidebar from './components/Sidebar';

// Modules
import Dashboard from './modules/Dashboard';
import PartyManagement from './modules/PartyManagement';
import NewJob from './modules/NewJob';
import JobTracker from './modules/JobTracker';
import KarigarManagement from './modules/KarigarManagement';
import KarigarAssignment from './modules/KarigarAssignment';
import Outsourcing from './modules/Outsourcing';
import FinalOutput from './modules/FinalOutput';
import Ledger from './modules/Ledger';
import Reports from './modules/Reports';
import Settings from './modules/Settings';

function AppContent() {
  const [activeModule, setActiveModule] = useState('dashboard');
  const [history, setHistory] = useState(['dashboard']);
  const [subHistory, setSubHistory] = useState([]); 
  const [sidebarCollapsed, setSidebarCollapsed] = useState(window.innerWidth < 1024);
  
  const [editJobId, setEditJobId] = useState(null);

  const navigateTo = (mod, fromSidebar = false) => {
    if (mod === activeModule && !fromSidebar) return;
    setEditJobId(null);
    setActiveModule(mod);
    
    if (fromSidebar) {
      setHistory([mod]);
      setSubHistory([]);
      window.history.pushState({ module: mod, isSub: false }, '', '');
    } else {
      setHistory(prev => [...prev, mod]);
      setSubHistory([]);
      window.history.pushState({ module: mod, isSub: false }, '', '');
    }

    if (window.innerWidth < 1024) {
      setSidebarCollapsed(true);
    }
  };

  // Sync with browser back/forward buttons
  useEffect(() => {
    const handlePopState = (event) => {
      if (event.state && event.state.module) {
        setActiveModule(event.state.module);
        // If it was a sidebar-level navigation, reset history
        if (event.state.isSub) {
          // Sub-navigation handling could be more complex, 
          // but for now we just update the active module
        } else {
          setHistory([event.state.module]);
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    
    // Initial state
    window.history.replaceState({ module: 'dashboard', isSub: false }, '', '');
    
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const getModuleLabel = (id) => {
    const labels = {
      'dashboard': 'Dashboard',
      'parties': 'Parties',
      'new-job': 'New Job',
      'job-tracker': 'Job Tracker',
      'karigar': 'Karigar',
      'assignment': 'Assignment',
      'outsourcing': 'Outsourcing',
      'delivery': 'Delivery',
      'ledger': 'Ledger',
      'reports': 'Reports',
      'settings': 'Settings'
    };
    return labels[id] || 'Previous';
  };

  const handleBack = () => {
    if (subHistory.length > 0) {
      const newSub = [...subHistory];
      const last = newSub.pop();
      last.callback();
      setSubHistory(newSub);
      return;
    }

    if (history.length > 1) {
      const newHistory = [...history];
      newHistory.pop(); 
      const prevMod = newHistory[newHistory.length - 1];
      setHistory(newHistory);
      setActiveModule(prevMod);
      setEditJobId(null);
    }
  };

  const pushSubHistory = (label, callback) => {
    setSubHistory(prev => [...prev, { label, callback }]);
  };

  const handleEditJob = (id) => {
    setEditJobId(id);
    setActiveModule('new-job');
    setHistory(prev => [...prev, 'new-job']);
    setSubHistory([]);
  };

  const renderModule = () => {
    const props = { 
      onNavigate: navigateTo, 
      pushSubHistory, 
      clearSubHistory: () => setSubHistory([]) 
    };

    switch (activeModule) {
      case 'dashboard': return <Dashboard {...props} />;
      case 'parties': return <PartyManagement {...props} />;
      case 'new-job': return <NewJob {...props} editJobId={editJobId} onSaved={() => navigateTo('job-tracker')} />;
      case 'job-tracker': return <JobTracker {...props} onEditJob={handleEditJob} />;
      case 'karigar': return <KarigarManagement {...props} />;
      case 'assignment': return <KarigarAssignment {...props} />;
      case 'outsourcing': return <Outsourcing {...props} />;
      case 'delivery': return <FinalOutput {...props} />;
      case 'ledger': return <Ledger {...props} />;
      case 'reports': return <Reports {...props} />;
      case 'settings': return <Settings {...props} />;
      default: return <Dashboard {...props} />;
    }
  };

  const prevModule = history.length > 1 ? history[history.length - 2] : null;
  const backLabel = subHistory.length > 0 
    ? `Back to ${subHistory[subHistory.length - 1].label}`
    : `Back to ${getModuleLabel(prevModule)}`;

  return (
    <div className="flex h-screen bg-[#FDF8F0] overflow-hidden relative">
      <Sidebar 
        active={activeModule} 
        onNavigate={(mod) => navigateTo(mod, true)} 
        collapsed={sidebarCollapsed} 
        setCollapsed={setSidebarCollapsed} 
      />
      <div 
        className={`flex-1 flex flex-col min-w-0 h-full transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'}`}
      >
        {/* Header */}
        <header className="h-16 bg-[#FDF8F0] border-b border-[#D4A017]/20 flex items-center justify-between px-4 shrink-0 z-20">
          <div className="flex items-center">
            <button 
              onClick={() => setSidebarCollapsed(false)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#B8860B] hover:bg-[#FAF4E8] transition-colors"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            <div className="ml-2 lg:ml-0">
               <p className="text-lg lg:text-xl font-bold text-[#1A1A1A] font-['Cormorant_Garamond'] leading-tight">New Rajasthan Jewellers</p>
               <p className="text-[10px] text-[#B8860B] tracking-[0.2em] uppercase font-medium">Manufacturing Management</p>
            </div>
          </div>
          
          <div className="hidden sm:flex items-center gap-4">
             <div className="text-right">
                <p className="text-xs font-semibold text-[#1A1A1A]">Admin Panel</p>
                <p className="text-[10px] text-[#6B6560]">Live Server</p>
             </div>
             <div className="w-8 h-8 rounded-full bg-[#B8860B]/10 border border-[#B8860B]/20 flex items-center justify-center text-[#B8860B] font-bold text-xs">
                A
             </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-[#FFFDF9]/50">
          <div className="p-4 md:p-6 lg:p-8 w-full max-w-full mx-auto">
            {history.length > 1 && (
              <button 
                onClick={handleBack}
                className="mb-6 flex items-center gap-2 text-[#B8860B] hover:text-[#9a7009] transition-colors font-medium text-sm group cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full border border-[#D4A017]/30 flex items-center justify-center group-hover:bg-[#B8860B]/5 transition-all">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5M12 19l-7-7 7-7"/>
                  </svg>
                </div>
                <span className="group-hover:translate-x-1 transition-transform">{backLabel}</span>
              </button>
            )}
            {renderModule()}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
