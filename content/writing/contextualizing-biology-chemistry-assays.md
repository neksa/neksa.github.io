---
title: Contextualizing biology and chemistry assays for machine learning
slug: contextualizing-biology-chemistry-assays
date: 2026-10-08
category: Assays
tags: Assays, Drug Discovery, Data Quality
summary: Combining assay endpoints without construct, format, and protocol metadata corrupts training labels and misleads downstream optimization.
diagram: assay-context
---

A biochemical IC50, a biophysical Kd, and a cellular EC50 do not measure the same physical quantity. Pooling heterogeneous assay values into one target column teaches machine learning models to fit laboratory artifacts instead of molecular mechanisms.

## Why scalar endpoints hide biological reality

Public repositories and internal corporate databases routinely flatten complex experiments into a compound ID, a target ID, and a numeric activity value. Critical experimental conditions disappear during ingestion.

Details that routinely flip activity readings include:

- Protein construct boundaries, truncation sites, tags, and post-translational modifications.
- Substrate or cofactor concentrations that shift apparent IC50 values relative to Ki.
- Cellular permeability, efflux, serum protein binding, and cytotoxicity confounding phenotypic assays.
- Assay format differences between binding, enzymatic inhibition, ternary complex formation, and degradation.

Two laboratories testing the same molecule against the same gene can disagree tenfold for valid experimental reasons.

## Missing evidence is not a negative measurement

Biological screening matrices are sparse by design. Compounds enter secondary assays only after passing primary filters, or after chemists select specific series for follow-up.

Treating untested pairs as inactive introduces severe selection bias. Similarly, censored measurements reported as greater than a maximum tested concentration require survival or censored-loss formulations rather than naive truncation.

Recording limit of detection, assay dynamic range, and testing status explicitly keeps missingness separate from true inactivity.

## Building context-aware assay schemas

High-leverage ML datasets treat assay metadata as first-class model inputs rather than optional footnotes. At minimum, an assay table should preserve four linked blocks:

| Metadata block | Key fields to preserve |
| --- | --- |
| Biological entity | Exact protein sequence or construct, isoform, mutations, cofactors, and cell line |
| Chemical entity | Standardized structure, stereochemistry, salt form, and batch purity |
| Assay protocol | Readout type, substrate concentration, incubation time, temperature, and buffer |
| Measurement semantics | Units, relation operator (`=`, `>`, `<`), replicate variance, and control baselines |

When models condition on explicit assay context, they can borrow strength across related protocols without pretending those protocols are identical.
