'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import type {
  Node,
  Edge,
  Agent,
  SimulationState,
} from '@/lib/simulation/core/models';
import { Graph } from '@/lib/simulation/core/logic/graph';
import { SimulationEngine } from '@/lib/simulation/core/logic/simulation-engine';
import { BaseWeightStrategy } from '@/lib/simulation/core/logic/weight-strategy';
import { parseCsvToGraph } from '@/lib/simulation/utils/csv-parser';
import { useToast } from '@/hooks/use-toast';

interface SimulationHookState {
  graph: Graph | null;
  nodes: Node[];
  agents: Agent[];
  paths: Edge[][];
  simulationState: SimulationState;
  isLoading: boolean;
  origin: string | null;
  destination: string | null;
}

const initialState: SimulationHookState = {
  graph: null,
  nodes: [],
  agents: [],
  paths: [],
  simulationState: 'idle',
  isLoading: false,
  origin: null,
  destination: null,
};

const agentColors = [
  '#FF6347', '#4682B4', '#32CD32', '#FFD700', '#6A5ACD',
  '#FF69B4', '#00CED1', '#FF4500', '#2E8B57', '#9932CC'
];

export const useSimulation = () => {
  const [state, setState] = useState<SimulationHookState>(initialState);
  const { toast } = useToast();
  const workerRef = useRef<Worker>();
  const simulationEngineRef = useRef<SimulationEngine | null>(null);
  const animationFrameId = useRef<number>();
  const lastUpdateTime = useRef<number>(0);

  useEffect(() => {
    workerRef.current = new Worker(new URL('@/lib/simulation/workers/pathfinder.worker.ts', import.meta.url));

    workerRef.current.onmessage = (e) => {
      const { success, paths, error } = e.data;
      if (success) {
        if (paths && paths.length > 0) {
          const agents = (simulationEngineRef.current?.agents || []).map((agent, index) => ({
            ...agent,
            path: paths[index % paths.length],
          }));

          simulationEngineRef.current = new SimulationEngine(agents, new BaseWeightStrategy());

          setState((s) => ({
            ...s,
            paths: paths,
            agents: agents,
            isLoading: false,
          }));
        } else {
          toast({
            title: 'Pathfinding Failed',
            description: 'No paths could be found between the selected origin and destination.',
            variant: 'destructive',
          });
          setState((s) => ({ ...s, isLoading: false, simulationState: 'idle' }));
        }
      } else {
        console.error('Worker error:', error);
        toast({
          title: 'An Error Occurred',
          description: error || 'Pathfinding worker failed.',
          variant: 'destructive',
        });
        setState((s) => ({ ...s, isLoading: false, simulationState: 'idle' }));
      }
    };
    
    return () => {
      workerRef.current?.terminate();
      if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [toast]);

  const loadCsv = useCallback(async (csvContent: string) => {
    setState((s) => ({ ...s, isLoading: true }));
    try {
      const { graph, nodes } = await parseCsvToGraph(csvContent);
      setState((s) => ({
        ...initialState,
        graph,
        nodes,
        isLoading: false,
      }));
      toast({
        title: 'Graph Loaded',
        description: `Loaded ${graph.nodes.size} nodes and ${graph.edges.size} edges.`,
      });
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during CSV parsing.";
      toast({
        title: 'CSV Parsing Failed',
        description: errorMessage,
        variant: 'destructive',
      });
      setState((s) => ({ ...s, isLoading: false }));
    }
  }, [toast]);

  const setupSimulation = useCallback(
    ({ origin, destination, agentCount }: {
      origin: string;
      destination: string;
      agentCount: number;
    }) => {
      if (!state.graph) return;
      setState((s) => ({ ...s, isLoading: true, simulationState: 'idle', origin, destination }));

      const agents: Agent[] = Array.from({ length: agentCount }, (_, i) => ({
        id: i,
        path: [],
        currentEdgeIndex: 0,
        color: agentColors[i % agentColors.length],
        progressOnCurrentEdge: 0,
        totalTimeElapsed: 0,
        isFinished: false,
      }));
      
      simulationEngineRef.current = new SimulationEngine(agents, new BaseWeightStrategy());

      workerRef.current?.postMessage({
        graphData: state.graph.toSerializable(),
        startNode: origin,
        endNode: destination,
        k: agentCount,
      });
    },
    [state.graph]
  );
  
  const simulationLoop = useCallback((timestamp: number) => {
    if (lastUpdateTime.current === 0) {
        lastUpdateTime.current = timestamp;
    }
    const deltaTime = (timestamp - lastUpdateTime.current) / 1000; // in seconds
    lastUpdateTime.current = timestamp;

    if (simulationEngineRef.current) {
        const updatedAgents = simulationEngineRef.current.update(deltaTime); // 1 real second = 1 simulation minute
        setState(s => ({ ...s, agents: updatedAgents }));

        const allFinished = updatedAgents.every(a => a.isFinished);
        if (allFinished) {
            setState(s => ({ ...s, simulationState: 'finished' }));
            lastUpdateTime.current = 0;
            return;
        }
    }
    animationFrameId.current = requestAnimationFrame(simulationLoop);
  }, []);

  const start = useCallback(() => {
    if (state.simulationState === 'running' || !simulationEngineRef.current) return;
    setState((s) => ({ ...s, simulationState: 'running' }));
    lastUpdateTime.current = 0; // Reset timer on start/resume
    animationFrameId.current = requestAnimationFrame(simulationLoop);
  }, [state.simulationState, simulationLoop]);

  const pause = useCallback(() => {
    if (state.simulationState !== 'running') return;
    setState((s) => ({ ...s, simulationState: 'paused' }));
    if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
  }, [state.simulationState]);
  
  const reset = useCallback(() => {
    if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    
    const agents = state.agents.map(agent => ({
        ...agent,
        currentEdgeIndex: 0,
        progressOnCurrentEdge: 0,
        totalTimeElapsed: 0,
        isFinished: false,
    }));
    
    simulationEngineRef.current = new SimulationEngine(agents, new BaseWeightStrategy());
    setState(s => ({...s, agents, simulationState: 'idle'}));
  }, [state.agents]);

  return { state, loadCsv, setupSimulation, start, pause, reset };
};
