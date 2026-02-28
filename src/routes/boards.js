const express = require("express");
const Board = require("../models/Board");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// All board routes require authentication
router.use(authMiddleware);

// GET /api/boards  — list all boards for logged-in user
router.get("/", async (req, res) => {
  try {
    const boards = await Board.find({ userId: req.userId })
      .select("boardId name updatedAt createdAt")
      .sort({ updatedAt: -1 });

    const result = boards.map((b) => ({
      id: b.boardId,
      name: b.name,
      updatedAt: b.updatedAt,
      createdAt: b.createdAt,
    }));

    res.json(result);
  } catch (err) {
    console.error("Get boards error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/boards/:id  — get a single board by boardId
router.get("/:id", async (req, res) => {
  try {
    const board = await Board.findOne({
      userId: req.userId,
      boardId: req.params.id,
    });

    if (!board) {
      // Return empty board template for new/unknown IDs
      return res.json({
        id: req.params.id,
        name: "New Board",
        nodes: [],
        edges: [],
        sidebar: {
          active: "available-nodes",
          panels: { nodeProperties: { selectedNode: null } },
        },
      });
    }

    res.json({
      id: board.boardId,
      name: board.name,
      nodes: board.nodes,
      edges: board.edges,
      sidebar: board.sidebar,
    });
  } catch (err) {
    console.error("Get board error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/boards  — create a new board
router.post("/", async (req, res) => {
  try {
    const { id, name, nodes, edges, sidebar } = req.body;

    if (!id) return res.status(400).json({ message: "Board id is required" });

    const board = await Board.create({
      userId: req.userId,
      boardId: id,
      name: name || "New Board",
      nodes: nodes || [],
      edges: edges || [],
      sidebar: sidebar || {
        active: "available-nodes",
        panels: { nodeProperties: { selectedNode: null } },
      },
    });

    res.status(201).json({
      id: board.boardId,
      name: board.name,
      nodes: board.nodes,
      edges: board.edges,
      sidebar: board.sidebar,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Board with this id already exists" });
    }
    console.error("Create board error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT /api/boards/:id  — save (upsert) a board
router.put("/:id", async (req, res) => {
  try {
    const { name, nodes, edges, sidebar } = req.body;

    const board = await Board.findOneAndUpdate(
      { userId: req.userId, boardId: req.params.id },
      {
        $set: {
          name: name || "New Board",
          nodes: nodes || [],
          edges: edges || [],
          sidebar: sidebar || {
            active: "available-nodes",
            panels: { nodeProperties: { selectedNode: null } },
          },
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      id: board.boardId,
      name: board.name,
      nodes: board.nodes,
      edges: board.edges,
      sidebar: board.sidebar,
    });
  } catch (err) {
    console.error("Save board error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /api/boards/:id  — delete a board
router.delete("/:id", async (req, res) => {
  try {
    const result = await Board.deleteOne({
      userId: req.userId,
      boardId: req.params.id,
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Board not found" });
    }

    res.json({ message: "Board deleted" });
  } catch (err) {
    console.error("Delete board error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
