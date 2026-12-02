import { HealthStatus, SimulationDetail, SimulationSummary, VideoAnalysisResult } from '../types';

const API_BASE = '/api';

export async function fetchHealth(): Promise<HealthStatus> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error('Health check failed');
  return res.json();
}

export async function analyzeVideo(formData: FormData): Promise<VideoAnalysisResult> {
  const res = await fetch(`${API_BASE}/videos/analyze`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Video analysis failed' }));
    throw new Error(err.detail || 'Video analysis failed');
  }
  return res.json();
}

export async function fetchSimulations(): Promise<SimulationSummary[]> {
  const res = await fetch(`${API_BASE}/simulations`);
  if (!res.ok) throw new Error('Failed to fetch simulations');
  const data = await res.json();
  return data.simulations || [];
}

export async function fetchSimulationDetail(id: string): Promise<SimulationDetail> {
  const res = await fetch(`${API_BASE}/simulations/${id}`);
  if (!res.ok) throw new Error('Failed to fetch simulation details');
  return res.json();
}

export async function fetchSampleInfo(): Promise<{
  has_sample: boolean;
  filename: string;
  title: string;
  category: string;
  description: string;
  hashtags: string[];
  target_audience: string;
}> {
  const res = await fetch(`${API_BASE}/sample-info`);
  if (!res.ok) throw new Error('Failed to fetch sample info');
  return res.json();
}

export async function createSimulation(formData: FormData): Promise<{
  simulation_id: string;
  status: string;
  data: SimulationDetail;
}> {
  const res = await fetch(`${API_BASE}/simulations/create`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Simulation creation failed' }));
    throw new Error(err.detail || 'Simulation creation failed');
  }
  return res.json();
}

export async function deleteSimulation(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/simulations/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete simulation');
}

export async function clearAllSimulations(): Promise<void> {
  const res = await fetch(`${API_BASE}/simulations/clear-all`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Failed to clear simulations');
}
