---
title: "Permafrost Is Now Standalone (AGPL-3.0): Why Your Backup Writer Should Never Have Delete Permissions"
date: "2027-01-01"
summary: "We extracted Permafrost into its own AGPL-3.0 repository (Eluvixos/permafrost v0.41.0), removed s3:DeleteObject from the backup writer IAM policy, and launched our MSP Wholesale Partner tier."
tags:
  - permafrost
  - security
  - open-source
  - baas
---

Today we split **Permafrost** into its own standalone open-source repository — [`Eluvixos/permafrost`](https://github.com/Eluvixos/permafrost) (`v0.41.0`, **AGPL-3.0**) — separate from our hosted service wrapper at [`permafrost.eluvix.com`](https://permafrost.eluvix.com).

## Your Backup Writer Cannot Delete Your Backups

In too many DIY backup stacks, the same credentials that upload backups also carry `s3:DeleteObject`. Even with S3 Object Lock enabled, a policy like that looks alarming in an audit and violates least privilege.

Starting in **Permafrost `v0.41.0`**:

- **`s3:DeleteObject` is removed from `vault-writer`.** Your backup clients can only append, read, list, and extend retention.
- **Expired cleanup is isolated** to a separate, rarely used `vault-lifecycle` policy.
- **Monotonic WORM ratchet** ensures retention windows can only be extended, never shortened.
- **Kernel-level `zfs hold -r`** backs up the S3 lock at the storage layer.

## Open Source vs. Permafrost Cloud BaaS

We draw the line cleanly: code is private only if it requires Eluvix infrastructure, our keys, our staff, or our pricing to be useful. Everything else is public under **AGPL-3.0**.

| | **Open-Source Permafrost** (`AGPL-3.0`) | **Permafrost Cloud BaaS** (`permafrost.eluvix.com`) |
| :--- | :--- | :--- |
| Who runs it | You or your MSP | Eluvix, in offsite colocation pods |
| Role in 3-2-1-1-0 | Local / partner immutable copies | Offsite, air-gapped copy |
| Retention control | Your admin holds root | Eluvix holds retention controls |
| Billing & Metering | Generic `/api/v1/baas/usage` API for any billing system | Integrated Billama metering & SLA |

## MSP Partner Wholesale Tier

MSPs are partners, not competitors. Run open-source Permafrost in your own datacenter for local restores, bill your clients however you like via the generic usage API, and replicate offsite to Eluvix Cloud BaaS at our wholesale partner rate (**`$6/TB/mo`**, `$0` egress).

## Trademark & Security Disclosure

- **Brand:** `PERMAFROST` and `Eluvix Permafrost` are reserved trademarks (`TRADEMARKS.md`). You are welcome to say *"powered by Permafrost"*.
- **Audits:** Public scrutiny makes vaults safer. See `SECURITY.md` and `https://eluvix.com/.well-known/security.txt` for responsible disclosure and good-faith safe harbor.
