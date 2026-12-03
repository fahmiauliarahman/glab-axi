import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { glabJson } = vi.hoisted(() => ({
  glabJson: vi.fn(),
}));

const { glabExec } = vi.hoisted(() => ({
  glabExec: vi.fn(),
}));

vi.mock("../src/glab.js", () => ({
  glabJson,
  glabExec,
}));

import { LABEL_HELP, labelCommand } from "../src/commands/label.js";

describe("labelCommand", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it("returns help by default", async () => {
    await expect(labelCommand([])).resolves.toBe(LABEL_HELP);
  });

  it("renders label list output", async () => {
    glabJson.mockResolvedValueOnce([{ id: 12, name: "priority:high" }]);

    const output = await labelCommand(["list"], {
      owner: "group",
      name: "project",
      nwo: "group/project",
      source: "flag",
    });

    expect(output).toContain("labels[");
    expect(output).toContain("priority:high");
    expect(output).toContain("id");
    expect(glabJson).toHaveBeenCalledWith(
      ["label", "list", "--output", "json"],
      expect.objectContaining({ nwo: "group/project" }),
    );
  });

  it("renders label create structured output", async () => {
    glabExec.mockResolvedValueOnce("");

    const output = await labelCommand(
      ["create", "--name", "bug", "--color", "#FF0000"],
      {
        owner: "group",
        name: "project",
        nwo: "group/project",
        source: "flag",
      },
    );

    expect(output).toContain("status: created");
    expect(glabExec).toHaveBeenCalledWith(
      ["label", "create", "--name", "bug", "--color", "#FF0000"],
      expect.objectContaining({ nwo: "group/project" }),
    );
  });

  it("renders label edit structured output", async () => {
    glabJson.mockResolvedValueOnce([{ id: 17, name: "bug" }]);

    const output = await labelCommand(
      ["edit", "--name", "bug", "--color", "#00FF00"],
      {
        owner: "group",
        name: "project",
        nwo: "group/project",
        source: "flag",
      },
    );

    expect(output).toContain("status: edited");
    expect(glabJson).toHaveBeenCalledWith(
      ["label", "list", "--output", "json", "--per-page", "100", "--page", "1"],
      expect.objectContaining({ nwo: "group/project" }),
    );
    expect(glabExec).toHaveBeenCalledWith(
      ["label", "edit", "--label-id", "17", "--color", "#00FF00"],
      expect.objectContaining({ nwo: "group/project" }),
    );
  });

  it("accepts a numeric label ID without a list lookup", async () => {
    glabExec.mockResolvedValueOnce("");
    await expect(
      labelCommand(["edit", "--label-id", "17", "--new-name", "fixed"]),
    ).resolves.toContain("status: edited");
    expect(glabJson).not.toHaveBeenCalled();
    expect(glabExec).toHaveBeenCalledWith(
      ["label", "edit", "--label-id", "17", "--new-name", "fixed"],
      undefined,
    );
  });

  it("rejects an edit with no supported changes before lookup or mutation", async () => {
    await expect(
      labelCommand(["edit", "--name", "bug", "--description", "details"]),
    ).rejects.toThrow("--new-name or --color is required");
    expect(glabJson).not.toHaveBeenCalled();
    expect(glabExec).not.toHaveBeenCalled();
  });

  it("finds a label by name on later pages", async () => {
    glabJson.mockResolvedValueOnce(
      Array.from({ length: 100 }, (_, id) => ({
        id: id + 1,
        name: `label-${id}`,
      })),
    );
    glabJson.mockResolvedValueOnce([{ id: 201, name: "bug" }]);
    glabExec.mockResolvedValueOnce("");
    await labelCommand(["edit", "--name", "bug", "--color", "#00FF00"]);
    expect(glabJson).toHaveBeenLastCalledWith(
      ["label", "list", "--output", "json", "--per-page", "100", "--page", "2"],
      undefined,
    );
    expect(glabExec).toHaveBeenCalledWith(
      ["label", "edit", "--label-id", "201", "--color", "#00FF00"],
      undefined,
    );
  });

  it("rejects a missing named label without mutation", async () => {
    glabJson.mockResolvedValueOnce([]);
    await expect(
      labelCommand(["edit", "--name", "missing", "--color", "#00FF00"]),
    ).rejects.toThrow("Label not found: missing");
    expect(glabExec).not.toHaveBeenCalled();
  });

  it("deletes a label without unsupported --yes flag", async () => {
    glabExec.mockResolvedValueOnce("");
    await expect(labelCommand(["delete", "--name", "bug"])).resolves.toContain(
      "status: deleted",
    );
    expect(glabExec).toHaveBeenCalledWith(
      ["label", "delete", "bug"],
      undefined,
    );
  });

  it("returns label edit help when asked", async () => {
    await expect(labelCommand(["edit", "--help"])).resolves.toBe(LABEL_HELP);
  });

  it("returns label create help when asked", async () => {
    await expect(labelCommand(["create", "--help"])).resolves.toBe(LABEL_HELP);
  });

  it("rejects unknown subcommands", async () => {
    await expect(labelCommand(["unknown"])).resolves.toContain(
      'error: "Unknown subcommand',
    );
  });
});
