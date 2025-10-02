
import type { Node, Edge } from '../core/models';

// Simple Priority Queue implementation
class PriorityQueue {
  private elements: { item: any, priority: number }[] = [];

  enqueue(item: any, priority: number) {
    this.elements.push({ item, priority });
    this.elements.sort((a, b) => a.priority - b.priority);
  }

  dequeue() {
    return this.elements.shift()?.item;
  }

  isEmpty() {
    return this.elements.length === 0;
  }
}

interface GraphData {
    nodes: Node[];
    edges: Edge[];
}

// Dijkstra's Algorithm
function dijkstra(graph: GraphData, startNodeId: string, endNodeId: string, ignoredEdges: Map<string, Set<string>> = new Map(), ignoredNodes: Set<string> = new Set()) {
  const distances: { [key: string]: number } = {};
  const previous: { [key: string]: string | null } = {};
  const pq = new PriorityQueue();

  graph.nodes.forEach(node => {
    distances[node.id] = Infinity;
    previous[node.id] = null;
  });

  if (distances[startNodeId] === undefined) {
      throw new Error(`Source node ${startNodeId} not found in graph for Dijkstra`);
  }
  
  distances[startNodeId] = 0;
  pq.enqueue(startNodeId, 0);

  while (!pq.isEmpty()) {
    const currentNodeId = pq.dequeue();

    if (currentNodeId === endNodeId) {
      const path: string[] = [];
      let current = endNodeId;
      while (current) {
        path.unshift(current);
        current = previous[current]!;
      }
      return { path, distance: distances[endNodeId] };
    }

    if(ignoredNodes.has(currentNodeId) && currentNodeId !== startNodeId && currentNodeId !== endNodeId) continue;
    
    const neighbors = graph.edges.filter(e => e.source === currentNodeId);
    
    for (const edge of neighbors) {
       const neighborId = edge.destination;
       
       if (ignoredNodes.has(neighborId) && neighborId !== endNodeId) continue;
       if (ignoredEdges.has(currentNodeId) && ignoredEdges.get(currentNodeId)!.has(neighborId)) continue;


       const newDist = distances[currentNodeId] + edge.baseWeight;

       if (newDist < distances[neighborId]) {
         distances[neighborId] = newDist;
         previous[neighborId] = currentNodeId;
         pq.enqueue(neighborId, newDist);
       }
    }
  }

  return { path: [], distance: Infinity };
}


function getPathAsEdges(path: string[], graph: GraphData): Edge[] {
  const edges: Edge[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const source = path[i];
    const destination = path[i + 1];
    const edge = graph.edges.find(e => e.source === source && e.destination === destination);
    if (!edge) throw new Error(`Edge not found between ${source} and ${destination}`);
    edges.push(edge);
  }
  return edges;
}


// Yen's K-Shortest Paths Algorithm
function yenKShortestPaths(graph: GraphData, startNodeId: string, endNodeId: string, K: number) {
  const A: { path: string[], distance: number }[] = [];
  const { path: shortestPath, distance: shortestDistance } = dijkstra(graph, startNodeId, endNodeId);
  
  if (shortestDistance === Infinity) {
    return [];
  }
  A.push({ path: shortestPath, distance: shortestDistance });
  
  const B: { path: string[], distance: number }[] = [];
  const pqB = new PriorityQueue();

  for (let k = 1; k < K; k++) {
    const previousPath = A[k - 1].path;
    
    for (let i = 0; i < previousPath.length - 1; i++) {
      const spurNode = previousPath[i];
      const rootPath = previousPath.slice(0, i + 1);

      const ignoredEdges = new Map<string, Set<string>>();
      const ignoredNodes = new Set<string>();

      A.forEach(p => {
        const pPath = p.path;
        if (pPath.length > i && rootPath.every((val, index) => val === pPath[index])) {
            const nextNode = pPath[i+1];
            if (!ignoredEdges.has(spurNode)) {
                ignoredEdges.set(spurNode, new Set());
            }
            ignoredEdges.get(spurNode)!.add(nextNode);
        }
      });

      for(let j = 0; j < i; j++){
          ignoredNodes.add(previousPath[j]);
      }
      
      const { path: spurPath, distance: spurDistance } = dijkstra(graph, spurNode, endNodeId, ignoredEdges, ignoredNodes);

      if (spurDistance !== Infinity) {
        const totalPath = rootPath.slice(0, -1).concat(spurPath);
        
        let rootDistance = 0;
        for (let j = 0; j < rootPath.length -1; j++) {
            const edge = graph.edges.find(e => e.source === rootPath[j] && e.destination === rootPath[j+1]);
            if(edge) rootDistance += edge.baseWeight;
        }

        const totalDistance = rootDistance + spurDistance;

        const pathObject = { path: totalPath, distance: totalDistance };
        
        if (!B.some(p => p.path.join('-') === totalPath.join('-'))) {
             pqB.enqueue(pathObject, totalDistance);
             B.push(pathObject);
        }
      }
    }
    
    if (pqB.isEmpty()) {
      break;
    }

    let nextPath;
    let isInA = true;
    while(isInA && !pqB.isEmpty()){
        nextPath = pqB.dequeue();
        isInA = A.some(p => p.path.join('-') === nextPath.path.join('-'));
    }

    if (nextPath && !isInA) {
      A.push(nextPath);
      // find and remove from B
      const indexInB = B.findIndex(p => p.path.join('-') === nextPath!.path.join('-'));
      if(indexInB > -1) B.splice(indexInB, 1);
    }
  }

  return A.map(p => getPathAsEdges(p.path, graph));
}



self.onmessage = (e: MessageEvent<{ graphData: GraphData, startNode: string, endNode: string, k: number }>) => {
  const { graphData, startNode, endNode, k } = e.data;
  try {
    const paths = yenKShortestPaths(graphData, startNode, endNode, k);
    self.postMessage({ success: true, paths });
  } catch (error: any) {
    self.postMessage({ success: false, error: error.message });
  }
};
