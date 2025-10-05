'use client';

import Papa from 'papaparse';
import { Graph } from '../core/logic/graph';
import type { Node } from '../core/models';

interface CsvRow {
  [key: string]: string;
}

const nodeCoordinates: Record<string, { x: number; y: number }> = {
  // Carrera 3 & Calle 22 area
  'Estación universidades': { x: 900, y: 300 },
  'M': { x: 800, y: 110 },
  'N': { x: 800, y: 150 },
  'O': { x: 850, y: 200 },
  'W': { x: 850, y: 280 },
  'C1': { x: 800, y: 380 },
  'D1': { x: 850, y: 400 },
  'M1': { x: 880, y: 550 },
  'Estación Las aguas': { x: 900, y: 580 },
  'R1': { x: 800, y: 600 },
  'Dominó': { x: 830, y: 620 },
  'Rincón cubano': { x: 800, y: 650 },
  'Y1': { x: 780, y: 700 },
  'Pastelería Monserrat': { x: 850, y: 720 },
  'Z1': { x: 830, y: 740 },
  'O1QS': { x: 800, y: 780 },
  'G2': { x: 820, y: 800 },
  'A2': { x: 850, y: 820 },
  'Parque de los periodistas': { x: 880, y: 840 },
  'M2': { x: 800, y: 880 },

  // Carrera 4 & Calle 19 area
  'Papas. o miedo': { x: 700, y: 220 },
  'V': { x: 700, y: 300 },
  'Beer pong': { x: 700, y: 330 },
  'Café Freddie': { x: 700, y: 380 },
  'Galería 419': { x: 700, y: 430 },
  'Punto burguer': { x: 700, y: 480 },
  'Beer capital': { x: 700, y: 530 },
  'L1': { x: 700, y: 550 },
  'Libro café el Quijote': { x: 700, y: 630 },
  'Quebracanto': { x: 700, y: 700 },
  'Teatro ECCI': { x: 700, y: 750 },
  'Café Matuca': { x: 700, y: 800 },
  'Don Benitez': { x: 700, y: 850 },
  'L2': { x: 700, y: 920 },

  // Carrera 5
  'P': { x: 600, y: 200 },
  'Candy gomas': { x: 600, y: 230 },
  'Tienda rock': { x: 600, y: 330 },
  'Capital games': { x: 600, y: 380 },
  'B1': { x: 600, y: 420 },
  'Café Quindío': { x: 600, y: 480 },
  'K1': { x: 600, y: 550 },
  'Q1': { x: 600, y: 600 },
  'X1': { x: 600, y: 680 },
  'F2': { x: 600, y: 780 },
  'Museo de la esmeralda': { x: 600, y: 880 },
  
  // Carrera 7
  'E': { x: 500, y: 50 },
  'Entrada M2': { x: 500, y: 80 },
  'Museo del mar': { x: 500, y: 120 },
  'Universidad Jorge Tadeo Lozano': { x: 500, y: 150 },
  'Entrada M7A': { x: 500, y: 200 },
  'U': { x: 500, y: 280 },
  'El Mexican': { x: 500, y: 350 },
  'Iglesia nuestra señora de las nieves': { x: 500, y: 430 },
  'A1': { x: 500, y: 460 },
  "McDonald's": { x: 500, y: 520 },
  'P1': { x: 500, y: 580 },
  'Son rumbero': { x: 500, y: 630 },
  'El septimazo': { x: 500, y: 680 },
  'Museo Masónico Colombiano': { x: 500, y: 730 },
  'Ramen station': { x: 500, y: 780 },
  'E2': { x: 500, y: 850 },
  'K2': { x: 500, y: 950 },

  // Carrera 8
  'D': { x: 400, y: 50 },
  'Desprestigiosa': { x: 400, y: 80 },
  'K': { x: 400, y: 180 },
  'Teatro México': { x: 400, y: 220 },
  'T': { x: 400, y: 300 },
  'Plaza de la nieves': { x: 400, y: 400 },
  'Z': { x: 400, y: 430 },
  'G1': { x: 400, y: 480 },
  'I1': { x: 400, y: 520 },
  'J1': { x: 400, y: 550 },
  'O1': { x: 400, y: 600 },
  'V1': { x: 400, y: 650 },
  'W1': { x: 400, y: 690 },
  'KFC': { x: 400, y: 710 },
  'D2': { x: 400, y: 780 },
  'J2': { x: 400, y: 920 },

  // Carrera 9
  'C': { x: 300, y: 80 },
  'Auditorio mayor': { x: 300, y: 100 },
  'J': { x: 300, y: 200 },
  'Pastelería florida': { x: 300, y: 240 },
  'Café el cometa': { x: 300, y: 260 },
  'Club de ajedrez': { x: 300, y: 280 },
  'S': { x: 300, y: 320 },
  'Caribe y coco': { x: 300, y: 380 },
  'F1': { x: 300, y: 500 },
  'U1': { x: 300, y: 680 },
  'C2': { x_: 300, y: 750 },
  'Librería la 16': { x: 300, y: 880 },

  // Carrera 10
  'B': { x: 200, y: 80 },
  'Centro comercial multiseptima': { x: 200, y: 100 },
  'Teatro Eliece Gaitan': { x: 200, y: 120 },
  'H': { x: 200, y: 180 },
  'Tienda musical': { x: 200, y: 220 },
  'Q': { x: 200, y: 250 },
  'R': { x: 200, y: 280 },
  'X': { x: 200, y: 350 },
  'Y': { x: 200, y: 380 },
  'Casino': { x: 200, y: 450 },
  'gana gana': { x: 200, y: 480 },
  'E1': { x: 200, y: 500 },
  'Estación las nieves': { x: 200, y: 550 },
  'T1': { x: 200, y: 650 },
  'Broadway casino': { x: 200, y: 720 },
  'B2': { x: 200, y: 750 },
  'H2': { x: 200, y: 850 },
  'Librería Adonay': { x: 200, y: 880 },

  // Carrera 11
  'A': { x: 100, y: 80 },
  'Estación San Diego': { x: 100, y: 100 },
  'G': { x: 100, y: 180 },

  // For nodes not in image, put them off to the side.
  'UTADEO': { x: 1000, y: 150 },
  'PUNTO BURGER': { x: 1000, y: 200 },
  'LAS NIEVES': { x: 1000, y: 250 },
  'SAN DIEGO': { x: 1000, y: 300 },
  'MUSEO MASONICO': { x: 1000, y: 350 },
  'UNIVERSIDADES': { x: 1000, y: 400 },
  'LIBRO CAFE EL QUIJOTE': { x: 1000, y: 450 },
  'LAS AGUAS': { x: 1000, y: 500 },

  // Fallback for any other nodes
  'Default': {x: 0, y: 0},
};


