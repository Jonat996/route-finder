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
import type { Agent } from '@/lib/simulation/core/models';
import { BarChart2 } from 'lucide-react';

interface ResultsPanelProps {
  agents: Agent[];
}

export const ResultsPanel: FC<ResultsPanelProps> = ({ agents }) => {
  const finishedAgents = agents.filter((agent) => agent.isFinished);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <BarChart2 className="h-5 w-5" />
            Results
        </CardTitle>
        <CardDescription>
          Simulation results for each agent.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 p-0 relative">
        <ScrollArea className="absolute h-full w-full">
          <Table>
            <TableHeader className='sticky top-0 bg-card'>
              <TableRow>
                <TableHead className="w-[80px]">Agent ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total Time (min)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agents.length > 0 ? (
                agents.map((agent) => (
                  <TableRow key={agent.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <span style={{ backgroundColor: agent.color }} className="block h-3 w-3 rounded-full"></span>
                        {agent.id}
                      </div>
                    </TableCell>
                    <TableCell>
                      {agent.isFinished ? 'Finished' : 'In Transit'}
                    </TableCell>
                    <TableCell className="text-right">
                      {agent.totalTimeElapsed.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center">
                    No simulation running.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
