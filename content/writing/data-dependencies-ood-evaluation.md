---
title: Model performance depends on data: measuring out-of-distribution generalization
slug: data-dependencies-ood-evaluation
date: 2026-10-25
category: Generalization
tags: Generalization, Benchmarks, Structural ML
summary: Random splits inflate biomolecular model scores through homology memorization; real evaluation requires cluster, interface, and temporal splits.
diagram: ood-splits
---

In biomolecular machine learning, architecture changes often move benchmark numbers less than silent train-test leakage. When evaluation sets contain near-homologs of training examples, models look accurate by memorizing known structures and scaffolds rather than learning physical principles.

## Why random splits fail in biology and chemistry

Biological sequences, protein structures, and medicinal chemistry libraries are heavily clustered by evolution and human research focus. A random split places closely related kinases, paralogous interfaces, or congeneric chemical series on both sides of the evaluation boundary.

Common leakage vectors include:

- Sequence homology across paralogs and orthologs in protein modeling.
- Interface similarity when distinct chains share a conserved binding motif.
- Chemical scaffold overlap where train and test ligands differ by one substituent.
- Temporal leakage when models use pre-trained embeddings trained on future PDB releases.

On a leaky split, a high-capacity model wins by memorization. In an active drug discovery campaign targeting a novel pocket or chemotype, that same model often collapses.

## Designing splits that mirror discovery regimes

Out-of-distribution evaluation is not a single metric. Teams must define which axis of novelty matches the intended use case and build splits along that exact axis.

| Split strategy | Axis of generalization tested | Real-world analogue |
| --- | --- | --- |
| Sequence or fold cluster split | Unseen protein families and topologies | Modeling a novel structural target |
| Interface cluster split | Unseen binding modes and partner geometries | Predicting de novo protein-protein complexes |
| Scaffold or Murcko split | Unseen chemical series | Hit expansion into new intellectual property space |
| Temporal split | Future targets, complexes, and assay campaigns | Prospective triage in discovery |

Benchmarks such as PINDER enforce interface-level clustering across holo, apo, and predicted inputs. These splits expose sharp accuracy drops hidden by older datasets.

## Measuring distance from training support

Every prediction in drug discovery should carry a distance-to-training diagnostic alongside its confidence score. Sequence identity, structural TM-score to nearest training complex, and chemical Tanimoto similarity show whether a model is interpolating or extrapolating.

Reporting stratified metrics across similarity bins exposes where performance actually decays. A calibrated model that flags low support saves far more lab budget than an overconfident model trained on leaky splits.
