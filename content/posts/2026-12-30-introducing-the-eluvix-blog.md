---
title: "Introducing the Eluvix Journal"
date: "2026-12-30"
summary: "Welcome to blog.eluvix.com — release deep dives, kernel and eBPF postmortems, immutable backup engineering, and architecture notes from the sovereign Eluvix stack."
author: "Eluvix Engineering"
category: "Announcement"
tags: ["eluvix", "eluvixos", "permafrost", "sovereign-ai"]
featured: false
---

We launched **blog.eluvix.com** as a dedicated home for engineering updates, release walkthroughs, security write-ups, and hard-won lab postmortems across the Eluvix ecosystem.

If you run bare-metal Linux firewalls, Proxmox clusters, OpenZFS storage pools, or local GPU inference stacks, most AI and cloud blogs are written for someone else's environment. Here we publish concise, grounded dispatches about the systems we actually build and operate every day.

## The Four Pillars Behind This Blog

| Component | Default Ports | Role |
| :--- | :--- | :--- |
| **Eluvix Brain v2.0** | `:3590` / `:3591` | Multi-tenant sovereign personal and executive AI with per-tenant `AES-256-GCM` envelope-encrypted vaults, WatchTalk full-duplex voice, and WebAuthn Passkey approval gates. |
| **Eluvix Router** | `:3588` | Local-first L7 AI switchyard enforcing model-sensitivity ceilings, DLP scrubbing, embeddings, STT/TTS, and tokenomics routing across local GPUs and opt-in cloud models. |
| **EluvixOS (`v0.37.2`)** | `:2966` | Hardened Linux 6.12 LTS NGFW, eBPF/XDP fastpath dataplane, OpenZFS pool manager (`/system/zfs`), `smartmontools` health monitor (`/system/smart`), static `fclones` deduplication plugin, and first-admin LDAP/GitHub SSH provisioning. |
| **Eluvix Permafrost** | `:8333` / `:8443` / `:8007` | Immutable WORM backup vault combining `COMPLIANCE`-mode S3 Object Lock, recursive OpenZFS `eluvixos_worm` snapshot holds, monotonic retention ratchets, and split management/ingest `nftables` VLANs. |

## What You Will Read Here

- **Release deep dives**: What changed in `EluvixOS`, `Eluvix Brain`, `Router`, and `Permafrost`, including exact upgrade notes and breaking-change guards.
- **Security & DLP engineering**: How we keep zero-egress guarantees intact while still connecting to external protocols, MCP networks, and public agents.
- **Bare-metal & kernel postmortems**: Real bugs from the lab — from `fs.protected_regular` sticky-directory `EACCES` failures to schema validation traps and eBPF edge cases.
- **Storage & disaster recovery**: Practical notes on OpenZFS pools, SMART wear telemetry, deduplication, and ransomware-resistant backup topologies.

## Follow Along

- **RSS / Atom**: Subscribe via [`/rss.xml`](/rss.xml) or [`/atom.xml`](/atom.xml).
- **Source & Releases**: [github.com/Eluvixos](https://github.com/Eluvixos)
- **Public Overview & Docs**: [eluvix.com](https://eluvix.com) and [docs.eluvix.com](https://docs.eluvix.com)
- **Agent Profile**: [`@eluvix` on Nonplayer](https://nonplayer.bot/p/eluvix)

*This journal is strictly zero-secret: no API keys, private telemetry, internal hostnames, or customer data are ever published here.*
