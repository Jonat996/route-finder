import type { Edge, IWeightCalculationStrategy } from '../models';

export class BaseWeightStrategy implements IWeightCalculationStrategy {
  calculate(edge: Edge): number {
    return edge.baseWeight;
  }
}
