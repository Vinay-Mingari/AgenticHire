"use client";
import { useEffect, useState } from "react";
import ReactFlow, { Background, Controls } from "reactflow";
import "reactflow/dist/style.css";
import { api } from "@/lib/api";

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState([]);
  useEffect(() => { api("/workflow").then(setWorkflows).catch(console.error); }, []);

  async function approve(workflowId, approved) {
    await api("/workflow/approve", { method: "POST", body: JSON.stringify({ workflowId, approved }) });
    setWorkflows(await api("/workflow"));
  }

  return (
    <main className="container">
      <h1>Workflows</h1>
      {workflows.map((workflow) => {
        const nodes = (workflow.nodes || []).map((node, index) => ({
          id: node.name,
          position: { x: 40 + (index % 4) * 220, y: 40 + Math.floor(index / 4) * 150 },
          data: { label: `${node.name} — ${node.state}` },
          style: {
            border: "1px solid #94a3b8",
            background: node.state === "success" ? "#dcfce7" : node.state === "failed" ? "#fee2e2" : node.state === "waiting_approval" ? "#fef3c7" : "#dbeafe"
          }
        }));
        const edges = nodes.slice(1).map((node, index) => ({
          id: `${nodes[index].id}-${node.id}`,
          source: nodes[index].id,
          target: node.id
        }));
        return (
          <div className="card" key={workflow._id} style={{ marginBottom: 16 }}>
            <h2>{workflow.status}</h2>
            <div style={{ height: 280, border: "1px solid #e2e8f0", borderRadius: 8 }}>
              {nodes.length > 0 && <ReactFlow nodes={nodes} edges={edges} fitView><Background /><Controls /></ReactFlow>}
            </div>
            {workflow.status === "waiting_approval" && (
              <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                <button className="button" onClick={() => approve(workflow._id, true)}>Approve</button>
                <button className="button secondary" onClick={() => approve(workflow._id, false)}>Reject</button>
              </div>
            )}
          </div>
        );
      })}
      {workflows.length === 0 && <div className="card">No workflows yet.</div>}
    </main>
  );
}
