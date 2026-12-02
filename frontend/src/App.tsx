import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar, TabType } from './components/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { Network3D } from './components/Network3D';
import { AgentInspector } from './components/AgentInspector';
import { StudioAnalytics } from './components/StudioAnalytics';
import { ResultsReport } from './components/ResultsReport';
import { VideoUploader } from './components/VideoUploader';
import { fetchHealth, fetchSimulations, fetchSimulationDetail, deleteSimulation, clearAllSimulations } from './services/api';
import { HealthStatus, SimulationSummary, SimulationDetail, Agent } from './types';
import { Film, Zap, Users, ArrowRight } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [simulations, setSimulations] = useState<SimulationSummary[]>([]);
  const [currentSimulation, setCurrentSimulation] = useState<SimulationDetail | null>(null);
  const [currentRoundIndex, setCurrentRoundIndex] = useState<number>(0);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function init() {
      try {
        const [h, sims] = await Promise.all([
          fetchHealth().catch(() => null),
          fetchSimulations().catch(() => []),
        ]);
        if (h) setHealth(h);
        setSimulations(sims);

        if (sims.length > 0) {
          const detail = await fetchSimulationDetail(sims[0].id);
          setCurrentSimulation(detail);
          setCurrentRoundIndex(Math.max(0, detail.rounds.length - 1));
        }
      } catch (err) {
        console.error('Initialization error:', err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const handleSelectSimulation = async (id: string) => {
    setLoading(true);
    try {
      const detail = await fetchSimulationDetail(id);
      setCurrentSimulation(detail);
      setCurrentRoundIndex(Math.max(0, detail.rounds.length - 1));
      setActiveTab('network');
    } catch (err) {
      console.error('Failed to load simulation detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulationCreated = (detail: SimulationDetail) => {
    setCurrentSimulation(detail);
    setCurrentRoundIndex(Math.max(0, detail.rounds.length - 1));
    fetchSimulations().then((sims) => setSimulations(sims));
    setActiveTab('network');
  };

  const handleDeleteSimulation = async (id: string) => {
    try {
      await deleteSimulation(id);
      const remaining = simulations.filter((s) => s.id !== id);
      setSimulations(remaining);
      if (currentSimulation?.simulation.id === id) {
        if (remaining.length > 0) {
          const detail = await fetchSimulationDetail(remaining[0].id);
          setCurrentSimulation(detail);
        } else {
          setCurrentSimulation(null);
        }
      }
    } catch (err) {
      console.error('Failed to delete simulation:', err);
    }
  };

  const handleClearAll = async () => {
    try {
      await clearAllSimulations();
      setSimulations([]);
      setCurrentSimulation(null);
    } catch (err) {
      console.error('Failed to clear simulations:', err);
    }
  };

  const curRound =
    currentSimulation && currentSimulation.rounds.length > 0
      ? currentSimulation.rounds[currentRoundIndex] || currentSimulation.rounds[0]
      : null;

  return (
    <div className="min-h-screen bg-mesh-glow text-white flex flex-col font-sans selection:bg-[#FF0033]/30 selection:text-white">
      <Navbar
        health={health}
        onOpenNewSimulation={() => setActiveTab('new')}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          hasActiveSimulation={!!currentSimulation}
        />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {/* TAB: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <DashboardPage
              simulations={simulations}
              onSelectSimulation={handleSelectSimulation}
              onNewSimulation={() => setActiveTab('new')}
              onDeleteSimulation={handleDeleteSimulation}
              onClearAll={handleClearAll}
            />
          )}

          {/* TAB: NEW SIMULATION */}
          {activeTab === 'new' && (
            <VideoUploader
              onSimulationCreated={handleSimulationCreated}
            />
          )}

          {/* TAB: SIMULATION LAB (3D VIRTUAL NETWORK) */}
          {activeTab === 'network' && (
            <div className="space-y-6 max-w-7xl mx-auto">
              {currentSimulation ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs uppercase font-bold text-[#FF0033] tracking-wider">
                          Simulation Lab • 3D Virtual Audience Environment
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-[#212121] text-gray-300">
                          {currentSimulation.video.category}
                        </span>
                      </div>
                      <h1 className="text-xl md:text-2xl font-black text-white">
                        {currentSimulation.video.title}
                      </h1>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setActiveTab('reports')}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#212121] hover:bg-[#282828] border border-[#303030] text-xs font-semibold text-white transition-all cursor-pointer shadow-md"
                      >
                        <span>View Trial Report</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#00E676]" />
                      </button>
                    </div>
                  </div>

                  {/* 3D Network Environment with Central Reel Node & Synced Video Monitor */}
                  <Network3D
                    agents={currentSimulation.agents}
                    connections={currentSimulation.connections}
                    rounds={currentSimulation.rounds}
                    currentRoundIndex={currentRoundIndex}
                    onRoundChange={setCurrentRoundIndex}
                    onSelectAgent={(a) => setSelectedAgent(a)}
                    selectedAgentCode={selectedAgent?.agent_code}
                    reelTitle={currentSimulation.video.title}
                    videoDuration={currentSimulation.video.duration}
                    videoUrl={currentSimulation.video.filepath}
                    thumbnailUrl={currentSimulation.analysis.thumbnail_path}
                    onNavigateToReport={() => setActiveTab('reports')}
                    viralScore={currentSimulation.simulation.viral_score}
                    performanceGrade={currentSimulation.simulation.performance_grade}
                  />

                  {/* Quick Diagnostics Sub-Bar */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-[#181818] p-4 rounded-xl border border-[#272727] flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#212121] flex items-center justify-center shrink-0 border border-[#303030]">
                        <Film className="w-5 h-5 text-[#3EA6FF]" />
                      </div>
                      <div>
                        <div className="text-xs text-[#AAAAAA]">Reel Format & Specs</div>
                        <div className="text-sm font-bold text-white">
                          {currentSimulation.video.resolution} • {Math.round(currentSimulation.video.duration)}s • {currentSimulation.video.fps} fps
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#181818] p-4 rounded-xl border border-[#272727] flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#212121] flex items-center justify-center shrink-0 border border-[#303030]">
                        <Zap className="w-5 h-5 text-[#00E676]" />
                      </div>
                      <div>
                        <div className="text-xs text-[#AAAAAA]">0-2s Hook Dynamism</div>
                        <div className="text-sm font-bold text-white">
                          {currentSimulation.analysis.hook_strength}/100 Measured Score
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#181818] p-4 rounded-xl border border-[#272727] flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#212121] flex items-center justify-center shrink-0 border border-[#303030]">
                        <Users className="w-5 h-5 text-purple-400" />
                      </div>
                      <div>
                        <div className="text-xs text-[#AAAAAA]">Virtual Agent Population</div>
                        <div className="text-sm font-bold text-white">
                          {currentSimulation.agents.length} Synthetic Personas • {currentSimulation.connections.length} Synapses
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-20 text-center bg-[#181818] rounded-2xl border border-[#272727]">
                  <Film className="w-10 h-10 mx-auto mb-3 text-gray-500" />
                  <p className="text-[#AAAAAA] mb-4">No active simulation loaded in the lab.</p>
                  <button
                    onClick={() => setActiveTab('new')}
                    className="px-5 py-2.5 rounded-xl bg-[#FF0033] hover:bg-[#E6002E] text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Start New Trial Simulation
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB: STUDIO ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="max-w-7xl mx-auto space-y-6">
              {currentSimulation && curRound ? (
                <>
                  <div>
                    <h1 className="text-2xl font-black text-white">Studio Performance & Retention Analytics</h1>
                    <p className="text-xs text-[#AAAAAA]">
                      Reel: {currentSimulation.video.title}
                    </p>
                  </div>
                  <StudioAnalytics
                    simulationDetail={currentSimulation}
                    currentRound={curRound}
                  />
                </>
              ) : (
                <div className="py-20 text-center bg-[#181818] rounded-2xl border border-[#272727]">
                  <p className="text-[#AAAAAA] mb-4">Select or run a simulation to view analytics.</p>
                  <button
                    onClick={() => setActiveTab('new')}
                    className="px-4 py-2 rounded-lg bg-[#FF0033] text-white font-bold text-xs cursor-pointer"
                  >
                    Start New Simulation
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB: RESULTS & RECOMMENDATIONS */}
          {activeTab === 'reports' && (
            <div className="max-w-5xl mx-auto space-y-6">
              {currentSimulation ? (
                <ResultsReport simulationDetail={currentSimulation} />
              ) : (
                <div className="py-20 text-center bg-[#181818] rounded-2xl border border-[#272727]">
                  <p className="text-[#AAAAAA] mb-4">No report available.</p>
                  <button
                    onClick={() => setActiveTab('new')}
                    className="px-4 py-2 rounded-lg bg-[#FF0033] text-white font-bold text-xs cursor-pointer"
                  >
                    Start New Simulation
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Slide-out Virtual Agent Inspector Panel */}
      {selectedAgent && currentSimulation && (
        <AgentInspector
          agent={selectedAgent}
          connections={currentSimulation.connections}
          allAgents={currentSimulation.agents}
          currentRound={curRound}
          onClose={() => setSelectedAgent(null)}
          onSelectAgent={(ag) => setSelectedAgent(ag)}
        />
      )}
    </div>
  );
}

export default App;
