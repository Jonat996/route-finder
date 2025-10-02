// A simple Min-Priority Queue implementation for Dijkstra's algorithm
class PriorityQueue {
    constructor() {
        this.values = [];
    }
    enqueue(val, priority) {
        this.values.push({ val, priority });
        this.sort();
    }
    dequeue() {
        return this.values.shift();
    }
    sort() {
        this.values.sort((a, b) => a.priority - b.priority);
    }
    isEmpty() {
        return this.values.length === 0;
    }
}

// Graph class to represent the network
class Graph {
    constructor() {
        this.nodes = new Set();
        this.edges = new Map(); // Key: "source-destination"
        this.adj = new Map();
    }

    addNode(nodeId) {
        this.nodes.add(nodeId);
        this.adj.set(nodeId, []);
    }

    addEdge(edge) {
        const edgeId = `${edge.source}-${edge.destination}`;
        if (!this.nodes.has(edge.source)) this.addNode(edge.source);
        if (!this.nodes.has(edge.destination)) this.addNode(edge.destination);

        this.edges.set(edgeId, edge);
        this.adj.get(edge.source).push(edge.destination);
    }
    
    getEdge(source, destination) {
        return this.edges.get(`${source}-${destination}`);
    }

    static fromData(data) {
        const graph = new Graph();
        data.nodes.forEach(node => graph.addNode(node.id));
        data.edges.forEach(edge => graph.addEdge(edge));
        return graph;
    }
}

// Pathfinder containing Dijkstra and Yen's K-Shortest Paths algorithm
class Pathfinder {
    constructor(graph, weightStrategy) {
        this.graph = graph;
        this.weightStrategy = weightStrategy;
    }

    dijkstra(startNode, endNode) {
        const distances = {};
        const previous = {};
        const pq = new PriorityQueue();
        let path = [];
        let smallest;

        for (let vertex of this.graph.nodes) {
            if (vertex === startNode) {
                distances[vertex] = 0;
                pq.enqueue(vertex, 0);
            } else {
                distances[vertex] = Infinity;
                pq.enqueue(vertex, Infinity);
            }
            previous[vertex] = null;
        }

        while (!pq.isEmpty()) {
            smallest = pq.dequeue().val;

            if (smallest === endNode) {
                while (previous[smallest]) {
                    const edge = this.graph.getEdge(previous[smallest], smallest);
                    if (edge) {
                       path.push(edge);
                    }
                    smallest = previous[smallest];
                }
                break;
            }

            if (smallest || distances[smallest] !== Infinity) {
                for (let neighbor of this.graph.adj.get(smallest) || []) {
                    const edge = this.graph.getEdge(smallest, neighbor);
                    if (!edge) continue;

                    const edgeWeight = this.weightStrategy(edge);
                    let candidate = distances[smallest] + edgeWeight;

                    if (candidate < distances[neighbor]) {
                        distances[neighbor] = candidate;
                        previous[neighbor] = smallest;
                        pq.enqueue(neighbor, candidate);
                    }
                }
            }
        }
        return path.reverse();
    }

    findKShortestPaths(startNode, endNode, K) {
        const A = []; // Stores the k-shortest paths found so far
        const B = new PriorityQueue(); // Stores potential k-shortest paths

        // Find the first shortest path
        const firstPath = this.dijkstra(startNode, endNode);
        if (firstPath.length > 0) {
            A.push(firstPath);
        } else {
            return A; // No paths found
        }
        
        for (let k = 1; k < K; k++) {
            const previousPath = A[k - 1];

            for (let i = 0; i < previousPath.length; i++) {
                const spurNode = previousPath[i].source;
                const rootPath = previousPath.slice(0, i);

                const removedEdges = new Set();
                
                // Remove edges that are part of the previous shortest paths
                // which share the same root path
                for (const pathInA of A) {
                    if (pathInA.length > i) {
                        const pathSlice = pathInA.slice(0, i);
                        let isSameRoot = true;
                        for(let j=0; j<i; j++) {
                            if(pathSlice[j].id !== rootPath[j].id) {
                                isSameRoot = false;
                                break;
                            }
                        }
                        if (isSameRoot) {
                            const edgeToRemove = pathInA[i];
                            const edgeId = `${edgeToRemove.source}-${edgeToRemove.destination}`;
                            if(this.graph.edges.has(edgeId)){
                                removedEdges.add(edgeToRemove);
                                this.graph.edges.delete(edgeId);
                                const adj = this.graph.adj.get(edgeToRemove.source);
                                if(adj) {
                                    const index = adj.indexOf(edgeToRemove.destination);
                                    if(index > -1) adj.splice(index, 1);
                                }
                            }
                        }
                    }
                }
                
                // Remove root path nodes from graph to force new path
                 for (const rootPathEdge of rootPath) {
                    const edgeId = `${rootPathEdge.source}-${rootPathEdge.destination}`;
                     if(this.graph.edges.has(edgeId)){
                        removedEdges.add(rootPathEdge);
                        this.graph.edges.delete(edgeId);
                        const adj = this.graph.adj.get(rootPathEdge.source);
                        if(adj) {
                            const index = adj.indexOf(rootPathEdge.destination);
                            if(index > -1) adj.splice(index, 1);
                        }
                    }
                }
                
                // Calculate spur path from the spur node
                const spurPath = this.dijkstra(spurNode, endNode);
                
                // Restore removed edges
                 for (const removedEdge of removedEdges) {
                    this.graph.addEdge(removedEdge);
                }

                if (spurPath.length > 0) {
                    const totalPath = rootPath.concat(spurPath);
                    const totalPathWeight = totalPath.reduce((acc, edge) => acc + this.weightStrategy(edge), 0);
                    // Check for duplicates before adding to candidates
                    const isDuplicate = B.values.some(p => p.val.every((edge, idx) => totalPath[idx] && edge.id === totalPath[idx].id));
                    const isDuplicateInA = A.some(p => p.length === totalPath.length && p.every((edge, idx) => edge.id === totalPath[idx].id));

                    if (!isDuplicate && !isDuplicateInA) {
                         B.enqueue(totalPath, totalPathWeight);
                    }
                }
            }

            if (B.isEmpty()) {
                break; // No more paths to find
            }
            
            const nextShortest = B.dequeue().val;
            A.push(nextShortest);
        }

        return A;
    }
}

self.onmessage = (e) => {
    const { graphData, startNode, endNode, k } = e.data;
    
    // The weight strategy is simple and can be defined directly in the worker
    const baseWeightStrategy = (edge) => edge.baseWeight;

    const graph = Graph.fromData(graphData);
    const pathfinder = new Pathfinder(graph, baseWeightStrategy);

    try {
        const paths = pathfinder.findKShortestPaths(startNode, endNode, k);
        self.postMessage({ success: true, paths });
    } catch (error) {
        self.postMessage({ success: false, error: error.message });
    }
};
