import type { Node, Edge } from '../models';

export class Graph {
  public nodes: Map<string, Node> = new Map();
  public edges: Map<string, Edge> = new Map();
  public adj: Map<string, string[]> = new Map();

  addNode(node: Node) {
    if (!this.nodes.has(node.id)) {
      this.nodes.set(node.id, node);
      this.adj.set(node.id, []);
    }
  }

  addEdge(edge: Edge) {
    if (!this.nodes.has(edge.source)) {
      throw new Error(`Source node ${edge.source} not found`);
    }
    if (!this.nodes.has(edge.destination)) {
      throw new Error(`Destination node ${edge.destination} not found`);
    }

    this.edges.set(edge.id, edge);
    this.adj.get(edge.source)?.push(edge.destination);
  }

  getEdge(source: string, destination: string): Edge | undefined {
    return this.edges.get(`${source}-${destination}`);
  }

  getNode(id: string): Node | undefined {
    return this.nodes.get(id);
  }
  
  toSerializable() {
    return {
      nodes: Array.from(this.nodes.values()),
      edges: Array.from(this.edges.values()),
    };
  }
}
