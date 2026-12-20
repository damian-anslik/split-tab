# SplitTab — TODO

Origin: dinner with 8 friends, 19 Dec 2026. The restaurant would not split the bill and taking 8 orders took ages.

Idea: scan any menu, share a link, friends enter their name and pick what they want, prices come from the menu, everyone sees what they owe. Waiter grouped-order view is the wedge.

## Done (prototype, 20 Dec 2026)

- [x] Clickable prototype: simulated menu scan, share lobby, per-person ordering, shared items, live totals, service charge + tip, waiter view, settle-up with Revolut requests
- [x] Ordering rounds (Round 1, Round 2, ...), totals accumulate across rounds, waiter view "new round only" toggle
- [x] Public repo + GitHub Pages: https://damian-anslik.github.io/split-tab/

## Next steps

- [ ] Verify the new-round button works on a real phone after the cache-bust fix
- [ ] Decide: keep prototyping, or build the real thing?

## Real version needs

- [ ] Menu OCR: photo to items/prices, with fast manual correction (menus are messy)
- [ ] Shared-session backend: one table, many phones, live sync (no accounts, link/QR join)
- [ ] Hosting for the backend (private repo + Railway/Render/Fly/Cloudflare)
- [ ] Item modifiers ("medium rare", "no onions") and notes for the waiter
- [ ] Payment requests that actually work (Revolut link per person)
- [ ] Handle the awkward cases: someone leaves early, shared bottle across 5 of 8, service charge already on the bill, cash vs card

## Open questions

- [ ] Consumer tool only, or pitch restaurants on faster group ordering?
- [ ] Free with a tip jar, or charge per table?
- [ ] Name: SplitTab is a placeholder
