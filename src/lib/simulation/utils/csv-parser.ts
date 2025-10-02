'use client';

import Papa from 'papaparse';
import { Graph } from '../core/logic/graph';
import type { Node } from '../core/models';

interface CsvRow {
  [key: string]: string;
}

// Predefined node coordinates based on the map image
const nodeCoordinates: Record<string, { x: number; y: number }> = {
  // Top-most horizontal street (approximated)
  'SAN DIEGO': { x: 50, y: 100 },
  A: { x: 100, y: 100 },
  B: { x: 180, y: 100 },
  C: { x: 280, y: 100 },
  D: { x: 400, y: 100 },
  E: { x: 520, y: 100 },
  'Entrada M2': { x: 550, y: 80 },
  F: { x: 620, y: 100 },
  N: { x: 620, y: 140 },
  M: { x: 620, y: 180 },
  O: { x: 620, y: 220 },
  'M21 UJTL': { x: 650, y: 180 },
  UNIVERSIDADES: { x: 650, y: 260 },

  // Second horizontal street
  G: { x: 100, y: 200 },
  H: { x: 180, y: 200 },
  J: { x: 280, y: 200 },
  K: { x: 400, y: 200 },
  L: { x: 520, y: 200 },
  UTADEO: { x: 550, y: 220 },
  P: { x: 580, y: 220 },
  'Entrada M7A': { x: 550, y: 180 },
  U: { x: 400, y: 280 },
  V: { x: 480, y: 280 },
  W: { x: 580, y: 280 },

  // Third horizontal street
  Q: { x: 100, y: 300 },
  R: { x: 180, y: 300 },
  S: { x: 280, y: 300 },
  T: { x: 340, y: 300 },
  A1: { x: 400, y: 340 },
  B1: { x: 480, y: 340 },
  C1: { x: 580, y: 340 },
  D1: { x: 650, y: 340 },

  // Fourth horizontal street (Calle 19)
  E1: { x: 100, y: 400 },
  F1: { x: 180, y: 400 },
  I1: { x: 280, y: 400 },
  J1: { x: 340, y: 400 },
  'McDonald\'s': { x: 380, y: 380 },
  K1: { x: 480, y: 400 },
  L1: { x: 580, y: 400 },
  M1: { x: 650, y: 400 },
  'PUNTO BURGER': { x: 530, y: 400 },

  // Fifth horizontal street
  N1: { x: 100, y: 450 },
  O1: { x: 280, y: 450 },
  P1: { x: 340, y: 450 },
  Q1: { x: 480, y: 450 },
  R1: { x: 580, y: 450 },
  S1: { x: 650, y: 450 },

  // Sixth horizontal street
  T1: { x: 100, y: 500 },
  U1: { x: 280, y: 500 },
  V1: { x: 340, y: 500 },
  W1: { x: 480, y: 500 },
  X1: { x: 580, y: 500 },
  Y1: { x: 650, y: 500 },
  Z1: { x: 680, y: 500 },

  // Seventh horizontal street (Calle 17)
  B2: { x: 180, y: 580 },
  C2: { x: 280, y: 580 },
  D2: { x: 340, y: 580 },
  E2: { x: 480, y: 580 },
  F2: { x: 580, y: 580 },
  G2: { x: 650, y: 580 },
  A2: { x: 680, y: 580 },

  // Bottom-most street
  H2: { x: 180, y: 650 },
  I2: { x: 280, y: 650 },
  J2: { x: 340, y: 650 },
  K2: { x: 480, y: 650 },
  L2: { x: 580, y: 650 },
  M2: { x: 650, y: 650 },

  // Special points
  'LAS NIEVES': { x: 400, y: 470 },
  'LAS AGUAS': { x: 680, y: 420 },
  'MUSEO MASONICO': { x: 530, y: 530 },
  'LIBRO CAFE EL QUIJOTE': { x: 530, y: 430 },
};

const getHeader = (row: CsvRow, possibleHeaders: string[]): string => {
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
  return '';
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
            const calleValue = (row.calle || '').trim();
            return calleValue && !calleValue.toLowerCase().includes('horizontales');
          });

          // First pass: collect all unique node names
          for (const row of rows) {
            const calle = (row.calle || '').trim();
            if (!calle) continue;

            const parts = calle.split('-').map(p => p.trim());
            if (parts.length === 2) {
              const [source, destination] = parts;
              if (source) nodesSet.add(source);
              if (destination) nodesSet.add(destination);
            }
          }

          // Add nodes to the graph with coordinates
          const nodes: Node[] = [];
          nodesSet.forEach(nodeId => {
            const coords = nodeCoordinates[nodeId] || { x: Math.random() * 800, y: Math.random() * 600 };
            const node: Node = {
              id: nodeId,
              ...coords,
            };
            graph.addNode(node);
            nodes.push(node);
          });
          
          nodes.sort((a, b) => a.id.localeCompare(b.id));

          // Second pass: create edges
          for (const row of rows) {
            const calle = (row.calle || '').trim();
            if (!calle) continue;

            const parts = calle.split('-').map(p => p.trim());
            if (parts.length !== 2) continue;

            const [source, destination] = parts;
            
            const distance = parseFloat(row.distancia?.replace(',', '.') || '0');
            const speed = parseFloat(row.velocidad?.replace(',', '.') || '4.5'); // Default speed if not specified
            const penalty = parseFloat(row.penalización?.replace(',', '.') || '0');
            
            if (source && destination && graph.nodes.has(source) && graph.nodes.has(destination)) {
              // Time in minutes = (distance / 1000) / speed * 60 + penalty / 60
              const travelTime = (distance / 1000 / speed) * 60; 
              const penaltyTime = penalty / 60;
              const baseWeight = travelTime + penaltyTime;

              graph.addEdge({
                id: `${source}-${destination}`,
                source,
                destination,
                distance,
                baseWeight,
              });
              
              // Add edge in reverse direction for bidirectionality
              graph.addEdge({
                id: `${destination}-${source}`,
                source: destination,
                destination: source,
                distance,
                baseWeight,
              });
            }
          }

          if (graph.nodes.size === 0) {
            throw new Error('No nodes found in CSV. Check column headers and data format.');
          }

          resolve({ graph, nodes });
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
