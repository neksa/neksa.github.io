---
title: Performance trends and scaling bottlenecks in biomolecular AI
slug: performance-trends-scaling-bottlenecks
date: 2026-09-19
category: Scaling
tags: Scaling, Structural ML, Drug Discovery
summary: Compute scaling improves biomolecular representation learning, yet wet-lab data volume, label noise, and physical dynamics remain the primary bottlenecks.
diagram: scaling-bottlenecks
---

Scaling laws from text and vision do not transfer automatically to biomolecular discovery. Larger models extract patterns faster from sequence and structure archives. Real bottlenecks then shift toward data diversity, label noise, and physical dynamics.

## Where scaling works well

Tasks backed by massive evolutionary or self-supervised corpora benefit reliably from larger compute budgets. Protein language models improve smoothly on evolutionary plausibility and contact signal as sequence corpora and parameter counts grow.

All-atom co-folding models also gain accuracy from larger schedules, distillation sets, and multi-modal supervision across proteins, nucleic acids, and ligands.

## Structural and computational bottlenecks

Even within pure structure prediction, specific architectural costs limit routine deployment at scale:

- Pair representations and triangle attention scale cubically in compute and quadratically in memory with token count.
- Multi-chain assemblies, covalent ligands, and long nucleic acid complexes rapidly saturate GPU memory.
- Iterative diffusion or flow-matching sampling adds inference latency when screening millions of candidate ligands or designs.

Equivariant sparse architectures and non-triangle backbones offer promising efficiency gains, especially when compute budgets are modest or screening throughput dominates accuracy margins.

## The harder bottleneck: experimental data and dynamics

In drug discovery, predicting a single static crystal pose rarely finishes the job. Therapeutic efficacy depends on binding free energy, kinetics, selectivity across close paralogs, conformational ensembles, and cellular ADME properties.

Experimental data for these properties grows orders of magnitude more slowly than internet text. Public affinity databases contain high measurement heterogeneity, publication bias toward active compounds, and severe target imbalance.

| Regime | Dominant constraint | Highest-leverage investment |
| --- | --- | --- |
| Static structure prediction | Pairwise compute, MSA depth, and rare fold coverage | Efficient architectures, cleaner assembly curation, and conformational ensembles |
| Affinity and selectivity | Small noisy datasets and assay confounding | Standardized experimental panels, active learning, and physics-informed priors |
| Cellular and clinical outcomes | Multi-scale biology and sparse human readouts | Mechanistic assays, causal biomarkers, and tight lab-in-the-loop iteration |

## Implications for research strategy

Throwing larger models at small, uncurated assay tables yields diminishing returns quickly. Progress in computational drug discovery comes from pairing well-calibrated architectures with higher-signal experimental data, leakage-free evaluation, and closed-loop wet-lab verification.
