export function renderDiagram(key) {
  const diagrams = {
    "agentic-loop": {
      caption: "Figure 1. Separating language-based planning from deterministic tool execution and independent verification.",
      svg: `<svg viewBox="0 0 720 242" role="img" aria-label="Agentic research architecture with verification gate">
        <defs>
          <marker id="arrow-ag" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
          </marker>
          <marker id="arrow-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--amber)"/>
          </marker>
        </defs>
        <text x="332" y="16" text-anchor="middle" font-size="11" font-weight="500" fill="var(--amber)">Fail-closed feedback on schema or evidence mismatch</text>
        <path d="M 562 56 L 562 28 L 102 28 L 102 52" fill="none" stroke="var(--amber)" stroke-width="1.5" stroke-dasharray="5 3" marker-end="url(#arrow-warn)"/>

        <rect x="20" y="56" width="165" height="84" rx="8" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/>
        <text x="102" y="86" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">1. Planner Agent</text>
        <text x="102" y="107" text-anchor="middle" font-size="11" fill="var(--muted)">Hypotheses &amp; queries</text>
        <text x="102" y="124" text-anchor="middle" font-size="11" fill="var(--muted)">No direct state edits</text>

        <rect x="235" y="56" width="185" height="84" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>
        <text x="327" y="86" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">2. Deterministic Tools</text>
        <text x="327" y="107" text-anchor="middle" font-size="11" fill="var(--muted)">Pinned APIs &amp; scripts</text>
        <text x="327" y="124" text-anchor="middle" font-size="11" fill="var(--muted)">Typed tables + hashes</text>

        <rect x="470" y="56" width="185" height="84" rx="8" fill="var(--surface)" stroke="var(--amber)" stroke-width="1.5"/>
        <text x="562" y="86" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">3. Verification Gate</text>
        <text x="562" y="107" text-anchor="middle" font-size="11" fill="var(--muted)">Provenance &amp; controls</text>
        <text x="562" y="124" text-anchor="middle" font-size="11" fill="var(--muted)">Rejects ungrounded claims</text>

        <rect x="180" y="174" width="520" height="48" rx="8" fill="var(--surface-alt)" stroke="var(--border)" stroke-width="1.2" stroke-dasharray="4 3"/>
        <text x="440" y="202" text-anchor="middle" font-size="11.5" font-family="var(--font-mono)" fill="var(--ink)">Immutable Artifact Store (IDs, timestamps, missing-evidence flags)</text>

        <line x1="185" y1="98" x2="232" y2="98" stroke="var(--accent)" stroke-width="1.8" marker-end="url(#arrow-ag)"/>
        <line x1="420" y1="98" x2="467" y2="98" stroke="var(--accent)" stroke-width="1.8" marker-end="url(#arrow-ag)"/>
        <line x1="327" y1="140" x2="327" y2="171" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow-ag)"/>
        <line x1="562" y1="140" x2="562" y2="171" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow-ag)"/>
      </svg>`
    },
    "provenance-dag": {
      caption: "Figure 1. Content-addressed pipeline separating immutable inputs, compute stages, and fast downstream reporting.",
      svg: `<svg viewBox="0 0 720 220" role="img" aria-label="Content-addressed provenance pipeline DAG">
        <defs>
          <marker id="arrow-pr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
          </marker>
        </defs>
        <rect x="20" y="20" width="165" height="50" rx="7" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.4"/>
        <text x="102" y="42" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">Raw Inputs</text>
        <text x="102" y="59" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted)">SHA-256 + release</text>

        <rect x="20" y="86" width="165" height="50" rx="7" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.4"/>
        <text x="102" y="108" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">Code &amp; Env</text>
        <text x="102" y="125" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted)">Git commit + lock</text>

        <rect x="20" y="152" width="165" height="50" rx="7" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.4"/>
        <text x="102" y="174" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">Parameters</text>
        <text x="102" y="191" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted)">params.yaml</text>

        <rect x="250" y="64" width="180" height="92" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
        <text x="340" y="96" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">Tracked Compute</text>
        <text x="340" y="116" text-anchor="middle" font-size="11" fill="var(--muted)">dvc.yaml / dvc.lock</text>
        <text x="340" y="135" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--accent)">records failed runs too</text>

        <rect x="495" y="34" width="200" height="62" rx="8" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.4"/>
        <text x="595" y="60" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--ink)">Result Tables</text>
        <text x="595" y="79" text-anchor="middle" font-size="10.5" fill="var(--muted)">Durable remote + hashes</text>

        <rect x="495" y="124" width="200" height="62" rx="8" fill="var(--surface-alt)" stroke="var(--amber)" stroke-width="1.4"/>
        <text x="595" y="150" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--ink)">Figures &amp; Reports</text>
        <text x="595" y="169" text-anchor="middle" font-size="10.5" fill="var(--muted)">Fast rebuild, decoupled</text>

        <path d="M 185 45 L 218 45 L 218 92 L 247 92" fill="none" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#arrow-pr)"/>
        <line x1="185" y1="111" x2="247" y2="111" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#arrow-pr)"/>
        <path d="M 185 177 L 218 177 L 218 130 L 247 130" fill="none" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#arrow-pr)"/>
        <path d="M 430 110 L 462 110 L 462 65 L 492 65" fill="none" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#arrow-pr)"/>
        <line x1="595" y1="96" x2="595" y2="121" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#arrow-pr)"/>
      </svg>`
    },
    "privacy-boundary": {
      caption: "Figure 1. Federated institutional boundaries keep raw genomes local, while query surfaces still require formal leakage defenses.",
      svg: `<svg viewBox="0 0 720 220" role="img" aria-label="Federated genomic privacy boundary and leakage risks">
        <defs>
          <marker id="arrow-pv" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
          </marker>
        </defs>
        <rect x="18" y="18" width="230" height="184" rx="10" fill="var(--surface-alt)" stroke="var(--border-strong)" stroke-width="1.5" stroke-dasharray="5 3"/>
        <text x="133" y="40" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--muted)">INSTITUTIONAL BOUNDARY</text>

        <rect x="38" y="54" width="190" height="38" rx="6" fill="var(--surface)" stroke="var(--border)" stroke-width="1.2"/>
        <text x="133" y="77" text-anchor="middle" font-size="12" fill="var(--ink)">Site A: Local Cohort + EHR</text>

        <rect x="38" y="102" width="190" height="38" rx="6" fill="var(--surface)" stroke="var(--border)" stroke-width="1.2"/>
        <text x="133" y="125" text-anchor="middle" font-size="12" fill="var(--ink)">Site B: Local Cohort + EHR</text>

        <rect x="38" y="150" width="190" height="38" rx="6" fill="var(--surface)" stroke="var(--border)" stroke-width="1.2"/>
        <text x="133" y="173" text-anchor="middle" font-size="12" fill="var(--ink)">Site C: Local Cohort + EHR</text>

        <rect x="298" y="48" width="180" height="124" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
        <text x="388" y="80" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">Privacy Controls</text>
        <text x="388" y="102" text-anchor="middle" font-size="11" fill="var(--muted)">Min cell-count suppression</text>
        <text x="388" y="120" text-anchor="middle" font-size="11" fill="var(--muted)">Query auditing &amp; rate limits</text>
        <text x="388" y="138" text-anchor="middle" font-size="11" fill="var(--muted)">Differential privacy noise</text>
        <text x="388" y="156" text-anchor="middle" font-size="11" fill="var(--muted)">Schema harmonization</text>

        <rect x="526" y="34" width="174" height="68" rx="8" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.4"/>
        <text x="613" y="61" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">Federated Outputs</text>
        <text x="613" y="80" text-anchor="middle" font-size="10.5" fill="var(--muted)">Aggregates &amp; weights</text>

        <rect x="526" y="122" width="174" height="68" rx="8" fill="var(--surface)" stroke="var(--amber)" stroke-width="1.5"/>
        <text x="613" y="148" text-anchor="middle" font-size="12" font-weight="600" fill="var(--amber)">Residual Risks</text>
        <text x="613" y="167" text-anchor="middle" font-size="10.5" fill="var(--muted)">Beacon membership &amp;</text>
        <text x="613" y="181" text-anchor="middle" font-size="10.5" fill="var(--muted)">gradient memorization</text>

        <line x1="248" y1="110" x2="295" y2="110" stroke="var(--accent)" stroke-width="1.8" marker-end="url(#arrow-pv)"/>
        <path d="M 478 90 L 502 90 L 502 68 L 523 68" fill="none" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#arrow-pv)"/>
        <path d="M 478 130 L 502 130 L 502 156 L 523 156" fill="none" stroke="var(--amber)" stroke-width="1.5" stroke-dasharray="4 3"/>
      </svg>`
    },
    "ood-splits": {
      caption: "Figure 1. Apparent accuracy stays high under random splits, whereas stratified similarity bins expose out-of-distribution decay.",
      svg: `<svg viewBox="0 0 720 230" role="img" aria-label="In-distribution versus out-of-distribution performance decay across similarity bins">
        <line x1="74" y1="184" x2="670" y2="184" stroke="var(--border-strong)" stroke-width="1.5"/>
        <line x1="74" y1="28" x2="74" y2="184" stroke="var(--border-strong)" stroke-width="1.5"/>

        <line x1="74" y1="68" x2="670" y2="68" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3"/>
        <line x1="74" y1="126" x2="670" y2="126" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3"/>

        <text x="372" y="216" text-anchor="middle" font-size="12" fill="var(--muted)">Novelty relative to training support (High similarity &rarr; True OOD)</text>
        <text x="26" y="108" text-anchor="middle" font-size="12" fill="var(--muted)" transform="rotate(-90 26 108)">Evaluation metric</text>

        <text x="150" y="200" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted)">Near homologs</text>
        <text x="365" y="200" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted)">Remote family / scaffold</text>
        <text x="580" y="200" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--muted)">Novel interface / target</text>

        <path d="M 110 48 C 250 50, 440 54, 630 62" fill="none" stroke="var(--amber)" stroke-width="2.4" stroke-dasharray="6 4"/>
        <path d="M 110 52 C 230 62, 370 112, 630 158" fill="none" stroke="var(--accent)" stroke-width="2.8"/>

        <circle cx="110" cy="52" r="4" fill="var(--accent)"/>
        <circle cx="365" cy="108" r="4" fill="var(--accent)"/>
        <circle cx="630" cy="158" r="4" fill="var(--accent)"/>

        <rect x="430" y="22" width="234" height="58" rx="6" fill="var(--surface)" stroke="var(--border)" stroke-width="1.2"/>
        <line x1="444" y1="41" x2="474" y2="41" stroke="var(--amber)" stroke-width="2.2" stroke-dasharray="5 3"/>
        <text x="484" y="45" font-size="11" fill="var(--ink)">Leaky random split (memorized)</text>
        <line x1="444" y1="62" x2="474" y2="62" stroke="var(--accent)" stroke-width="2.6"/>
        <text x="484" y="66" font-size="11" fill="var(--ink)">Cluster / temporal OOD split</text>
      </svg>`
    },
    "assay-context": {
      caption: "Figure 1. Explicit biological, chemical, protocol, and censoring metadata turns heterogeneous endpoints into valid model inputs.",
      svg: `<svg viewBox="0 0 720 220" role="img" aria-label="Assay contextualization schema for machine learning">
        <defs>
          <marker id="arrow-as" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
          </marker>
        </defs>
        <rect x="18" y="24" width="160" height="44" rx="6" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.3"/>
        <text x="98" y="51" text-anchor="middle" font-size="12" fill="var(--ink)">Biochemical IC50</text>

        <rect x="18" y="88" width="160" height="44" rx="6" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.3"/>
        <text x="98" y="115" text-anchor="middle" font-size="12" fill="var(--ink)">Biophysical Kd</text>

        <rect x="18" y="152" width="160" height="44" rx="6" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.3"/>
        <text x="98" y="179" text-anchor="middle" font-size="12" fill="var(--ink)">Cellular EC50 / DC50</text>

        <rect x="236" y="26" width="236" height="168" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
        <text x="354" y="54" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">Context Schema</text>
        <text x="354" y="80" text-anchor="middle" font-size="11" fill="var(--muted)">1. Construct, isoform, cofactors</text>
        <text x="354" y="102" text-anchor="middle" font-size="11" fill="var(--muted)">2. Structure, stereochemistry, purity</text>
        <text x="354" y="124" text-anchor="middle" font-size="11" fill="var(--muted)">3. Protocol, substrate [S], time</text>
        <text x="354" y="146" text-anchor="middle" font-size="11" fill="var(--muted)">4. Units, censoring (=, &gt;, &lt;), controls</text>
        <text x="354" y="174" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--accent)">Missing != Inactive</text>

        <rect x="524" y="64" width="176" height="92" rx="8" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/>
        <text x="612" y="96" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--ink)">Context-Conditioned</text>
        <text x="612" y="116" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--ink)">Predictor</text>
        <text x="612" y="138" text-anchor="middle" font-size="10.5" fill="var(--muted)">Calibrated per endpoint</text>

        <line x1="178" y1="46" x2="233" y2="68" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow-as)"/>
        <line x1="178" y1="110" x2="233" y2="110" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow-as)"/>
        <line x1="178" y1="174" x2="233" y2="152" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow-as)"/>
        <line x1="472" y1="110" x2="521" y2="110" stroke="var(--accent)" stroke-width="1.8" marker-end="url(#arrow-as)"/>
      </svg>`
    },
    "scaling-bottlenecks": {
      caption: "Figure 1. Representation pretraining scales with compute, while downstream discovery hits experimental data and dynamics ceilings.",
      svg: `<svg viewBox="0 0 720 220" role="img" aria-label="Scaling bottlenecks across sequence pretraining, structure, and drug discovery assays">
        <rect x="20" y="26" width="210" height="168" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>
        <text x="125" y="54" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">Sequence &amp; Structure</text>
        <text x="125" y="76" text-anchor="middle" font-size="11" fill="var(--muted)">Large evolutionary corpora</text>
        <rect x="44" y="102" width="162" height="14" rx="4" fill="var(--surface)" stroke="var(--border)"/>
        <rect x="44" y="102" width="136" height="14" rx="4" fill="var(--accent)"/>
        <text x="125" y="136" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--ink)">High compute leverage</text>
        <text x="125" y="160" text-anchor="middle" font-size="10.5" fill="var(--muted)">Limit: O(L^3) pair ops &amp;</text>
        <text x="125" y="176" text-anchor="middle" font-size="10.5" fill="var(--muted)">conformational ensembles</text>

        <rect x="255" y="26" width="210" height="168" rx="8" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/>
        <text x="360" y="54" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">Affinity &amp; Selectivity</text>
        <text x="360" y="76" text-anchor="middle" font-size="11" fill="var(--muted)">Noisy, biased assay tables</text>
        <rect x="279" y="102" width="162" height="14" rx="4" fill="var(--surface-alt)" stroke="var(--border)"/>
        <rect x="279" y="102" width="84" height="14" rx="4" fill="var(--amber)"/>
        <text x="360" y="136" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--ink)">Moderate compute leverage</text>
        <text x="360" y="160" text-anchor="middle" font-size="10.5" fill="var(--muted)">Limit: assay heterogeneity</text>
        <text x="360" y="176" text-anchor="middle" font-size="10.5" fill="var(--muted)">&amp; paralog specificity</text>

        <rect x="490" y="26" width="210" height="168" rx="8" fill="var(--surface-alt)" stroke="var(--amber)" stroke-width="1.5"/>
        <text x="595" y="54" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">Cellular &amp; Clinical</text>
        <text x="595" y="76" text-anchor="middle" font-size="11" fill="var(--muted)">Sparse multi-scale readouts</text>
        <rect x="514" y="102" width="162" height="14" rx="4" fill="var(--surface)" stroke="var(--border)"/>
        <rect x="514" y="102" width="42" height="14" rx="4" fill="var(--amber)"/>
        <text x="595" y="136" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--ink)">Data-limited regime</text>
        <text x="595" y="160" text-anchor="middle" font-size="10.5" fill="var(--muted)">Limit: experimental loop</text>
        <text x="595" y="176" text-anchor="middle" font-size="10.5" fill="var(--muted)">speed &amp; causal biology</text>
      </svg>`
    },
    "extreme-adaptation": {
      caption: "Figure 1. Extreme environments apply dual pressure on nucleotide and amino acid physics across DNA, RNA, proteins, and PPIs, compressing codon entropy.",
      svg: `<svg viewBox="0 0 720 236" role="img" aria-label="Molecular adaptation across DNA, RNA, protein, and PPI layers and codon entropy loss">
        <defs>
          <marker id="arrow-ex" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"/>
          </marker>
        </defs>
        <text x="360" y="18" text-anchor="middle" font-size="11" font-family="var(--font-mono)" fill="var(--amber)">EXTREME ENVIRONMENTAL PRESSURE (HEAT, SALINITY, OXIDATIVE STRESS)</text>
        <line x1="60" y1="26" x2="660" y2="26" stroke="var(--amber)" stroke-width="1.3" stroke-dasharray="4 3"/>

        <rect x="20" y="42" width="146" height="84" rx="7" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.4"/>
        <text x="93" y="68" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">DNA</text>
        <text x="93" y="88" text-anchor="middle" font-size="10.5" fill="var(--muted)">Base stacking &amp;</text>
        <text x="93" y="104" text-anchor="middle" font-size="10.5" fill="var(--muted)">strand integrity</text>

        <rect x="198" y="42" width="146" height="84" rx="7" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.4"/>
        <text x="271" y="68" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">RNA</text>
        <text x="271" y="88" text-anchor="middle" font-size="10.5" fill="var(--muted)">Stem stability &amp;</text>
        <text x="271" y="104" text-anchor="middle" font-size="10.5" fill="var(--muted)">translation fold</text>

        <rect x="376" y="42" width="146" height="84" rx="7" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>
        <text x="449" y="68" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">Protein</text>
        <text x="449" y="88" text-anchor="middle" font-size="10.5" fill="var(--muted)">Core packing &amp;</text>
        <text x="449" y="104" text-anchor="middle" font-size="10.5" fill="var(--muted)">charge networks</text>

        <rect x="554" y="42" width="146" height="84" rx="7" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>
        <text x="627" y="68" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">PPI Complexes</text>
        <text x="627" y="88" text-anchor="middle" font-size="10.5" fill="var(--muted)">Oligomeric stability</text>
        <text x="627" y="104" text-anchor="middle" font-size="10.5" fill="var(--muted)">&amp; binding specificity</text>

        <line x1="166" y1="84" x2="195" y2="84" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#arrow-ex)"/>
        <line x1="344" y1="84" x2="373" y2="84" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#arrow-ex)"/>
        <line x1="522" y1="84" x2="551" y2="84" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#arrow-ex)"/>

        <rect x="76" y="152" width="568" height="66" rx="8" fill="var(--surface-alt)" stroke="var(--amber)" stroke-width="1.4"/>
        <text x="360" y="176" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--ink)">Genetic Code Coupling &amp; Loss of Codon Entropy</text>
        <text x="360" y="196" text-anchor="middle" font-size="11" fill="var(--muted)">Simultaneous selection on nucleotide physics (DNA/RNA) and amino acid physics (Protein/PPI)</text>
        <text x="360" y="211" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="var(--amber)">Synonymous buffer shrinks &rarr; fundamental genome-proteome tradeoff</text>
      </svg>`
    }
  };

  const item = diagrams[key];
  if (!item) return "";
  return `<figure class="diagram-card">${item.svg}<figcaption>${item.caption}</figcaption></figure>`;
}
