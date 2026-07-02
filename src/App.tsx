import { useCallback, useState } from 'react'
import {
  addEdge,
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
} from '@xyflow/react'
import {
  Download,
  MousePointer2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'

type VynrNodeData = {
  label: string
  nodeType: 'input' | 'process' | 'output'
} & Record<string, unknown>

type VynrNode = Node<VynrNodeData>
type VynrEdge = Edge

const initialNodes: VynrNode[] = [
  {
    id: 'n1',
    position: { x: 80, y: 160 },
    data: { label: 'Messy Text', nodeType: 'input' },
  },
  {
    id: 'n2',
    position: { x: 360, y: 160 },
    data: { label: 'AI Extracts Structure', nodeType: 'process' },
  },
  {
    id: 'n3',
    position: { x: 690, y: 160 },
    data: { label: 'Editable Diagram', nodeType: 'output' },
  },
]

const initialEdges: VynrEdge[] = [
  {
    id: 'e1',
    source: 'n1',
    target: 'n2',
    label: 'parse',
    type: 'smoothstep',
  },
  {
    id: 'e2',
    source: 'n2',
    target: 'n3',
    label: 'generate',
    type: 'smoothstep',
  },
]

const samplePrompt = `Paste a research method, workflow, app idea, system design, class notes, or project description here.

Example:
Our app lets users paste dense text. AI extracts key steps, components, and relationships. It creates an editable diagram. Users can drag nodes, rename boxes, connect ideas, ask AI to update the current diagram, and export the result.`

function App() {
  const [inputText, setInputText] = useState(samplePrompt)
  const [nodes, setNodes, onNodesChange] = useNodesState<VynrNode>(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState<VynrEdge>(initialEdges)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)

  const selectedNode = nodes.find((node) => node.id === selectedNodeId)

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((currentEdges) =>
        addEdge(
          {
            ...connection,
            type: 'smoothstep',
            label: 'connects to',
          },
          currentEdges,
        ),
      )
    },
    [setEdges],
  )

  const handleGenerateSample = () => {
    setNodes(initialNodes)
    setEdges(initialEdges)
    setSelectedNodeId(null)
  }

  const handleAddNode = () => {
    const newNode: VynrNode = {
      id: `n${Date.now()}`,
      position: {
        x: 180 + Math.random() * 300,
        y: 260 + Math.random() * 180,
      },
      data: {
        label: 'New Idea',
        nodeType: 'process',
      },
    }

    setNodes((currentNodes) => [...currentNodes, newNode])
    setSelectedNodeId(newNode.id)
  }

  const handleDeleteSelectedNode = () => {
    if (!selectedNodeId) return

    setNodes((currentNodes) =>
      currentNodes.filter((node) => node.id !== selectedNodeId),
    )

    setEdges((currentEdges) =>
      currentEdges.filter(
        (edge) =>
          edge.source !== selectedNodeId && edge.target !== selectedNodeId,
      ),
    )

    setSelectedNodeId(null)
  }

  const handleRenameSelectedNode = (label: string) => {
    if (!selectedNodeId) return

    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === selectedNodeId
          ? {
              ...node,
              data: {
                ...node.data,
                label,
              },
            }
          : node,
      ),
    )
  }

  const handleExportJson = () => {
    const diagram = {
      title: 'Vynr Diagram',
      description:
        'A Vynr editable diagram exported as JSON for re-import later.',
      nodes,
      edges,
    }

    const blob = new Blob([JSON.stringify(diagram, null, 2)], {
      type: 'application/json',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'vynr-diagram.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
      <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950 px-5">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500 font-bold text-white">
              V
            </div>
            <div>
              <h1 className="text-lg font-semibold">Vynr</h1>
              <p className="text-xs text-slate-400">
                Pronounced “winner” · AI-first diagram workspace
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">
            New
          </button>
          <button className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">
            <Upload size={16} />
            Import
          </button>
          <button
            onClick={handleExportJson}
            className="flex items-center gap-2 rounded-lg bg-violet-500 px-3 py-2 text-sm font-medium text-white hover:bg-violet-400"
          >
            <Download size={16} />
            Export JSON
          </button>
        </div>
      </header>

      <main className="grid min-h-0 flex-1 grid-cols-[340px_1fr_300px]">
        <aside className="border-r border-slate-800 bg-slate-950 p-4">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-200">
              Start from text
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Paste messy notes, workflows, research methods, or system designs.
              Vynr turns them into editable diagrams.
            </p>
          </div>

          <textarea
            value={inputText}
            onChange={(event) => setInputText(event.target.value)}
            className="h-72 w-full resize-none rounded-xl border border-slate-800 bg-slate-900 p-3 text-sm leading-6 text-slate-200 outline-none focus:border-violet-500"
          />

          <button
            onClick={handleGenerateSample}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-400"
          >
            <Sparkles size={17} />
            Generate sample diagram
          </button>

          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              AI edit examples
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                'Make simpler',
                'Add evaluation flow',
                'Group related steps',
                'Make research figure',
              ].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </aside>

        <section className="relative min-h-0 bg-slate-900">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, node) => setSelectedNodeId(node.id)}
            onPaneClick={() => setSelectedNodeId(null)}
            fitView
          >
            <Background />
            <Controls />
            <MiniMap pannable zoomable />
          </ReactFlow>

          <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/90 p-2 shadow-2xl backdrop-blur">
            <button className="flex items-center gap-2 rounded-xl bg-slate-800 px-3 py-2 text-sm text-slate-200">
              <MousePointer2 size={16} />
              Select
            </button>
            <button
              onClick={handleAddNode}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              <Plus size={16} />
              Add node
            </button>
            <button
              onClick={handleDeleteSelectedNode}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-300 hover:bg-red-950"
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        </section>

        <aside className="border-l border-slate-800 bg-slate-950 p-4">
          <h2 className="text-sm font-semibold text-slate-200">Inspector</h2>
          <p className="mt-1 text-xs text-slate-400">
            Select a node to rename or edit it.
          </p>

          {selectedNode ? (
            <div className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-400">
                  Node label
                </label>
                <input
                  value={selectedNode.data.label}
                  onChange={(event) =>
                    handleRenameSelectedNode(event.target.value)
                  }
                  className="mt-2 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-200 outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400">
                  Node type
                </label>
                <div className="mt-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm capitalize text-slate-300">
                  {selectedNode.data.nodeType}
                </div>
              </div>

              <button
                onClick={handleDeleteSelectedNode}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-900 bg-red-950/50 px-3 py-2 text-sm text-red-300 hover:bg-red-950"
              >
                <Trash2 size={16} />
                Delete selected node
              </button>
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-dashed border-slate-800 p-4 text-sm leading-6 text-slate-500">
              No node selected. Click a box on the canvas to edit it.
            </div>
          )}

          <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Day 1 MVP
            </p>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li>✓ Canvas editor</li>
              <li>✓ Draggable nodes</li>
              <li>✓ Connect nodes</li>
              <li>✓ Rename nodes</li>
              <li>✓ Add/delete nodes</li>
              <li>✓ Export JSON</li>
              <li>Next: AI diagram generation</li>
            </ul>
          </div>
        </aside>
      </main>
    </div>
  )
}

export default App