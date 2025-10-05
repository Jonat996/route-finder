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

const runLayoutAlgorithm = (graph: Graph): Map<string, { x: number; y: number }> => {
  const positions = new Map<string, { x: number; y: number }>();
  const nodes = Array.from(graph.nodes.keys());
  
  // 1. Initial random placement
  nodes.forEach(nodeId => {
    positions.set(nodeId, { x: Math.random() * 800, y: Math.random() * 600 });
  });

  // 2. Iteratively adjust positions (Force-directed layout, simplified for grid)
  const iterations = 100; 
  for (let i = 0; i < iterations; i++) {
    nodes.forEach(nodeId => {
      const pos = positions.get(nodeId)!;
      let avgX = 0;
      let avgY = 0;
      let xCount = 0;
      let yCount = 0;

      const neighbors = graph.adj.get(nodeId) || [];
      neighbors.forEach(neighborId => {
        const neighborPos = positions.get(neighborId)!;
        const dx = Math.abs(pos.x - neighborPos.x);
        const dy = Math.abs(pos.y - neighborPos.y);

        // Attract to average x for vertical neighbors, and average y for horizontal neighbors
        if (dy > dx) { // More vertical connection
          avgX += neighborPos.x;
          xCount++;
        } else { // More horizontal connection
          avgY += neighborPos.y;
          yCount++;
        }
      });

      if (xCount > 0) {
        pos.x = (pos.x + avgX / xCount) / 2; // Move towards average
      }
      if (yCount > 0) {
        pos.y = (pos.y + avgY / yCount) / 2; // Move towards average
      }
      
      positions.set(nodeId, pos);
    });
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
