import type { Agent, Edge, IWeightCalculationStrategy } from '../models';

export class SimulationEngine {
  constructor(
    public agents: Agent[],
    private weightStrategy: IWeightCalculationStrategy
  ) {}

  update(deltaTime: number): Agent[] {
    this.agents.forEach((agent) => {
      if (agent.isFinished) {
        return;
      }

      agent.totalTimeElapsed += deltaTime;
      const currentEdge = agent.path[agent.currentEdgeIndex];
      
      if (!currentEdge) {
        agent.isFinished = true;
        return;
      }

      const edgeWeight = this.weightStrategy.calculate(currentEdge);
      if (edgeWeight <= 0) {
        // Prevent division by zero and infinite speed
        agent.progressOnCurrentEdge = 1;
      } else {
        const progressThisFrame = deltaTime / edgeWeight;
        agent.progressOnCurrentEdge += progressThisFrame;
      }

      if (agent.progressOnCurrentEdge >= 1) {
        // Move to the next edge
        agent.currentEdgeIndex++;
        if (agent.currentEdgeIndex >= agent.path.length) {
          agent.isFinished = true;
          agent.progressOnCurrentEdge = 1;
        } else {
          // Carry over excess progress to the next edge
          const overflow = agent.progressOnCurrentEdge - 1;
          const nextEdge = agent.path[agent.currentEdgeIndex];
          const nextEdgeWeight = this.weightStrategy.calculate(nextEdge);
          agent.progressOnCurrentEdge = overflow * (edgeWeight / (nextEdgeWeight || 1));
        }
      }
    });

    // Return a new array reference to trigger React state updates
    return [...this.agents];
  }
}
