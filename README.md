# Atlas B2B · centered chat prototype

Clickable prototype of Atlas B2B inside the Oppizi OS shell: one centered chat that asks who to reach, shows a read-only plan with its token cost, builds the audience with live home-address matching, then opens the audience page with chat editing.

It merges the centered structure of the Agentic Audience Builder prototype with the flow of [atlas-b2b-prototype](https://murilo-oppizi.github.io/atlas-b2b-prototype/).

Live: https://murilo-oppizi.github.io/atlas-b2b-centered-prototype/

## Run locally

It is a single `index.html` with no build step. Open it in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Notes

- All data is illustrative. Only the scripted path is real; other replies answer with a "Prototype:" line.
- The dark bar on top jumps between states; "Next" plays the scripted step.
- Icons (Tabler) and the Inter font load from public CDNs.
