import { Annotation, END, START, StateGraph } from "@langchain/langgraph";

const HiringState = Annotation.Root({
  workflowId: Annotation(),
  agentName: Annotation(),
  executed: Annotation({
    reducer: (current, update) => [...current, ...(update || [])],
    default: () => []
  }),
  state: Annotation({
    reducer: (current, update) => ({ ...current, ...(update || {}) }),
    default: () => ({})
  })
});

export function createHiringWorkflow(sequence, executeAgent) {
  const graph = new StateGraph(HiringState);

  for (const agentName of sequence) {
    graph.addNode(agentName, async (input) => {
      const result = await executeAgent(agentName, input.state);
      return { state: result.stateUpdate || {}, executed: [agentName] };
    });
  }

  graph.addEdge(START, sequence[0]);
  for (let index = 0; index < sequence.length - 1; index += 1) {
    graph.addEdge(sequence[index], sequence[index + 1]);
  }
  graph.addEdge(sequence.at(-1), END);

  return graph.compile();
}
