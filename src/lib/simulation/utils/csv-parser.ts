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
            if(row[header] !== undefined) return row[header];
          }
          return undefined;
        }

        results.data.forEach((row) => {
          const source = getHeader(row, ['source', 'calle']);
          const destination = getHeader(row, ['destination', 'calle']);
          const distanceStr = getHeader(row, ['distance_m', 'distancia']);
          const speedStr = getHeader(row, ['speed_kmh', 'velocidad']);
          const penaltyStr = getHeader(row, ['penalty_s', 'penalización']);

          if (source && destination) {
            nodeSet.add(source);
            nodeSet.add(destination);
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
          const source = getHeader(row, ['source', 'calle']);
          const destination = getHeader(row, ['destination', 'calle']);
          const distanceStr = getHeader(row, ['distance_m', 'distancia']);
          const speedStr = getHeader(row, ['speed_kmh', 'velocidad']);
          const penaltyStr = getHeader(row, ['penalty_s', 'penalización']);

           if (source && destination && distanceStr && speedStr && penaltyStr) {
                const distance = parseFloat(distanceStr);
                const speed = parseFloat(speedStr);
                const penalty = parseFloat(penaltyStr);
                
                if (isNaN(distance) || isNaN(speed) || isNaN(penalty)) {
                    console.warn("Skipping invalid CSV row:", row);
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
