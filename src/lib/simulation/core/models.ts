export interface Node {
  id: string;
  x: number;
  y: number;
}

export interface Edge {
  id: string;
  source: string;
  destination: string;
  distance: number;
  baseWeight: number;
}

export interface Agent {
  id: number;
  path: Edge[];
  currentEdgeIndex: number;
  color: string;
  progressOnCurrentEdge: number;
  totalTimeElapsed: number;
  isFinished: boolean;
}

export interface IWeightCalculationStrategy {
  calculate(edge: Edge): number;
}

export type SimulationState = 'idle' | 'running' | 'paused' | 'finished';
