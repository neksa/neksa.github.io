---
title: Data versioning, reproducibility, and verifiability in computational biology
slug: reproducibility-data-versioning
date: 2026-11-28
category: Reproducibility
tags: Reproducibility, Data Versioning, Provenance
summary: Reproducible computational science requires immutable inputs, content-addressed pipelines, and explicit acceptance criteria before compute runs.
diagram: provenance-dag
---

Computational biology results become trustworthy only when inputs, code, environments, and outputs survive independently of the machine that ran them. A notebook screenshot or an unversioned URL does not constitute a scientific record.

## Four distinct meanings of reproduction

Researchers often argue about reproducibility because they conflate four different checks. Naming the target check before running an experiment prevents false confidence.

| Check | What it verifies | What it does not prove |
| --- | --- | --- |
| Artifact restoration | Recorded output bytes match their stored hashes. | Fresh code execution works today. |
| Deterministic recomputation | Re-running code reproduces exact outputs bit for bit. | Results hold under hardware or seed variation. |
| Statistical repetition | Independent stochastic runs match declared distributions. | The underlying scientific hypothesis holds on new data. |
| Scientific replication | Independent experiments test the biological question. | One pipeline can automate experimental truth. |

Restoring a cached model weight proves integrity and availability. It never replaces an independent replicate.

## Why raw identifiers and URLs drift

Public bioinformatics databases evolve constantly. A UniProt entry updates its sequence or isoform boundary. An RCSB PDB release revises coordinates or biological assemblies. A ChEMBL release corrects assay units.

Recording only an accession code or download URL leaves future runs exposed to silent drift. Whenever access rules allow, freeze the downloaded bytes and record a SHA-256 checksum alongside the acquisition date and release identifier.

When privacy or licensing rules prohibit copying raw files, record the exact query, endpoint, schema version, and access protocol. Document the resulting reproduction boundary openly.

## Content-addressed pipelines over manual scripts

A sustainable workflow separates code versioning from large data storage. Git tracks scripts, parameter files, lockfiles, and lightweight manifests. A data versioning tool such as DVC tracks large datasets, intermediate tables, and model weights in durable remote storage.

Every stage declares four explicit items:

- Input files and reference databases by content hash.
- Executable code and pinned software environment.
- Parameter values stored in versioned configuration files.
- Output artifacts and provenance linking them to the exact run.

Separate plotting from expensive computation. A figure script should read preserved summary tables and finish in seconds, so visual edits never trigger multi-day recomputation.

## Keeping records of failed and asynchronous compute

Expensive GPU runs and structure predictions frequently fail or produce negative results. Treating cluster jobs as disposable loses critical evidence and causes teams to repeat dead ends.

Persist job manifests, random seeds, hyperparameters, and failure diagnostics alongside successful outputs. Verifiable science depends on knowing which hypotheses failed just as much as which ones succeeded.
