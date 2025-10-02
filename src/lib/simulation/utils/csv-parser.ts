import Papa from 'papaparse';
import { Graph } from '../core/logic/graph';
import type { Node, Edge } from '../core/models';

interface CsvRow {
  [key: string]: string;
}

export const parseCsvToGraph = (
  csvContent: string
): Promise<{ graph: Graph; nodes: Node[] }> => {
  return new Promise((resolve, reject) => {
    Papa.parse<CsvRow>(csvContent, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length) {
          return reject(
            new Error(`CSV parsing error: ${results.errors[0].message}`)
          );
        }

        const graph = new Graph();
        const nodeSet = new Set<string>();

        const getHeader = (row: CsvRow, possibleHeaders: string[]): string | undefined => {
          for(const header of possibleHeaders) {
            const normalizedHeader = header.trim();
            for(const key in row) {
                if(key.trim() === normalizedHeader) {
                    return row[key];
                }
            }
          }
          return undefined;
        }

        results.data.forEach((row) => {
          const calle = getHeader(row, ['calle', 'source']);
          if (calle) {
            // Handles cases like 'A - B', 'A-B', etc.
            const parts = calle.split('-').map(p => p.trim()).filter(p => p.length > 0);
            if (parts.length === 2) {
              const [source, destination] = parts;
              nodeSet.add(source);
              nodeSet.add(destination);
            } else {
                 console.warn('Skipping malformed street definition:', calle);
            }
          }
        });

        const nodes: Node[] = Array.from(nodeSet).map((id) => ({
          id,
          // Randomly position nodes for visualization
          x: Math.random() * 1000,
          y: Math.random() * 600,
        }));

        nodes.forEach((node) => graph.addNode(node));

        results.data.forEach((row, index) => {
          const calle = getHeader(row, ['calle', 'source']);
          const distanceStr = getHeader(row, ['distancia', 'distance_m']);
          const speedStr = getHeader(row, ['velocidad', 'speed_kmh']);
          const penaltyStr = getHeader(row, ['penalización', 'penalty_s']);

           if (calle && distanceStr && speedStr && penaltyStr) {
                const parts = calle.split('-').map(p => p.trim()).filter(p => p.length > 0);
                if (parts.length !== 2) {
                    return; // Already warned about this
                }
                const [source, destination] = parts;

                const distance = parseFloat(distanceStr);
                const speed = parseFloat(speedStr);
                const penalty = parseFloat(penaltyStr);
                
                if (isNaN(distance) || isNaN(speed) || isNaN(penalty)) {
                    console.warn(`Skipping invalid numeric data in row ${index + 2}:`, row);
                    return;
                }

                // peso_minutos = distancia_m / (velocidad_km_h * 1000/60) + penalizacion_seg / 60
                const travelTimeMin = distance / ((speed * 1000) / 60);
                const penaltyMin = penalty / 60;
                const baseWeight = travelTimeMin + penaltyMin;

                const edge: Edge = {
                    id: `${source}-${destination}`,
                    source: source,
                    destination: destination,
                    distance,
                    baseWeight,
                };
                graph.addEdge(edge);
           }
        });

        resolve({ graph, nodes });
      },
      error: (error: Error) => {
        reject(error);
      },
    });
  });
};
