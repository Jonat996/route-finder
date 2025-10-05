'use client';

import Papa from 'papaparse';
import { Graph } from '../core/logic/graph';
import type { Node } from '../core/models';

interface CsvRow {
  [key: string]: string;
}

const nodeCoordinates: Record<string, { x: number; y: number }> = {
  'MUSEO MASONICO': { x: 450, y: 50 },
  'SAN DIEGO': { x: 500, y: 70 },
  'A2': { x: 550, y: 90 },
  'E1': { x: 400, y: 150 },
  'G2': { x: 460, y: 130 },
  'X1': { x: 470, y: 180 },
  'Z1': { x: 380, y: 120 },
  'Y1': { x: 410, y: 130 },
  'Q': { x: 420, y: 200 },
  'R1': { x: 450, y: 230 },
  'Q1': { x: 480, y: 260 },
  'M2': { x: 580, y: 200 },
  'A': { x: 620, y: 220 },
  'LIBRO CAFE EL QUIJOTE': { x: 500, y: 300 },
  'W1': { x: 490, y: 290 },
  'N1': { x: 600, y: 320 },
  'F2': { x: 520, y: 340 },
  'P1': { x: 590, y: 380 },
  'T1': { x: 620, y: 420 },
  'Ñ1': { x: 650, y: 450 },
  'O1': { x: 680, y: 480 },
  'LAS AGUAS': { x: 550, y: 460 },
  'B': { x: 530, y: 400 },
  'E2': { x: 540, y: 430 },
  'H': { x: 520, y: 440 },
  'J1': { x: 500, y: 480 },
  'I1': { x: 570, y: 500 },
  'L2': { x: 580, y: 440 },
  'B2': { x: 590, y: 520 },
  'U1': { x: 630, y: 510 },
  'K2': { x: 600, y: 550 },
  'LAS NIEVES': { x: 620, y: 580 },
  'C2': { x: 550, y: 570 },
  'A1': { x: 520, y: 590 },
  'H2': { x: 530, y: 620 },
  'I2': { x: 540, y: 650 },
  'G1': { x: 500, y: 670 },
  'J2': { x: 510, y: 640 },
  'M': { x: 480, y: 630 },
  'T': { x: 460, y: 610 },
  'U': { x: 440, y: 590 },
  'V': { x: 420, y: 570 },
  'B1': { x: 490, y: 580 },
  'C1': { x: 480, y: 560 },
  'J': { x: 470, y: 530 },
  'K': { x: 450, y: 550 },
  'S': { x: 460, y: 510 },
  'D2': { x: 500, y: 540 },
  'PUNTO BURGER': { x: 250, y: 300 },
  'S1': { x: 350, y: 280 },
  'UNIVERSIDADES': { x: 150, y: 200 },
  'X': { x: 300, y: 220 },
  'UTADEO': { x: 180, y: 350 },
  'M1': { x: 280, y: 360 },
  'Y': { x: 290, y: 390 },
  'R': { x: 380, y: 380 },
  'K1': { x: 400, y: 420 },
  'F1': { x: 460, y: 390 },
  'L1': { x: 350, y: 410 },
  'C': { x: 400, y: 450 },
  'D': { x: 320, y: 440 },
  'D1': { x: 300, y: 480 },
  'W': { x: 250, y: 490 },
  'L': { x: 280, y: 520 },
  'P': { x: 300, y: 540 },
  'Z': { x: 320, y: 560 },
  'E': { x: 150, y: 420 },
  'F': { x: 100, y: 380 },
  'O': { x: 180, y: 450 },
  'N': { x: 120, y: 520 },
};

const getHeader = (row: CsvRow, possibleHeaders: string[]): string | undefined => {
  for (const header of possibleHeaders) {
    if (Object.prototype.hasOwnProperty.call(row, header)) {
      return row[header];
    }
  }
  const rowKeys = Object.keys(row);
  for (const header of possibleHeaders) {
    const lowerHeader = header.toLowerCase();
    for (const key of rowKeys) {
      if (key.trim().toLowerCase() === lowerHeader) {
        return row[key];
      }
    }
  }
  return undefined;
};

// Force-Directed Layout Algorithm (Hybrid Approach)
const runLayoutAlgorithm = (graph: Graph): Map<string, { x: number; y: number }> => {
  const positions = new Map<string, { x: number; y: number }>();
  const velocities = new Map<string, { x: number; y: number }>();
  const nodes = Array.from(graph.nodes.values());

  const width = 800;
  const height = 800;
  
  // 1. Initial placement from predefined coordinates or random
  nodes.forEach(node => {
    const predefinedPos = nodeCoordinates[node.id];
    if (predefinedPos) {
      positions.set(node.id, { x: predefinedPos.x, y: predefinedPos.y });
    } else {
      positions.set(node.id, { x: Math.random() * width, y: Math.random() * height });
    }
    velocities.set(node.id, { x: 0, y: 0 });
  });

  const iterations = 50; // Fewer iterations needed as we have a good starting point
  const k_r = 10000; // Repulsion strength
  const k_a = 0.03;   // Attraction strength (spring)
  const damping = 0.75; // Damping factor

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
            return calleValue && calleValue.trim() !== '';
          });

          // First pass: collect all unique node names
          for (const row of rows) {
             const calle = getHeader(row, ['calle', 'Calle']);
            if (!calle) continue;

            const parts = calle.split('-').map(p => p.trim());
            if (parts.length === 2) {
              const [source, destination] = parts;
              if (source) nodesSet.add(source);
              if (destination) nodesSet.add(destination);
            }
          }
          
          // Pre-build graph with all nodes
          nodesSet.forEach(nodeId => {
            graph.addNode({id: nodeId, x: 0, y: 0});
          });


          // Second pass: create edges
          for (const row of rows) {
            const calle = getHeader(row, ['calle', 'Calle']);
            if (!calle) continue;

            const parts = calle.split('-').map(p => p.trim());
            if (parts.length !== 2) continue;

            const [source, destination] = parts;
            
            const distanciaStr = getHeader(row, ['distancia', 'Distancia']);
            const velocidadStr = getHeader(row, ['velocidad', 'Velocidad']);
            const penalizacionStr = getHeader(row, ['penalización', 'Penalizacion', 'penalizacion']);

            const distance = parseFloat(distanciaStr?.replace(',', '.') || '0');
            const speed = parseFloat(velocidadStr?.replace(',', '.') || '4.5'); // Default speed if not specified
            const penalty = parseFloat(penalizacionStr?.replace(',', '.') || '0');
            
            if (source && destination && graph.nodes.has(source) && graph.nodes.has(destination)) {
              const travelTime = (distance / 1000 / speed) * 60; 
              const penaltyTime = penalty / 60;
              const baseWeight = travelTime + penaltyTime;
              
              const commonProps = {
                distance,
                baseWeight,
              }

              graph.addEdge({
                id: `${source}-${destination}`,
                source,
                destination,
                ...commonProps
              });
              
              graph.addEdge({
                id: `${destination}-${source}`,
                source: destination,
                destination: source,
                ...commonProps
              });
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
          finalNodes.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));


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
