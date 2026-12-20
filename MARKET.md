# SplitTab — market feasibility (20 Dec 2026)

## Verdict

Feasible to build solo. Weak as a standalone business unless it finds a niche or a distribution trick, because the exact concept already exists and is free or cheap.

## Direct competitors (the bad news)

- **TableTab** (tabletab.app): scan any menu, share link/QR, everyone orders on their own phone in real time, split equally or per person, shared plates, pay via IBAN/PayPal/Wise/bunq. Browser-based, no install, no account. **Free.**
- **Split The Bill** (split-the-bill.app): scan menu (photo or QR menu), share one link, everyone picks, waiter page grouped by person, order in rounds with "only what's new", converts order to bill. Free plan: 2 menu scans per 30 days, table up to 4. Pro: 50 scans, 30 diners.
- Both already cover translation abroad, which was the obvious differentiator.

## Adjacent competitors

- Receipt-scan splitters: Tab (free), Splitty ($9.99/yr), Chipp ($3.99/mo).
- Expense ledgers: Splitwise (Pro $4.99/mo or $39.99/yr, free tier capped at 4 expenses/day), Tricount (fully free, owned by bunq), Settle Up ($3.99/mo).
- Restaurant-side QR order/pay: Sunday, qlub, me&u, Toast, Square. They sell to venues and integrate with the till; a consumer tool does not compete head-on, but every venue that adopts them removes a table that needs SplitTab.

## Market context

- Restaurant QR ordering vendor revenue ~USD 885M in 2025, projected ~USD 2.58B by 2034 (~12.6% CAGR). Guest willingness (~48-52%) runs ahead of venue adoption (~19% of North American venues), which is exactly the gap a no-integration consumer tool fits.
- Pay-at-table saves a claimed 16 minutes per table (qlub), so the pain is real and monetised on the venue side.

## Economics

- Willingness to pay is the problem: the host is the only plausible payer, dinners are occasional, and free alternatives exist. Split The Bill's model (free small table, Pro for big groups/scans) is probably the ceiling: low single-digit euros per month from a small slice of hosts.
- Costs: menu OCR/vision per scan is the main variable cost, which is why competitors cap scans. Backend sync is cheap. Solo-buildable MVP in 2-4 weeks; OCR quality and correction UX are the real work.

## Where a wedge could still exist

1. **Ireland/UK + Revolut-native settle-up**: incumbents lean IBAN/PayPal/Wise/bunq. One-tap Revolut requests for the exact share is a local edge, but a thin one.
2. **Large-group / work dinners**: 10-20 people, expensing, one payer collecting from many. Higher pain, plausible payer.
3. **Distribution**: every table exposes 8 people to the product, but only the host converts. Needs the share link itself to be the ad.
4. **Venue-lite**: no POS integration, just a QR on the table that starts a session with the menu pre-loaded. Sells faster ordering to independents who will not buy Sunday/qlub.

## Recommendation

Build it as a product you use with your own friends first (real OCR + real sync), because the prototype already proves the flow. Treat revenue as a bonus. Only invest seriously if a niche above shows pull, e.g. groups of 10+ using it unprompted.

Sources checked 20 Dec 2026: tabletab.app, split-the-bill.app, chipp.it bill-splitting guides, growthmarketreports.com restaurant QR ordering market.
