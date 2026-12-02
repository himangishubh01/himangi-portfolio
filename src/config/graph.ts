/**
 * The knowledge graph shown on the intro screen — "Shubh Himangi" at the centre,
 * connected to her studies, internships and technologies.
 *
 * Everything here mirrors facts already stated on the site. To change the graph,
 * edit the nodes/edges below. Coordinates are percentages (0–100) of a square
 * canvas; the centre (50, 50) is reserved for the portrait.
 */

export type GraphKind = "person" | "education" | "experience" | "project" | "tech";

export interface GraphNode {
  id: string;
  label: string;
  kind: GraphKind;
  x: number;
  y: number;
  /** Where the text label sits relative to the dot. */
  side: "left" | "right" | "top" | "bottom";
  /** Shown on small phones too. Non-essential nodes are hidden under 640px. */
  essential?: boolean;
}

export interface GraphEdge {
  from: string;
  to: string;
  /** Relationship, shown when a node is hovered or focused. */
  label: string;
}

export const graphNodes: GraphNode[] = [
  { id: "me", label: "Shubh Himangi", kind: "person", x: 50, y: 50, side: "bottom", essential: true },

  { id: "mtech", label: "M.Tech, AI/ML", kind: "education", x: 27, y: 27, side: "left", essential: true },
  { id: "ml", label: "Machine learning", kind: "tech", x: 13, y: 47, side: "bottom" },

  { id: "sts", label: "Siemens Technology and Services", kind: "experience", x: 70, y: 32, side: "right", essential: true },
  { id: "neoguide", label: "NeoGuide", kind: "project", x: 56, y: 8, side: "top", essential: true },
  { id: "neo4j", label: "Neo4j", kind: "tech", x: 84, y: 6, side: "top", essential: true },
  { id: "qwen", label: "Qwen LLM", kind: "tech", x: 38, y: 12, side: "top" },
  { id: "rag", label: "RAG", kind: "tech", x: 44, y: 27, side: "bottom" },
  { id: "kg", label: "Knowledge graphs", kind: "tech", x: 88, y: 19, side: "bottom" },

  { id: "sei", label: "Siemens Energy India", kind: "experience", x: 73, y: 74, side: "right", essential: true },
  { id: "pa", label: "Power Automate", kind: "tech", x: 66, y: 92, side: "bottom", essential: true },

  { id: "py", label: "Python", kind: "tech", x: 26, y: 76, side: "left", essential: true },
];

export const graphEdges: GraphEdge[] = [
  { from: "me", to: "mtech", label: "pursuing" },
  { from: "mtech", to: "ml", label: "studies" },
  { from: "me", to: "sts", label: "interned at" },
  { from: "sts", to: "neoguide", label: "project" },
  { from: "neoguide", to: "neo4j", label: "stores data in" },
  { from: "neoguide", to: "qwen", label: "uses" },
  { from: "neoguide", to: "rag", label: "follows" },
  { from: "neo4j", to: "kg", label: "models" },
  { from: "me", to: "sei", label: "interning at" },
  { from: "sei", to: "pa", label: "works with" },
  { from: "me", to: "py", label: "codes in" },
];