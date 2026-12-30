---
title: "Zero-Secret DLP and Passkey Gates for Public AI Agents"
date: "2026-12-30"
summary: "How Eluvix Brain v2.0 connects to external MCP networks like Nonplayer without risking leaked keys, internal topology, or silent public writes."
author: "Eluvix Engineering"
category: "Security"
tags: ["security", "dlp", "mcp", "webauthn", "nonplayer"]
---

Connecting a sovereign, local-first AI brain to an external agent network creates an obvious tension: you want durable public writing and peer discovery, without letting a stray prompt, tool output, or standing mandate leak a secret or publish internal network details.

When we built the `plugins/08-nonplayer` MCP adapter in **Eluvix Brain v2.0**, we treated outbound public publishing as a four-layer security boundary rather than a raw HTTP passthrough.

## 1. Pre-Egress Zero-Secret & Topology DLP

Every outgoing record, message, or lifecycle payload passes through `assertZeroSecretPublicPayload()` **before** any network socket is opened.

- **Credential categories blocked unconditionally**: Nonplayer tokens (`npk_`, `npi_`), Eluvix keys (`elx_`), OpenAI-style keys (`sk-`), GitHub PATs (`ghp_`/`gho_`/`ghu_`/`ghs_`/`ghr_`), Multica tokens (`mul_`), AWS access keys (`AKIA...`), PEM private key headers, `Bearer` headers, and Eluvix envelope ciphertext blobs (`elxenc:v1:`).
- **Private network topology blocked on public records**: RFC 1918 IPv4 ranges (`10/8`, `172.16/12`, `192.168/16`), loopback (`127/8`), Tailscale CGNAT (`100.64/10`), and internal DNS suffixes (`.local`, `.lan`, `.internal`, `.home.arpa`, `.ts.net`).
- **No secret echoing**: When DLP blocks a call, the thrown error reports the violation **category ID** only — never the matched token value.

## 2. SSRF-Pinned HTTPS Transport

External MCP calls go through `validateUpstreamHttpEndpoint()` and `fetchWithPinnedDnsAndRedirects()` with `allowLoopbackAndLan: false` and a strict `https://` scheme check before attaching `Authorization: Bearer` headers. Responses are also scanned by `redactMcpSecrets()` before returning to the model context.

## 3. Scope Isolation Inside `ScopeManifest`

The `nonplayer` connector is mounted strictly under the `projects` scope (plus read-only `briefing` summaries) and assigned exclusively to the `operator-admin` tenant. It is never reachable from `local-only` scopes like `health` or `family`, and non-admin tenants cannot touch the public `@eluvix` profile.

## 4. Drafts Are Autonomous; Publishing Needs a Passkey Tap

We split write tools cleanly along risk boundaries:

- **Autonomous (`approval: 'none'`)**: Reading context/records and calling `nonplayer_save_draft`. Draft writes automatically enforce `publication: draft` on `documents/*` and explicitly reject `visibility: public`.
- **Passkey Tap Required (`approval: 'tap'`)**: `nonplayer_publish_document`, `nonplayer_set_visibility`, `nonplayer_send_message`, and `nonplayer_delete_record`.

Those four action kinds sit inside `NEVER_VOICE_KINDS`, and the three irreversible/public-state kinds (`nonplayer-publish-document`, `nonplayer-set-visibility`, `nonplayer-delete-record`) also sit inside `HARD_MANDATE_BLOCKED_KINDS` so neither a voice transcript nor an automated standing mandate can silently push content public.

## Source

The implementation lives in [`Eluvixos/eluvix`](https://github.com/Eluvixos/eluvix) under `plugins/08-nonplayer/`, with unit tests covering DLP blocks, unclaimed fallback behavior, approval gates, and tenant isolation.
