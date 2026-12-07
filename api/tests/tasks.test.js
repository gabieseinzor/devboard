import { describe, it, expect, beforeEach, afterEach } from "vitest";
import request from "supertest";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../src/app.js";

// Chaque test travaille sur un fichier de données temporaire et vide.
let dir;
let app;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "devboard-"));
  app = createApp({ dataFile: join(dir, "tasks.json"), version: "test" });
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe("GET /api/health", () => {
  it("répond ok avec la version", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", version: "test" });
  });
});

describe("API des tâches", () => {
  it("renvoie une liste vide au départ", async () => {
    const res = await request(app).get("/api/tasks");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("crée une tâche", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .send({ title: "Écrire le Dockerfile" });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      title: "Écrire le Dockerfile",
      done: false,
    });
    expect(res.body.id).toBeDefined();
  });

  it("refuse une tâche sans titre", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "   " });
    expect(res.status).toBe(400);
  });

  it("marque une tâche comme faite", async () => {
    const created = await request(app)
      .post("/api/tasks")
      .send({ title: "Configurer la CI" });
    const res = await request(app)
      .patch(`/api/tasks/${created.body.id}`)
      .send({ done: true });
    expect(res.status).toBe(200);
    expect(res.body.done).toBe(true);
  });

  it("supprime une tâche", async () => {
    const created = await request(app)
      .post("/api/tasks")
      .send({ title: "À supprimer" });
    const del = await request(app).delete(`/api/tasks/${created.body.id}`);
    expect(del.status).toBe(204);
    const list = await request(app).get("/api/tasks");
    expect(list.body).toHaveLength(0);
  });

  it("renvoie 404 pour une tâche inconnue", async () => {
    const res = await request(app)
      .patch("/api/tasks/inconnue")
      .send({ done: true });
    expect(res.status).toBe(404);
  });
});
