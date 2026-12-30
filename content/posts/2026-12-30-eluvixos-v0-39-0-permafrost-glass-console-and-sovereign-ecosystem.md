---
title: "EluvixOS v0.39.0: Permafrost Glass Console, Fleet Attestation & Sovereign Ecosystem"
date: "2026-12-30"
summary: "Introducing EluvixOS v0.39.0 — consolidating the zero-privilege Permafrost :8443 Glass Console, monotonic WORM retention ratchets, Fleet Central pinned-TLS attestation, new storage/guest plugins, Node.js 24 LTS, Tri-BOM signing, and the launch of blog.eluvix.com."
author: "Eluvix Engineering"
category: "Release"
tags: ["eluvixos", "permafrost", "release", "security", "zfs"]
featured: true
---

**EluvixOS `v0.39.0`** is a minor feature milestone consolidating the **Eluvix Permafrost** immutable backup suite, new storage/guest/operator plugins, sovereign runtime & supply-chain provenance, and our new public engineering presence across `eluvix.com` and `blog.eluvix.com`.

Release artifacts, SHA-256 checksums, detached signatures, and Tri-BOM bundles are published on [GitHub Releases (`v0.39.0`)](https://github.com/Eluvixos/eluvixos/releases/tag/v0.39.0) and the [EluvixOS Releases Portal](https://eluvix.com/releases/).

## Eluvix Permafrost (`vault` Edition) GA

The immutable WORM backup edition now ships with a complete operator control plane designed to keep S3 and PBS admin credentials completely out of the web tier.

- **Zero-privilege Glass Console (`:8443`)**: `axonwall-vault-ui.service` is a pure-Go stdlib HTTPS console running as `User=axonwall-vault` with an empty `CapabilityBoundingSet` and zero S3/PBS admin secrets in memory. It serves `8h` `__Host-permafrost_sess` sessions, turnkey Day-0 client bootstrap snippets (Proxmox VE, TrueNAS, PBS 4.2+, Kopia/Restic, and Fleet), and one-way Day-0 secret sealing.
- **Monotonic WORM retention ratchet**: `axonwall-vault-ratchet` (driven by a systemd `.path` queue) enforces strictly upward `1–3650d` `COMPLIANCE` retention. Attempts to shorten retention fail closed with `MONOTONIC_VIOLATION` (`HTTP 409`). Approved increases sync atomically across S3 Object Lock, `/etc/eluvixos/vault.env`, embedded PBS `--keep-daily`, and `/var/lib/eluvixos/vault/status.json`.
- **Dual-plane Vault firewall**: `axonwall-vault-firewall` isolates Management & Attestation (`:22`, `:8443` via `VAULT_MGMT_SUBNETS`) from Backup Ingest (`:8333` S3, `:8007` PBS via `VAULT_INGEST_SUBNETS`), explicitly flushing the opposite address-family set empty so dual-stack traffic cannot bypass single-family VLAN locks.
- **Fleet Central pinned-TLS attestation**: `/api/v1/fleet/immutable-vaults` and `/poll` verify leaf TLS SHA-256 fingerprints with SSRF/DNS-rebinding guards, masked token hints, and multi-tenant org/site scoping inside the `ImmutableVaultFleetPanel` on `/fleet` and `/compute/backups`.

See [Eluvix Permafrost](https://eluvix.com/permafrost/) and the [Vault Operator Guide](https://eluvix.com/docs/vault-operator-guide/) for deployment topology and Day-0 bootstrap commands.

## Storage, Guest & Operator Plugins

- **`qemu-guest-agent`**: Wired across `Eluvixos/plugins`, `@eluvixos/lib`, and `eluvixd` for Proxmox VE, KVM/QEMU, and libvirt guests (`qemu-ga`, `fsfreeze` quiescing, IP/hostname reporting).
- **`smartmontools` (`/system/smart`)**: NVMe, SATA, SAS, and USB-SAT S.M.A.R.T. health monitor, wear-level inspector, `smartd` supervisor, and short/long self-test runner.
- **Interactive ZFS Pool Manager (`/system/zfs`)**: Dedicated pool inspection and management console paired with updated `eluvixd` ZFS engine handlers.
- **`fclones` (`v0.35.0`)**: Opt-in parallel duplicate file finder and deduplicator distributed as a SHA-256-verified static `linux-musl-x86_64` archive compatible with Debian, Alpine, and Arch.
- **`byobu` in `cli-workstation` (`v1.3.0`)**: Added across Debian, Alpine, and Arch alongside improved Plugin Store timeout guidance for long-running `apt` installs.
- **First-admin provisioning**: Interactive installer setup with optional GitHub SSH public key retrieval (`https://github.com/<username>.keys`) and embedded/external OpenLDAP or FreeIPA support.

## Sovereign Runtime & Supply-Chain Provenance

- **Node.js `24.24.0` LTS** standardized across CI, packaging, and appliances via `apt.eluvix.com`.
- **Commit-signed Tri-BOM attestation**: Automated CycloneDX 1.6 / SPDX 2.3 SBOM, AI-BOM, and NIST PQC Crypto-BOM bundles signed with keyless Sigstore Cosign OIDC on every release commit.
- **Hardened public security posture**: Published RFC 9116 `security.txt` and ASCII-armored PGP public key on [eluvix.com/security/](https://eluvix.com/security/).

## Upgrading

Standard appliances can upgrade directly from the Web Console (`/system/updates`) or via `axonwall-update` once the `v0.39.0` build artifacts finish publishing. Fresh ISO installations and `.deb` packages are linked on [eluvix.com/releases/](https://eluvix.com/releases/).
