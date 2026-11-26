import { describe, expect, it } from "vitest";
import { buildServer } from "../src/server";

describe("saved runs", () => {
  it("creates, lists, gets, updates, and deletes runs", async () => {
    const app = await buildServer({ databasePath: ":memory:" });
    const create = await app.inject({
      method: "POST",
      url: "/api/runs",
      payload: { name: "Base", schemaVersion: 1, scenario: { preset: "SPY", anioInicio: 2000, anioFin: 2024, config: {} } }
    });
    expect(create.statusCode).toBe(201);
    const id = create.json().id;
    const list = await app.inject({ method: "GET", url: "/api/runs" });
    expect(list.json().runs).toHaveLength(1);
    const get = await app.inject({ method: "GET", url: `/api/runs/${id}` });
    expect(get.json().name).toBe("Base");
    const put = await app.inject({ method: "PUT", url: `/api/runs/${id}`, payload: { name: "Renamed" } });
    expect(put.json().name).toBe("Renamed");
    const del = await app.inject({ method: "DELETE", url: `/api/runs/${id}` });
    expect(del.statusCode).toBe(204);
  });

  it("rejects unknown schema version safely", async () => {
    const app = await buildServer({ databasePath: ":memory:" });
    const res = await app.inject({ method: "POST", url: "/api/runs", payload: { name: "Bad", schemaVersion: 99, scenario: {} } });
    expect(res.statusCode).toBe(400);
  });
});
