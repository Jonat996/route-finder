'use client';

import Papa from 'papaparse';
import { Graph } from '../core/logic/graph';
import type { Node, Edge } from '../core/models';

interface CsvRow {
  [key: string]: string;
}

const getHeader = (row: CsvRow, possibleHeaders: string[]): string | undefined => {
    for (const header of possibleHeaders) {
      if (Object.prototype.hasOwnProperty.call(row, header)) {
        return row[header];
      }
    }
    // Try case-insensitive and trim
    for (const key in row) {
        const trimmedKey = key.trim();
        for (const header of possibleHeaders) {
            if (trimmedKey.toLowerCase() === header.toLowerCase()) {
                return row[key];
            }
        }
    }
    return undefined;
};

// Force-Directed Layout Algorithm
const runLayoutAlgorithm = (graph: Graph): Map<string, { x: number; y: number }> => {
  const positions = new Map<string, { x: number; y: number }>();
  const velocities = new Map<string, { x: number; y: number }>();
  const nodes = Array.from(graph.nodes.values());

  const width = 800;
  const height = 600;
  
  // 1. Initial random placement & velocities
  nodes.forEach(node => {
    positions.set(node.id, { x: Math.random() * width, y: Math.random() * height });
    velocities.set(node.id, { x: 0, y: 0 });
  });

  const iterations = 150;
  const k_r = 50000; // Repulsion strength
  const k_a = 0.05;   // Attraction strength (spring)
  const damping = 0.85; // Damping factor to prevent oscillation

  for (let i = 0; i < iterations; i++) {
    // Calculate repulsive forces
    for (const node1 of nodes) {
      for (const node2 of nodes) {
        if (node1.id === node2.id) continue;

        const pos1 = positions.get(node1.id)!;
        const pos2 = positions.get(node2.id)!;
        
        const dx = pos1.x - pos2.x;
        const dy = pos1.y - pos2.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;

        const force = k_r / (distance * distance);
        
        const vel1 = velocities.get(node1.id)!;
        vel1.x += (dx / distance) * force;
        vel1.y += (dy / distance) * force;
      }
    }

    // Calculate attractive forces (springs)
    for (const edge of graph.edges.values()) {
        const sourcePos = positions.get(edge.source)!;
        const destPos = positions.get(edge.destination)!;

        const dx = destPos.x - sourcePos.x;
        const dy = destPos.y - sourcePos.y;

        const force = k_a;
        
        const sourceVel = velocities.get(edge.source)!;
        const destVel = velocities.get(edge.destination)!;

        sourceVel.x += dx * force;
        sourceVel.y += dy * force;
        destVel.x -= dx * force;
        destVel.y -= dy * force;
    }
    
    // Update positions based on velocity
    for (const node of nodes) {
      const pos = positions.get(node.id)!;
      const vel = velocities.get(node.id)!;

      vel.x *= damping;
      vel.y *= damping;

      pos.x += vel.x;
      pos.y += vel.y;
      
      // Boundary check
      pos.x = Math.max(0, Math.min(width, pos.x));
      pos.y = Math.max(0, Math.min(height, pos.y));
    }
  }
  
  return positions;
};


export const parseCsvToGraph = async (
  csvContent: string
): Promise<{ graph: Graph; nodes: Node[] }> => {
  return new Promise((resolve, reject) => {
    Papa.parse<CsvRow>(csvContent, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const graph = new Graph();
          const nodesSet = new Set<string>();

          const rows = results.data.filter(row => {
            const calleValue = getHeader(row, ['calle', 'Calle']);
            return calleValue && !calleValue.toLowerCase().includes('horizontales');
          });

          // First pass: collect all unique node names and pre-build graph structure
          for (const row of rows) {
             const calle = getHeader(row, ['calle', 'Calle'])?.trim();
            if (!calle) continue;

            const parts = calle.split('-').map(p => p.trim());
            if (parts.length === 2) {
              const [source, destination] = parts;
              if (source) {
                nodesSet.add(source);
                graph.addNode({id: source, x: 0, y: 0});
              }
              if (destination) {
                nodesSet.add(destination);
                graph.addNode({id: destination, x: 0, y: 0});
              }
            }
          }

          // Second pass: create edges
          for (const row of rows) {
            const calle = getHeader(row, ['calle', 'Calle'])?.trim();
            if (!calle) continue;

            const parts = calle.split('-').map(p => p.trim());
            if (parts.length !== 2) continue;

            const [source, destination] = parts;
            
            const distanciaStr = getHeader(row, ['distancia', 'Distancia']);
            const velocidadStr = getHeader(row, ['velocidad', 'Velocidad']);
            const penalizacionStr = getHeader(row, ['penalización', 'Penalizacion']);

            const distance = parseFloat(distanciaStr?.replace(',', '.') || '0');
            const speed = parseFloat(velocidadStr?.replace(',', '.') || '4.5'); // Default speed if not specified
            const penalty = parseFloat(penalizacionStr?.replace(',', '.') || '0');
            
            if (source && destination && graph.nodes.has(source) && graph.nodes.has(destination)) {
              const travelTime = (distance / 1000 / speed) * 60; 
              const penaltyTime = penalty / 60;
              const baseWeight = travelTime + penaltyTime;

              const edgeForward: Edge = {
                id: `${source}-${destination}`,
                source,
                destination,
                distance,
                baseWeight,
              };
              graph.addEdge(edgeForward);
              
              const edgeBackward: Edge = {
                id: `${destination}-${source}`,
                source: destination,
                destination: source,
                distance,
                baseWeight,
              };
              graph.addEdge(edgeBackward);
            }
          }
          
          if (graph.nodes.size === 0) {
            throw new Error('No nodes found in CSV. Check column headers and data format.');
          }

          // Run layout algorithm
          const positions = runLayoutAlgorithm(graph);
          
          // Update nodes with calculated positions
          positions.forEach((pos, nodeId) => {
            const node = graph.getNode(nodeId);
            if (node) {
              node.x = pos.x;
              node.y = pos.y;
            }
          });

          const finalNodes: Node[] = Array.from(graph.nodes.values());
          finalNodes.sort((a, b) => a.id.localeCompare(b.id));


          resolve({ graph, nodes: finalNodes });
        } catch (error) {
          console.error('Error processing CSV data:', error);
          if (error instanceof Error) {
            reject(new Error('Failed to process CSV data: ' + error.message));
          } else {
            reject(new Error('An unknown error occurred during CSV processing.'));
          }
        }
      },
      error: (error) => {
        console.error('PapaParse error:', error);
        reject(new Error('Failed to parse CSV file: ' + error.message));
      },
    });
  });
};
