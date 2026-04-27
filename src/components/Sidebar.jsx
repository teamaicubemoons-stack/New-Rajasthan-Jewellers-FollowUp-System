import React from 'react';
import {
  LayoutDashboard, Users, PackagePlus, ClipboardList, Hammer,
  UserCog, Truck, PackageCheck, BookOpen, BarChart2, Settings,
  ChevronRight, Gem, Menu, X
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'parties', label: 'Party Management', icon: Users },
  { id: 'new-job', label: 'Under Received', icon: PackagePlus },
  { id: 'job-tracker', label: 'Job Tracker', icon: ClipboardList },
  { id: 'karigar', label: 'Karigar Management', icon: Hammer },
  { id: 'assignment', label: 'Karigar Assignment', icon: UserCog },
  { id: 'outsourcing', label: 'Outsourcing', icon: Truck },
  { id: 'delivery', label: 'Final Output & Delivery', icon: PackageCheck },
  { id: 'ledger', label: 'Ledger', icon: BookOpen },
  { id: 'reports', label: 'Reports', icon: BarChart2 },
];

export default function Sidebar({ active, onNavigate, collapsed, setCollapsed }) {
  return (
    <>
      {/* Mobile overlay */}
      {!collapsed && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={() => setCollapsed(true)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full z-40 flex flex-col bg-[#FDF8F0] border-r border-[#D4A017]/25 transition-all duration-300 
          ${collapsed ? '-translate-x-full lg:translate-x-0 lg:w-16' : 'translate-x-0 w-64'}`}
      >
        {/* Logo */}
        <div className={`flex items-center gap-3 px-4 py-5 border-b border-[#D4A017]/20 ${collapsed ? 'justify-center' : ''}`}>
          <div className="shrink-0 w-8 h-8 rounded-full bg-[#B8860B] flex items-center justify-center">
            <Gem size={16} color="white" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1A1A1A] font-['Cormorant_Garamond'] leading-tight truncate">New Rajasthan</p>
              <p className="text-xs text-[#B8860B] tracking-widest uppercase font-['DM_Sans']">Jewellers</p>
            </div>
          )}
        </div>

        {/* Desktop Toggle button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex absolute -right-3 top-6 w-6 h-6 bg-white border border-[#D4A017]/30 rounded-full items-center justify-center shadow-sm text-[#B8860B] hover:bg-[#FDF8F0] transition-colors cursor-pointer z-10"
        >
          {collapsed ? <ChevronRight size={12} /> : <X size={12} />}
        </button>
        
        {/* Mobile Close button */}
        <button
          onClick={() => setCollapsed(true)}
          className="lg:hidden absolute right-4 top-5 p-1 text-[#B8860B]"
        >
          <X size={20} />
        </button>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto py-4 px-2">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                title={collapsed ? item.label : ''}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-all group cursor-pointer ${
                  isActive
                    ? 'bg-[#B8860B] text-white shadow-sm'
                    : 'text-[#6B6560] hover:bg-[#FAF4E8] hover:text-[#1A1A1A]'
                } ${collapsed ? 'justify-center' : ''}`}
              >
                <Icon size={20} className="shrink-0" />
                {!collapsed && (
                  <span className="text-sm font-medium truncate">{item.label}</span>
                )}
                {!collapsed && isActive && (
                  <ChevronRight size={14} className="ml-auto shrink-0 opacity-70" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="border-t border-[#D4A017]/20 px-2 py-2">
          <button
            onClick={() => onNavigate('settings')}
            title={collapsed ? 'Settings' : ''}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all cursor-pointer ${
              active === 'settings'
                ? 'bg-[#B8860B] text-white'
                : 'text-[#6B6560] hover:bg-[#FAF4E8] hover:text-[#1A1A1A]'
            } ${collapsed ? 'justify-center' : ''}`}
          >
            <Settings size={20} className="shrink-0" />
            {!collapsed && <span className="text-sm font-medium">Settings</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
