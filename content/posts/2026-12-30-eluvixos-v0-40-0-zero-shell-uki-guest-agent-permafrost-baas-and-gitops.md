---
title: "EluvixOS v0.40.0: Zero-Shell QEMU Guest Agent for Edge UKIs, Permafrost BaaS & Rootless GitOps"
date: "2026-12-30"
summary: "How we embedded a 100% pure-Go Zero-Shell QEMU Guest Agent inside 8 MB UEFI Unified Kernel Images, launched Permafrost Dual-Mode BaaS (permafrost.eluvix.com), fixed static-LAN default gateway emission, and deployed rootless BuildKit + ArgoCD GitOps across kaus."
author: "Eluvix Engineering"
category: "Release"
tags: ["eluvixos", "axonwall", "uki", "qemu-guest-agent", "permafrost", "gitops", "release"]
featured: true
---

**EluvixOS `v0.40.0`** (paired with **Axonwall Edge UKI `v0.31.0`**) solves a long-standing virtualization tradeoff: **how do you give Proxmox VE, KVM, and libvirt full QEMU Guest Agent telemetry and snapshot quiescing inside a Zero-Shell Unified Kernel Image that has no `/bin/sh`, no `glibc`, and no `udev`?**

Release artifacts, SHA-256 checksums, detached RSA-4096 signatures, and re-signed Edge UKIs are published on [GitHub Releases (`v0.40.0`)](https://github.com/Eluvixos/eluvixos/releases/tag/v0.40.0) and the [EluvixOS Releases Portal](https://eluvix.com/releases/).

## Zero-Shell QEMU Guest Agent on Edge UKIs (`v0.31.0`)

Standard `qemu-ga` links against `glib`, `glibc`, and relies on `udev` symlinks under `/dev/virtio-ports/`. Worse, exposing `guest-exec` and `guest-file-write` over the hypervisor channel undermines the zero-Living-off-the-Land security boundary of an Edge NGFW.

Instead, `sku-vm-virtio` already compiles `CONFIG_VIRTIO=y`, `CONFIG_VIRTIO_PCI=y`, and `CONFIG_VIRTIO_CONSOLE=y` directly into the monolithic Linux `6.12.15` kernel. So we built a **100% pure-Go (`CGO_ENABLED=0`) QGA engine** directly inside Axonwall's PID 1 (`/init`):

- **Zero-`udev` port discovery**: Scans `/sys/class/virtio-ports/*/name` for `org.qemu.guest_agent.0`, opens `/dev/vportNpM`, and maintains the `/dev/virtio-ports/org.qemu.guest_agent.0` symlink automatically. On bare-metal SKUs without virtio-serial, the supervisor stays quietly idle with zero error logs.
- **QMP/QGA JSON-RPC parity**: Implements `0xFF` sentinel framing, `guest-sync-delimited`, `guest-sync`, `guest-ping`, `guest-info`, `guest-get-host-name`, `guest-get-osinfo`, `guest-network-get-interfaces` (with live MACs, CIDRs, and sysfs RX/TX counters), `guest-get-time`, `guest-get-timezone`, `guest-get-users`, `guest-get-fsinfo`, `guest-fsfreeze-{status,freeze,thaw}` (with a 60-second auto-thaw watchdog), and `guest-shutdown`.
- **Fail-closed Zero-Shell hardening**: `guest-exec`, `guest-exec-status`, `guest-file-*`, and `guest-set-user-password` are advertised as `enabled: false` in `guest-info` and rejected with QMP `CommandDisabled`.
- **Live Hub telemetry**: Exposes `qga.active`, `qga.device`, and `qga.requestsHandled` on `/api/v1/status` and reports the `qemu-guest-agent` capability in `TELEMETRY_REPORT`.
- **Dual-key `kexec` continuity**: `KexecEngine` now verifies detached RSA signatures against both the primary anchor and `release-signing.d/*.pub`, and `build-edge-uki.sh` embeds both Axonwall and EluvixOS Secure Boot certificates in `CONFIG_SYSTEM_TRUSTED_KEYS` for zero-downtime `kexec_file_load(2)` transitions.

See the [Edge UKI NGFW docs](https://eluvix.com/docs/edge-uki-ngfw/) and [KVM/LXC Hypervisor docs](https://eluvix.com/docs/kvm-lxc-hypervisor/) for complete command tables and verification steps.

## Deterministic Static-LAN Default Gateways

Single-NIC appliances without a `wan` interface (such as `k3s-storage` and `vault` nodes) previously relied on `eluvixd` runtime route programming because `sanitizeEtcNetworkInterfaces()` only wrote `gateway` lines on `role: wan` interfaces in `/etc/network/interfaces`. In `v0.40.0`, `eluvixd` reuses `allowStaticBootDefaultRoute()` when generating `/etc/network/interfaces`, ensuring static single-NIC LAN hosts boot deterministically with their default gateway intact even when DHCP is unreliable or disabled.

## Permafrost Dual-Mode BaaS (`permafrost.eluvix.com`)

Our immutable backup suite now powers both air-gapped on-prem Permafrost vaults and multi-tenant hosted Backup-as-a-Service at [permafrost.eluvix.com](https://permafrost.eluvix.com/), integrating:

- **FreeIPA identity** for unified SSO across Eluvix services.
- **Billama billing & metering** for capacity-based hosted vault subscriptions.
- **Zero-privilege Glass Console (`:8443`)** with monotonic `COMPLIANCE` WORM retention ratchets.

## In-Cluster Rootless BuildKit & ArgoCD GitOps

Across the `kaus` K3s cluster, all 23 Helm charts are consolidated under GitOps management via ArgoCD App-of-Apps (`kaus-root`) paired with an in-cluster rootless BuildKit daemon (`moby/buildkit:v0.18.2-rootless`) and automated 5-minute repository sync — eliminating privileged container builds and keeping deployments continuously reconciled.

## Upgrading

Upgrade existing appliances via `axonwall-update` or the Web Console (`/system/updates`) once the `v0.40.0` release builds finish publishing. Edge UKIs can be upgraded in place with zero BIOS POST via signed `POST /api/v1/fleet/kexec` (`persistEsp: true`).
