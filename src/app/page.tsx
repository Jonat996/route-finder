'use client';

import type { FC } from 'react';
import { ControlPanel } from '@/components/simulation/control-panel';
import { MapCanvas } from '@/components/simulation/map-canvas';
import { ResultsPanel } from '@/components/simulation/results-panel';
import { useSimulation } from '@/hooks/use-simulation';
import { Toaster } from '@/components/ui/toaster';
import { Github } from 'lucide-react';
import { Button } from '@/components/ui/button';

const SimulationPage: FC = () => {
  const {
    state,
    loadCsv,
    setupSimulation,
    start,
    pause,
    reset,
  } = useSimulation();

  return (
    <div className="flex min-h-screen w-full flex-col bg-background font-body">
       <header className="flex h-16 items-center justify-between border-b bg-card px-4 md:px-6">
        <div className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6 text-primary"
          >
            <path d="M5 18a4.6 4.6 0 0 1-4-4.5V8a4.5 4.5 0 0 1 4.5-4.5h11A4.5 4.5 0 0 1 20 8v1.5" />
            <path d="M18 22a4.6 4.6 0 0 1-4.5-4.5V13a4.5 4.5 0 0 1 4.5-4.5h1A4.5 4.5 0 0 1 23 13v4.5a4.6 4.6 0 0 1-4.5 4.5Z" />
            <path d="M5 12.5a4.5 4.5 0 0 1 4.5-4.5h1A4.5 4.5 0 0 1 15 13v0" />
            <path d="m5 8-1.1 1.1" />
            <path d="M18 13l-1.1 1.1" />
            <path d="M14 8l-1.1 1.1" />
          </svg>
          <h1 className="text-xl font-semibold tracking-wider text-foreground">
            RouteSim
          </h1>
        </div>
         <Button variant="ghost" size="icon" asChild>
          <a href="https://github.com/firebase/genkit-patterns/tree/main/apps/route-sim-next" target="_blank" rel="noopener noreferrer" aria-label="View on GitHub">
            <Github className="h-5 w-5" />
          </a>
        </Button>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:flex-row md:gap-6 md:p-6">
        <div className="w-full md:w-1/3 lg:w-1/4 xl:w-1/5">
          <ControlPanel
            nodes={state.nodes}
            simulationState={state.simulationState}
            isLoading={state.isLoading}
            onFileLoad={loadCsv}
            onSimulationStart={setupSimulation}
            onStart={start}
            onPause={pause}
            onReset={reset}
          />
        </div>
        <div className="flex flex-1 flex-col gap-4 md:gap-6">
          <div className="flex-1">
            <MapCanvas
              graph={state.graph}
              agents={state.agents}
              paths={state.paths}
              simulationState={state.simulationState}
              destinationNodeId={state.destination}
            />
          </div>
          <div className="h-1/3 min-h-[200px]">
            <ResultsPanel agents={state.agents} />
          </div>
        </div>
      </main>
      <Toaster />
    </div>
  );
};

export default SimulationPage;
