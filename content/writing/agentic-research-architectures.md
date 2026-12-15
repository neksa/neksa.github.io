---
title: Agentic research architectures and where they break
slug: agentic-research-architectures
date: 2026-12-10
category: Agentic AI
tags: Agentic AI, Drug Discovery, Computational Biology
summary: Tool-using research agents accelerate scientific workflows only when execution and verification remain separate from language generation.
diagram: agentic-loop
---

Agentic research systems fail most often when they blur hypothesis generation with unverified execution. In drug discovery, a plausible narrative can hide a wrong isoform, a stale mapping, or an inverted assay sign.

## Why biomedical research resists generic agent loops

Most general coding agents optimize for a clear local test suite. Basic biology and drug discovery rarely offer an immediate oracle. An agent queries protein databases, runs structure predictors, parses chemical assays, and synthesizes literature claims across incompatible schemas.

Errors compound silently across those hops:

- Identifier drift maps a gene symbol to the wrong splice isoform or ortholog.
- Tool schemas hide defaults such as pH, protonation state, or coordinate frames.
- Context compaction drops negative controls and exclusion criteria while keeping positive claims.
- Fluency masks weak evidence when an agent summarizes a preprint beside a curated dataset.

A strong research architecture treats the language model as an orchestrator, never as the ground-truth store.

## Separating exploration from verifiable execution

Useful agentic architectures split work into three distinct layers. Each layer enforces a strict contract.

| Layer | Responsibility | Failure check |
| --- | --- | --- |
| Planning and synthesis | Propose hypotheses, select tools, and summarize findings. | Every claim links to a stored artifact or source record. |
| Deterministic tooling | Query APIs, run pipelines, filter tables, and compute statistics. | Schema validation, checksums, and unit checks run automatically. |
| Verification gate | Audit provenance, negative controls, and biological sanity. | Independent scripts or reviewers reject unverifiable outputs. |

When an agent writes analysis code, that code should run against immutable inputs and emit structured tables. Downstream steps then read the emitted tables rather than copying numbers out of chat transcripts.

## Memory drift and multi-agent failure modes

Teams often add more subagents to solve complex biomedical tasks. Without shared state contracts, extra agents multiply failure modes.

A planner subagent drops an inclusion filter. A literature subagent cites an old assay from a different cell line. A synthesis agent reconciles both stories into one smooth report. The reader sees coherent prose with broken scientific grounding.

Three concrete practices prevent this drift:

- Store intermediate evidence as typed artifacts with immutable IDs and timestamps.
- Pass artifact references between agents instead of paraphrased summaries.
- Require explicit recording of missing results so absence of evidence never reads as a negative result.

## Where agents actually help today

Agents already deliver real value in bounded scientific engineering tasks. They excel at identifier reconciliation, pipeline scaffolding, literature triage with strict citation checks, and systematic failure inspection across large model runs.

In therapeutic programs, speed matters only when a scientist can audit every step before spending wet-lab budget. Designing for inspectability beats chasing full autonomy.
