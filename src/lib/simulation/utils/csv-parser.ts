import Papa from 'papaparse';
import { Graph } from '../core/logic/graph';
import type { Node, Edge } from '../core/models';

interface CsvRow {
  source: string;
  destination: string;
  distance_m: string;
  speed_kmh: string;
  penalty_s: string;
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
        const edges: Omit<Edge, 'id' | 'baseWeight'>[] = [];

        results.data.forEach((row) => {
          if (row.source && row.destination) {
            nodeSet.add(row.source);
            nodeSet.add(row.destination);
            
            const distance = parseFloat(row.distance_m);
            const speed = parseFloat(row.speed_kmh);
            const penalty = parseFloat(row.penalty_s);
            
            if (isNaN(distance) || isNaN(speed) || isNaN(penalty)) {
                // skip invalid rows
                console.warn("Skipping invalid CSV row:", row);
                return;
            }

            edges.push({
              source: row.source,
              destination: row.destination,
              distance,
            });
          }
        });

        const nodes: Node[] = Array.from(nodeSet).map((id) => ({
          id,
          // Randomly position nodes for visualization
          x: Math.random() * 1000,
          y: Math.random() * 600,
        }));

        nodes.forEach((node) => graph.addNode(node));

        results.data.forEach((row) => {
           if (row.source && row.destination) {
                const distance = parseFloat(row.distance_m);
                const speed = parseFloat(row.speed_kmh);
                const penalty = parseFloat(row.penalty_s);
                
                if (isNaN(distance) || isNaN(speed) || isNaN(penalty)) {
                    return;
                }

                // peso_minutos = distancia_m / (velocidad_km_h * 1000/60) + penalizacion_seg / 60
                const travelTimeMin = distance / ((speed * 1000) / 60);
                const penaltyMin = penalty / 60;
                const baseWeight = travelTimeMin + penaltyMin;

                const edge: Edge = {
                    id: `${row.source}-${row.destination}`,
                    source: row.source,
                    destination: row.destination,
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
