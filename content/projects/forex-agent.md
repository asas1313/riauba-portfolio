---
title: "Forex Agent"
tagline: "Automated FX trading agent — early-stage, DEMO mode only"
status: "active"
order: 5
featured: false
links: { live: "https://forex-agent.riaubyne.eu/", docs: "TODO", repo: "TODO" }
stack: ["Java", "Spring Boot", "Claude Code"]
---
An automated FX trading agent, currently at v0.0.1-SNAPSHOT, built in Java and Spring Boot and
self-hosted on Andrius' homelab behind Cloudflare Tunnel, delivered end-to-end with the
spec-to-deploy Claude Code delivery pipeline. It only runs in DEMO trading mode — no real money, no
live broker connection — and today the working part is a dashboard showing app status (trading mode,
uptime, versions, build info).

**Demo login:** admin / admin — a shared public demo account, open to anyone with the link above.

Coming soon:

- Broker connection
- Trading strategies
- Market data

TODO (Andrius): add the repo and docs links once published, and anything else worth sharing about
this build.
