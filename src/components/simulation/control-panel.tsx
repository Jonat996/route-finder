'use client';

import { useState, type ChangeEvent, type FC } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Node, SimulationState } from '@/lib/simulation/core/models';
import { FileUp, Loader2, Pause, Play, RotateCcw, Settings2 } from 'lucide-react';

interface ControlPanelProps {
  nodes: Node[];
  simulationState: SimulationState;
  isLoading: boolean;
  onFileLoad: (csvContent: string) => void;
  onSimulationStart: (params: {
    origin: string;
    destination: string;
    agentCount: number;
  }) => void;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export const ControlPanel: FC<ControlPanelProps> = ({
  nodes,
  simulationState,
  isLoading,
  onFileLoad,
  onSimulationStart,
  onStart,
  onPause,
  onReset,
}) => {
  const [origin, setOrigin] = useState<string>('');
  const [destination, setDestination] = useState<string>('');
  const [agentCount, setAgentCount] = useState<number>(5);
  const [fileName, setFileName] = useState<string>('');

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        onFileLoad(content);
      };
      reader.readAsText(file);
    }
  };

  const isSetupDisabled = nodes.length === 0 || isLoading;
  const canStartSim = simulationState === 'idle' && nodes.length > 0 && origin !== '' && destination !== '' && agentCount > 0;

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings2 className="h-6 w-6" />
          Control Panel
        </CardTitle>
        <CardDescription>
          Load data and configure your simulation.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-6">
        <div className="space-y-2">
          <Label htmlFor="csv-file">Load Road Network (CSV)</Label>
          <div className="relative">
            <Button asChild variant="outline" className="w-full justify-start text-muted-foreground">
              <Label htmlFor="csv-file" className="flex items-center gap-2 cursor-pointer">
                <FileUp className="h-4 w-4" />
                <span>{fileName || 'Select a file...'}</span>
              </Label>
            </Button>
            <Input
              id="csv-file"
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Origin</Label>
          <Select value={origin} onValueChange={setOrigin} disabled={isSetupDisabled}>
            <SelectTrigger>
              <SelectValue placeholder="Select an origin node" />
            </SelectTrigger>
            <SelectContent>
              {nodes.map((node) => (
                <SelectItem key={node.id} value={node.id}>
                  {node.id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Destination</Label>
          <Select value={destination} onValueChange={setDestination} disabled={isSetupDisabled}>
            <SelectTrigger>
              <SelectValue placeholder="Select a destination node" />
            </SelectTrigger>
            <SelectContent>
              {nodes.map((node) => (
                <SelectItem key={node.id} value={node.id}>
                  {node.id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="agent-count">Number of Agents</Label>
          <Input
            id="agent-count"
            type="number"
            value={agentCount}
            onChange={(e) => setAgentCount(Math.max(1, parseInt(e.target.value, 10)))}
            min="1"
            disabled={isSetupDisabled}
          />
        </div>

        <Button
          onClick={() => onSimulationStart({ origin, destination, agentCount })}
          disabled={!canStartSim || isLoading}
          className="w-full"
        >
          {isLoading && simulationState === 'idle' ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          Find Paths
        </Button>
      </CardContent>
      <CardFooter className="flex justify-center gap-2">
        {simulationState !== 'running' ? (
          <Button
            onClick={onStart}
            disabled={simulationState === 'finished' || simulationState === 'running' || nodes.length === 0 || isLoading || origin === '' || destination === ''}
            className="flex-1"
          >
            <Play className="mr-2 h-4 w-4" />
            Start
          </Button>
        ) : (
          <Button onClick={onPause} disabled={isLoading} className="flex-1">
            <Pause className="mr-2 h-4 w-4" />
            Pause
          </Button>
        )}
        <Button
          onClick={onReset}
          disabled={simulationState === 'idle' || nodes.length === 0 || isLoading}
          variant="outline"
          className="flex-1"
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset
        </Button>
      </CardFooter>
    </Card>
  );
};
