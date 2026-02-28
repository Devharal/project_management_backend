const mongoose = require("mongoose");

// Flexible schema for node data (supports all node types)
const nodeDataSchema = new mongoose.Schema({}, { strict: false });

const nodeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: { type: String, required: true },
    position: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
    },
    data: { type: nodeDataSchema, default: {} },
    measured: {
      width: { type: Number },
      height: { type: Number },
    },
  },
  { _id: false }
);

const edgeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    source: { type: String, required: true },
    target: { type: String, required: true },
    type: { type: String, default: "deletable" },
    label: { type: String },
  },
  { _id: false }
);

const boardSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    boardId: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: [true, "Board name is required"],
      trim: true,
      default: "New Board",
    },
    nodes: { type: [nodeSchema], default: [] },
    edges: { type: [edgeSchema], default: [] },
    sidebar: {
      active: { type: String, default: "available-nodes" },
      panels: {
        nodeProperties: {
          selectedNode: { type: mongoose.Schema.Types.Mixed, default: null },
        },
      },
    },
  },
  { timestamps: true }
);

// Compound unique index: one board per boardId per user
boardSchema.index({ userId: 1, boardId: 1 }, { unique: true });

module.exports = mongoose.model("Board", boardSchema);
