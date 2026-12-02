import React from 'react';
import { LayoutDashboard, Network, BarChart3, FileCheck, PlusCircle } from 'lucide-react';

export type TabType = 'dashboard' | 'network' | 'analytics' | 'reports' | 'new';

interface SidebarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  hasActiveSimulation: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, hasActiveSimulation }) => {
  const navItems = [
    { id: 'dashboard' as TabType, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'new' as TabType, label: 'New Simulation', icon: PlusCircle, badge: 'New' },
    { id: 'network' as TabType, label: '3D Simulation Lab', icon: Network, highlight: true },
    { id: 'analytics' as TabType, label: 'Studio Analytics', icon: BarChart3 },
    { id: 'reports' as TabType, label: 'Results & Report', icon: FileCheck },
  ];

  return (
    <aside className="w-16 md:w-64 bg-[#090A0F]/80 backdrop-blur-xl border-r border-white/[0.08] flex flex-col shrink-0 py-5 select-none z-30">
      <div className="space-y-1.5 px-2 md:px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer relative group ${
                isActive
                  ? 'bg-white/[0.08] text-white shadow-lg border border-white/10'
                  : 'text-gray-400 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              {/* Active Tab Glow Bar */}
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#FF0033] shadow-[0_0_10px_#FF0033]" />
              )}

              <Icon
                className={`w-5 h-5 shrink-0 transition-colors ${
                  isActive ? 'text-[#FF0033]' : 'text-gray-400 group-hover:text-gray-200'
                }`}
              />
              <span className="hidden md:inline truncate tracking-wide">{item.label}</span>
              {item.badge && (
                <span className="hidden md:inline-block ml-auto text-[9px] px-1.5 py-0.5 rounded bg-[#FF0033]/20 text-[#FF0033] font-bold uppercase tracking-wider border border-[#FF0033]/30">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Lab Indicator */}
      <div className="mt-auto px-4 hidden md:block">
        <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06] text-left">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E676]" />
            <span className="text-[10px] font-mono uppercase text-gray-400 font-bold">Local Workspace</span>
          </div>
          <p className="text-[11px] text-gray-400 leading-tight">
            Single authoritative SQLite store with deterministic seed reproduction.
          </p>
        </div>
      </div>
    </aside>
  );
};
