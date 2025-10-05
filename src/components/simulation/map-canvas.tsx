'use client';

import { useRef, useEffect, type FC } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Graph } from '@/lib/simulation/core/logic/graph';
import type { Agent, Edge, SimulationState } from '@/lib/simulation/core/models';
import { MapIcon, MapPin } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';

interface MapCanvasProps {
  graph: Graph | null;
  agents: Agent[];
  paths: Edge[][];
  simulationState: SimulationState;
  destinationNodeId: string | null;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const destinationIconSvg = encodeURIComponent(renderToStaticMarkup(
    <MapPin className="text-red-500" fill="currentColor" stroke="white" strokeWidth={1} />
));

export const MapCanvas: FC<MapCanvasProps> = ({ graph, agents, paths, simulationState, destinationNodeId }) => {
  const staticCanvasRef = useRef<HTMLCanvasElement>(null);
  const dynamicCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const destinationIconRef = useRef<HTMLImageElement | null>(null);

  // Initialize destination icon only on the client side
  useEffect(() => {
    const icon = new Image(24, 24);
    icon.src = `data:image/svg+xml;charset=utf-8,${destinationIconSvg}`;
    destinationIconRef.current = icon;
  }, []);

  // Draw the static graph (nodes and edges)
  useEffect(() => {
    const canvas = staticCanvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !graph) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = container.getBoundingClientRect();
    canvas.width = width;
    canvas.height = height;

    ctx.clearRect(0, 0, width, height);
    
    // Scale factor to fit graph in canvas
    const allX = Array.from(graph.nodes.values()).map(n => n.x);
    const allY = Array.from(graph.nodes.values()).map(n => n.y);
    const minX = Math.min(...allX);
    const maxX = Math.max(...allX);
    const minY = Math.min(...allY);
    const maxY = Math.max(...allY);
    
    const graphWidth = maxX - minX;
    const graphHeight = maxY - minY;
    
    const scaleX = (width * 0.9) / (graphWidth > 0 ? graphWidth : width);
    const scaleY = (height * 0.9) / (graphHeight > 0 ? graphHeight : height);
    const scale = Math.min(scaleX, scaleY);

    const offsetX = (width - graphWidth * scale) / 2 - minX * scale;
    const offsetY = (height - graphHeight * scale) / 2 - minY * scale;
    
    const transformPos = (x: number, y: number) => ({
      x: x * scale + offsetX,
      y: y * scale + offsetY,
    });

    // Draw all edges
    ctx.strokeStyle = '#d1d5db'; // gray-300
    ctx.lineWidth = 1;
    graph.edges.forEach((edge) => {
      const sourceNode = graph.getNode(edge.source);
      const destNode = graph.getNode(edge.destination);
      if (sourceNode && destNode) {
        const start = transformPos(sourceNode.x, sourceNode.y);
        const end = transformPos(destNode.x, destNode.y);
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      }
    });

    // Highlight found paths
    ctx.lineWidth = 2.5;
    const pathColors = [
      '#FF6347', '#4682B4', '#32CD32', '#FFD700', '#6A5ACD',
      '#FF69B4', '#00CED1', '#FF4500', '#2E8B57', '#9932CC'
    ];
    paths.forEach((path, i) => {
      ctx.strokeStyle = pathColors[i % pathColors.length];
      path.forEach(edge => {
        const sourceNode = graph.getNode(edge.source);
        const destNode = graph.getNode(edge.destination);
        if (sourceNode && destNode) {
          const start = transformPos(sourceNode.x, sourceNode.y);
          const end = transformPos(destNode.x, destNode.y);
          ctx.beginPath();
          ctx.moveTo(start.x, start.y);
          ctx.lineTo(end.x, end.y);
          ctx.stroke();
        }
      });
    });


    // Draw nodes
    graph.nodes.forEach((node) => {
      const { x, y } = transformPos(node.x, node.y);
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.strokeStyle = '#4b5563'; // gray-600
      ctx.stroke();

      ctx.fillStyle = '#1f2937'; // gray-800
      ctx.font = '10px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(node.id, x, y - 8);
    });

    // Draw destination icon
    const drawDestinationIcon = () => {
        const destinationIcon = destinationIconRef.current;
        if (destinationNodeId && destinationIcon) {
            const destNode = graph.getNode(destinationNodeId);
            if (destNode) {
                const { x, y } = transformPos(destNode.x, destNode.y);
                ctx.drawImage(destinationIcon, x - 12, y - 24);
            }
        }
    };
    
    const destinationIcon = destinationIconRef.current;
    if (destinationIcon?.complete) {
        drawDestinationIcon();
    } else if (destinationIcon) {
        destinationIcon.onload = drawDestinationIcon;
    }


  }, [graph, paths, destinationNodeId]);

