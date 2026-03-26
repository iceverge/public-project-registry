"use client";

import { FormEvent, useEffect, useState } from "react";
import type { ProjectRecord } from "@/lib/types";

type FormState = {
  contractor: string;
  province: string;
  budget: string;
};

const initialForm: FormState = {
  contractor: "",
  province: "",
  budget: ""
};

const budgetFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2
});

export default function Page() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [form, setForm] = useState<FormState>(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadProjects() {
    const res = await fetch("/api/projects", { cache: "no-store" });
    const data = (await res.json()) as ProjectRecord[];
    setProjects(data);
  }

  useEffect(() => {
    loadProjects().catch((err) => {
      setError(err instanceof Error ? err.message : "Failed to load projects");
    });
  }, []);

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contractor: form.contractor,
          province: form.province,
          budget: Number(form.budget)
        })
      });

      if (!res.ok) {
        const details = await res.json();
        throw new Error(details.error || "Failed to create project");
      }

      setForm(initialForm);
      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create request failed");
    } finally {
      setLoading(false);
    }
  }

  async function anchorProject(projectId: string) {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/projects/${projectId}/anchor`, {
        method: "POST"
      });

      if (!res.ok) {
        const details = await res.json();
        throw new Error(details.error || "Failed to anchor project");
      }

      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Anchor request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Government Project Registry (Local Demo)</h1>
      <p className="muted">
        Off-chain full record in JSON file + on-chain hash checkpoint on EVM.
      </p>

      <section className="card">
        <h2>Create Record</h2>
        <form onSubmit={onCreate}>
          <label htmlFor="contractor">Contractor</label>
          <input
            id="contractor"
            value={form.contractor}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, contractor: event.target.value }))
            }
            required
          />

          <label htmlFor="province">Province</label>
          <input
            id="province"
            value={form.province}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, province: event.target.value }))
            }
            required
          />

          <label htmlFor="budget">Budget</label>
          <input
            id="budget"
            type="number"
            min="1"
            step="0.01"
            value={form.budget}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, budget: event.target.value }))
            }
            required
          />

          <button disabled={loading} type="submit">
            Save Off-chain
          </button>
        </form>
      </section>

      {error && (
        <section className="card">
          <strong>Error:</strong> {error}
        </section>
      )}

      <section className="card">
        <h2>Projects</h2>
        {projects.length === 0 && <p className="muted">No records yet.</p>}
        {projects.map((project) => (
          <article key={project.projectId} className="card">
            <div className="row">
              <button
                className="secondary"
                disabled={loading || project.anchored}
                onClick={() => anchorProject(project.projectId)}
                type="button"
              >
                {project.anchored ? "Anchored" : "Anchor On-chain"}
              </button>
            </div>
            <p>
              <strong>ID:</strong> {project.projectId}
            </p>
            <p>
              <strong>Contractor:</strong> {project.contractor}
            </p>
            <p>
              <strong>Province:</strong> {project.province}
            </p>
            <p>
              <strong>Budget:</strong> {budgetFormatter.format(project.budget)}
            </p>
            <p>
              <strong>Created:</strong> {new Date(project.createdAt).toLocaleString()}
            </p>
            <p>
              <strong>Data Hash:</strong>
            </p>
            <pre>{project.dataHash}</pre>
            {project.txHash && (
              <>
                <p>
                  <strong>Tx Hash:</strong>
                </p>
                <pre>{project.txHash}</pre>
              </>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}
