# **App Name**: RouteSim

## Core Features:

- Graph Creation from CSV: Parse a CSV file containing road data (street, distance, speed, penalty, weight) to create a graph representation of the road network.
- K-Shortest Paths Calculation: Calculate the k-shortest paths between a specified origin and destination using Yen's algorithm, employing a web worker to prevent UI blocking during computation. The cost of each edge is determined by a configurable weighting strategy.
- Simulation Engine: Simulate agent movement along assigned paths, updating their progress based on distance, speed and a weight calculation strategy. Uses a base-weight strategy initially and is built to easily support dynamic weight strategy as a tool to adapt path costs.
- Reactive State Management: Manage the application's state (graph, agents, simulation state) using RxJS Observables for reactive updates and communication between services and components. Agent array is updated with a new reference at each simulation step.
- Real-time Visualization: Visualize the road network and agent positions using a canvas element. The graph will be on a static canvas while agent locations are redrawn on top on a second dynamic canvas on every animation frame to optimise performance
- Simulation Controls: Provide UI controls to load CSV data, set the origin and destination, configure the number of agents, and start, pause, and reset the simulation. Data loading from CSV files occurs using FileReader API.
- Results Display: Display a table with the final results for each agent, showing metrics like total time elapsed. Table is reactively updated as agents complete their route in the simulation

## Style Guidelines:

- Primary color: Light sky blue (#87CEEB) to represent clarity and routes.
- Background color: Very light gray (#F0F0F0), providing a neutral backdrop for the simulation display.
- Accent color: Soft lavender (#E6E6FA) for interactive elements.
- Body and headline font: 'Inter' sans-serif for clear, modern UI.
- Simple line icons for controls and status indicators.
- Split-screen layout: control panel on the left, simulation display on the right.
- Smooth transitions and updates using the animation frame scheduler, ensuring 60 FPS.