  // Animate agents on the dynamic canvas
  useEffect(() => {
    const canvas = dynamicCanvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !graph) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const { width, height } = container.getBoundingClientRect();
    canvas.width = width;
    canvas.height = height;
    
    const allX = Array.from(graph.nodes.values()).map(n => n.x);
    const allY = Array.from(graph.nodes.values()).map(n => n.y);
    const minX = Math.min(...allX);
    const maxX = Math.max(...allX);
    const minY = Math.min(...allY);
    const maxY = Math.max(...allY);
    
    const graphWidth = maxX - minX;
    const graphHeight = maxY - minY;
    
    const scaleX = (width * 0.9) / (graphWidth > 0 ? graphWidth : width);
    const scaleY = (height * 0.9) / (graphHeight > 0 ? graphHeight : height);
    const scale = Math.min(scaleX, scaleY);
    
    const offsetX = (width - graphWidth * scale) / 2 - minX * scale;
    const offsetY = (height - graphHeight * scale) / 2 - minY * scale;

    const transformPos = (x: number, y: number) => ({
      x: x * scale + offsetX,
      y: y * scale + offsetY,
    });


    let animationFrameId: number;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      agents.forEach((agent) => {
        if (agent.isFinished || agent.path.length === 0) return;

        const edge = agent.path[agent.currentEdgeIndex];
        if (!edge) return;
        
        const sourceNode = graph.getNode(edge.source);
        const destNode = graph.getNode(edge.destination);

        if (sourceNode && destNode) {
          const start = transformPos(sourceNode.x, sourceNode.y);
          const end = transformPos(destNode.x, destNode.y);
          const agentX = lerp(start.x, end.x, agent.progressOnCurrentEdge);
          const agentY = lerp(start.y, end.y, agent.progressOnCurrentEdge);

          ctx.beginPath();
          ctx.arc(agentX, agentY, 5, 0, 2 * Math.PI);
          ctx.fillStyle = agent.color;
          ctx.fill();
          ctx.strokeStyle = 'white';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    if (simulationState === 'running') {
      render();
    } else {
        ctx.clearRect(0, 0, width, height);
        if(simulationState === 'idle' || simulationState === 'paused' || simulationState === 'finished'){
            // draw initial or paused state
            agents.forEach((agent) => {
                if (agent.isFinished && agent.path.length > 0) {
                   const edge = agent.path[agent.path.length-1];
                   if(!edge) return;
                   const destNode = graph.getNode(edge.destination);
                   if(destNode) {
                        const end = transformPos(destNode.x, destNode.y);
                        ctx.beginPath();
                        ctx.arc(end.x, end.y, 5, 0, 2 * Math.PI);
                        ctx.fillStyle = agent.color;
                        ctx.fill();
                   }
                   return;
                }
                if (agent.path.length === 0) return;
                const edge = agent.path[agent.currentEdgeIndex];
                if (!edge) return;
                const sourceNode = graph.getNode(edge.source);
                const destNode = graph.getNode(edge.destination);
                if(sourceNode && destNode) {
                    const start = transformPos(sourceNode.x, sourceNode.y);
                    const end = transformPos(destNode.x, destNode.y);
                    const agentX = lerp(start.x, end.x, agent.progressOnCurrentEdge);
                    const agentY = lerp(start.y, end.y, agent.progressOnCurrentEdge);

                    ctx.beginPath();
                    ctx.arc(agentX, agentY, 5, 0, 2 * Math.PI);
                    ctx.fillStyle = agent.color;
                    ctx.fill();
                    ctx.strokeStyle = 'white';
                    ctx.lineWidth = 1.5;
                    ctx.stroke();
                }
            });
        }
    }


    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [agents, graph, simulationState]);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <MapIcon className="h-5 w-5" />
            Simulation View
        </CardTitle>
      </CardHeader>
      <CardContent ref={containerRef} className="relative h-[calc(100%-4rem)] p-0">
        <canvas ref={staticCanvasRef} className="absolute left-0 top-0 h-full w-full" />
        <canvas ref={dynamicCanvasRef} className="absolute left-0 top-0 h-full w-full" />
      </CardContent>
    </Card>
  );
};
