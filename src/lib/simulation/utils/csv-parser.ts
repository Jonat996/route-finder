'use client';

import Papa from 'papaparse';
import { Graph } from '../core/logic/graph';
import type { Node } from '../core/models';

interface CsvRow {
  [key: string]: string;
}

// Predefined node coordinates based on the map image
const nodeCoordinates: Record<string, { x: number; y: number }> = {
  // Carrera 7 (eje principal izquierdo)
  'SAN DIEGO': { x: 150, y: 100 },
  A: { x: 150, y: 150 },
  G: { x: 150, y: 250 },
  Q: { x: 150, y: 350 },
  E1: { x: 150, y: 450 },
  N1: { x: 150, y: 500 },
  T1: { x: 150, y: 550 },

  // Carrera 8
  B: { x: 220, y: 150 },
  H: { x: 220, y: 250 },
  R: { x: 220, y: 350 },
  F1: { x: 220, y: 450 },
  B2: { x: 220, y: 620 },
  H2: { x: 220, y: 670 },

  // Carrera 9
  C: { x: 300, y: 150 },
  J: { x: 300, y: 250 },
  S: { x: 300, y: 350 },
  I1: { x: 300, y: 450 },
  O1: { x: 300, y: 500 },
  U1: { x: 300, y: 550 },
  C2: { x: 300, y: 620 },
  I2: { x: 300, y: 670 },

  // Carrera 10
  D: { x: 400, y: 150 },
  K: { x: 400, y: 250 },
  T: { x: 400, y: 350 },
  U: { x: 400, y: 310 },
  A1: { x: 400, y: 390 },
  J1: { x: 400, y: 450 },
  P1: { x: 400, y: 500 },
  V1: { x: 400, y: 550 },
  D2: { x: 400, y: 620 },
  J2: { x: 400, y: 670 },
  'McDonald\'s': { x: 400, y: 430 },
  'LAS NIEVES': { x: 430, y: 480 },

  // Eje carrera 4 / 5
  V: { x: 480, y: 310 },
  B1: { x: 480, y: 390 },
  K1: { x: 480, y: 450 },
  Q1: { x: 480, y: 500 },
  W1: { x: 480, y: 550 },
  E2: { x: 480, y: 620 },
  K2: { x: 480, y: 670 },
  'LIBRO CAFE EL QUIJOTE': { x: 500, y: 480 },

  // Eje carrera 3
  E: { x: 550, y: 150 },
  L: { x: 550, y: 250 },
  'Entrada M7A': { x: 550, y: 220 },
  UTADEO: { x: 550, y: 280 },
  W: { x: 550, y: 310 },
  P: { x: 550, y: 290 },
  C1: { x: 550, y: 390 },
  L1: { x: 550, y: 450 },
  'PUNTO BURGER': { x: 550, y: 430 },
  R1: { x: 550, y: 500 },
  X1: { x: 550, y: 550 },
  F2: { x: 550, y: 620 },
  L2: { x: 550, y: 670 },
  'MUSEO MASONICO': { x: 530, y: 580 },

  // Eje derecho (Carreras 1 y 2)
  'Entrada M2': { x: 620, y: 130 },
  F: { x: 620, y: 150 },
  N: { x: 620, y: 190 },
  M: { x: 620, y: 230 },
  'M21 UJTL': { x: 620, y: 240 },
  O: { x: 620, y: 270 },
  D1: { x: 620, y: 390 },
  M1: { x: 620, y: 450 },
  S1: { x: 620, y: 500 },
  Y1: { x: 620, y: 550 },
  G2: { x: 620, y: 620 },
  M2: { x: 620, y: 670 },
  UNIVERSIDADES: { x: 680, y: 300 },
  'LAS AGUAS': { x: 680, y: 480 },
  Z1: { x: 680, y: 550 },
  A2: { x: 680, y: 620 },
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