const getHeaderValue = (row: CsvRow, possibleHeaders: string[]): string | undefined => {
    for (const header of possibleHeaders) {
        const lowerHeader = header.toLowerCase();
        for (const key in row) {
            if (Object.prototype.hasOwnProperty.call(row, key) && key.trim().toLowerCase() === lowerHeader) {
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

  const width = 1000;
  const height = 1000;
  
  // 1. Initial placement from predefined coordinates or random
  nodes.forEach(node => {
    const predefinedPos = nodeCoordinates[node.id.trim()] || nodeCoordinates[node.id.trim().replace(/\s+/g, ' ')] || nodeCoordinates['Default'];
    if (predefinedPos) {
      positions.set(node.id, { x: predefinedPos.x, y: predefinedPos.y });
    } else {
      console.warn(`No predefined coordinates for node: ${node.id}`);
      positions.set(node.id, { x: Math.random() * width, y: Math.random() * height });
    }
    velocities.set(node.id, { x: 0, y: 0 });
  });

  const iterations = 30; 
  const k_r = 1500; // Repulsion strength - increased slightly
  const k_a = 0.05;   // Attraction strength (spring) - increased slightly
  const damping = 0.7; // Damping factor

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
        
        // Let ideal distance be based on edge weight
        const idealDistance = edge.baseWeight * 10; 
        const distance = Math.sqrt(dx*dx + dy*dy) || 1;
        
        const displacement = distance - idealDistance;
        const force = k_a * displacement;
        
        const sourceVel = velocities.get(edge.source)!;
        const destVel = velocities.get(edge.destination)!;

        sourceVel.x += (dx / distance) * force;
        sourceVel.y += (dy / distance) * force;
        destVel.x -= (dx / distance) * force;
        destVel.y -= (dy / distance) * force;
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
      pos.x = Math.max(50, Math.min(width - 50, pos.x));
      pos.y = Math.max(50, Math.min(height - 50, pos.y));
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
      transformHeader: header => header.trim().toLowerCase(),
      complete: (results) => {
        try {
          const graph = new Graph();
          const nodesSet = new Set<string>();

          const rows = results.data.filter(row => {
            const calleValue = row['calle'];
            return calleValue && calleValue.trim() !== '';
          });

          // First pass: collect all unique node names
          for (const row of rows) {
             const calle = row['calle'];
            if (!calle) continue;

            const parts = calle.split('-').map(p => p.trim().replace(/\s+/g, ' '));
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
            const calle = row['calle'];
            if (!calle) continue;

            const parts = calle.split('-').map(p => p.trim().replace(/\s+/g, ' '));
            if (parts.length !== 2) continue;

            let [source, destination] = parts;
            
            const distanciaStr = getHeaderValue(row, ['distancia']);
            const velocidadStr = getHeaderValue(row, ['velocidad']);
            const penalizacionStr = getHeaderValue(row, ['penalización', 'penalizacion']);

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
