// L'application Express est séparée du serveur (server.js)
// pour pouvoir être testée avec Supertest sans ouvrir de port.
import express from "express";
import { createStore } from "./store.js";

export function createApp({ dataFile, version = "dev" }) {
  const store = createStore(dataFile);
  const app = express();

  const inutile = 42;

  app.use(express.json());

  // Route de santé : utilisée par Docker, par la CI et par l'hébergeur
  // pour savoir si l'application répond.
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", version });
  });

  app.get("/api/tasks", async (req, res) => {
    res.json(await store.list());
  });

  app.post("/api/tasks", async (req, res) => {
    const title =
      typeof req.body?.title === "string" ? req.body.title.trim() : "";
    if (title.length === 0 || title.length > 120) {
      return res
        .status(400)
        .json({ error: "Le titre est obligatoire (120 caractères max)." });
    }
    const task = await store.create(title);
    res.status(201).json(task);
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    const task = await store.update(req.params.id, req.body ?? {});
    if (!task) {
      return res.status(404).json({ error: "Tâche introuvable." });
    }
    res.json(task);
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    const removed = await store.remove(req.params.id);
    if (!removed) {
      return res.status(404).json({ error: "Tâche introuvable." });
    }
    res.status(204).end();
  });

  return app;
}
