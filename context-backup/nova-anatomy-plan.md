# Nova — Anatomy figure plan

Skill: github.com/wheresryan22/anatomy (cloned to /tmp/anatomy for review)
Size: Hero (~110 parts, SVG only, no WebGL), est. 2–4 h
Object: punched-card tabulator = Nova's inference bench

Concept: Nova reads your live ERPNext ledger, runs it through one AI model, and returns
answers that tie back to that ledger. Moving part = a record card travelling from a
ledger tray, through the plugboard (the model), into a sort pocket or the answer printer.

Stations (left → right, like input → layers → heads):
1. Prompt keypunch + role key (CXO / Manager / Employee / Rep)
2. Ledger magazine: 5 trays (Finance GL, Inventory SKUs, AP invoices, Sales leads, HR records)
3. Read station: feed rollers + brush row (encoder)
4. Plugboard: 3 jack columns + patch cords (the "ML" look: input → hidden → output)
5. Three sweep gates (exact → near → fuzzy) for recon
6. Heads: Reconciled pocket, Review pocket (human in the loop), answer printer with chart strip

Modes (keys 1–5, idle tour): Finance recon, Inventory catalog ingestion, Sales scoring,
HR manager, Visualizer question. Readout bottom-right driven by nova.mjs model.

Output: anatomy/nova-engine/{model.mjs,geometry.mjs,build.mjs} → nova-engine.html (+ -light)
