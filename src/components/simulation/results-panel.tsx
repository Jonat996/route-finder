'use client';

import { type FC } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import type { Agent } from '@/lib/simulation/core/models';
import { BarChart2, ChevronDown, ChevronRight, Route } from 'lucide-react';

interface ResultsPanelProps {
  agents: Agent[];
}

const PathDisplay: FC<{ path: Agent['path'] }> = ({ path }) => {
  if (!path || path.length === 0) {
    return <span className="text-muted-foreground text-sm">No path available</span>;
  }

  const pathNodes = [path[0].source, ...path.map(edge => edge.destination)];
  
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Route className="h-4 w-4" />
        <span>Path ({path.length} edges)</span>
      </div>
      <div className="flex flex-wrap gap-1">
        {pathNodes.map((nodeId, index) => (
          <div key={index} className="flex items-center">
            <Badge variant="outline" className="text-xs">
              {nodeId}
            </Badge>
            {index < pathNodes.length - 1 && (
              <ChevronRight className="h-3 w-3 mx-1 text-muted-foreground" />
            )}
          </div>
        ))}
      </div>
      <div className="text-xs text-muted-foreground">
        Total distance: {path.reduce((sum, edge) => sum + edge.distance, 0).toFixed(2)} units
      </div>
    </div>
  );
};

export const ResultsPanel: FC<ResultsPanelProps> = ({ agents }) => {
  const finishedAgents = agents.filter((agent) => agent.isFinished);

  return (
    <Card className=" flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <BarChart2 className="h-5 w-5" />
            Results
        </CardTitle>
        <CardDescription>
          Simulation results and paths for each agent.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 p-0 relative">
        <ScrollArea className="absolute h-full w-full">
          <div className="p-4 space-y-4">
            {agents.length > 0 ? (
              agents.map((agent) => (
                <Collapsible key={agent.id} className="space-y-2">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <span 
                          style={{ backgroundColor: agent.color }} 
                          className="block h-3 w-3 rounded-full"
                        />
                        <span className="font-medium">Agent {agent.id}</span>
                      </div>
                      <Badge variant={agent.isFinished ? "default" : "secondary"}>
                        {agent.isFinished ? 'Finished' : 'In Transit'}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {agent.totalTimeElapsed.toFixed(2)} min
                      </span>
                    </div>
                    <CollapsibleTrigger className="flex items-center gap-1 hover:bg-muted p-1 rounded">
                      <span className="text-sm">Show Path</span>
                      <ChevronDown className="h-4 w-4" />
                    </CollapsibleTrigger>
                  </div>
                  <CollapsibleContent>
                    <div className="ml-6 p-3 bg-muted/50 rounded-lg">
                      <PathDisplay path={agent.path} />
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              ))
            ) : (
              <div className="flex items-center justify-center h-24 text-center text-muted-foreground">
                No simulation running.
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
