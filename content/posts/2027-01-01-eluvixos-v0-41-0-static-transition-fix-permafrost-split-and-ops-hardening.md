---
title: "EluvixOS v0.41.0: Standalone Permafrost, Live Static-IP Transition Fix, and ZFS/LDAP Hardening"
date: "2027-01-01"
summary: "EluvixOS v0.41.0 completes the extraction of Permafrost into its own AGPL-3.0 repository, fixes a real-world DHCP-to-static lease-expiry outage bug in eluvixd, and rolls up ZFS/LDAP operator tooling from v0.40.x."
author: "Eluvix Engineering"
category: "Releases"
tags: ["eluvixos", "release", "networking", "permafrost", "zfs", "ldap"]
featured: true
---

**EluvixOS `v0.41.0`** is now tagged and rolling out. This minor release completes the clean repository split for **Permafrost**, ships a critical live-apply networking fix in `eluvixd` caught in our own Oltorf datacenter, and consolidates the operator tooling improvements added across `v0.40.1`–`v0.40.4`.

## 1. Permafrost Is Now Its Own Repository (`Eluvixos/permafrost`)

Commit `b645d00d` removes 48 files (8,162 lines) of embedded vault code from `Eluvixos/eluvixos` — including `apps/eluvixos-vault-ui/`, `packaging/vault/`, `deploy/k8s/helm/permafrost-baas/`, `docs/PROXMOX_VAULT_QUICKSTART.md`, and `scripts/test-vault-proxmox.sh` — now living in [`Eluvixos/permafrost`](https://github.com/Eluvixos/permafrost) (`v0.41.0`, **AGPL-3.0**).

- `--edition vault` in `eluvixos` now depends directly on standalone `permafrost`.
- Commercial BaaS metering and plans stay cleanly isolated in `permafrost-cloud`.
- Backup writers no longer carry `s3:DeleteObject` — see the dedicated [Permafrost standalone announcement](/posts/2027-01-01-permafrost-open-source-baas-and-zero-delete-writers) for the IAM policy details.

## 2. Real-World Bug Fix: `dhcp` → `static` Same-IP Transitions (`4c5a03e8`)

During datacenter maintenance at Oltorf, switching two nodes from `type: dhcp` to `type: static` **keeping the same IP address** looked completely healthy right after `eluvixctl apply` — and then both nodes vanished ~2 hours later with `ARP INCOMPLETE`.

Here is what actually happened in `eluvixd`'s `applyBootInterfaces()`:

1. `stopDhcpClient()` calls `dhcpcd -4 -x <dev>` / `dhcpcd -x <dev>` to exit cleanly without sending a `DHCPRELEASE`. That preserves the address in the kernel — still tagged `scope global dynamic` with a finite `valid_lft` countdown.
2. `bootAddrMatches()` compared only the CIDR string (`fields[1] == wantCIDR`) and ignored the `dynamic` token.
3. Because the old DHCP address matched the target static CIDR, `eluvixd` **skipped `ip addr replace`**. With `dhcpcd` stopped and nothing renewing the lease, the kernel expired and deleted the IP when `valid_lft` hit zero.

**The fix in `v0.41.0`:**

- `bootAddrMatches()` in `apps/eluvixd/main.go` now rejects any `inet` line carrying the `dynamic` token.
- Live `dhcp` → `static` transitions on the same IP now **always** run `ip addr replace`, promoting the address to `valid_lft forever preferred_lft forever` immediately.
- Added regression coverage in `TestBatch9BootAddrMatchesExactPrefix` (`apps/eluvixd/main_bughunt_batch9_test.go`).

## 3. Highlights Since `v0.40.0`

If you are upgrading directly from `v0.40.0`, `v0.41.0` also includes everything shipped in `v0.40.1`–`v0.40.4`:

- **ZFS alerting (`v0.40.2`):** `zfs-zed` is now installed alongside `zfsutils-linux` and managed as `zfs-zed.service` in `core-nas`.
- **Opt-in `zfs-tools` extension (`v0.40.3`):** Adds `sanoid`/`syncoid`/`findoid`, `mbuffer`, `pv`, `lzop`, and `zstd` for snapshot lifecycle management and fast replication.
- **Extended diagnostics (`v0.40.3`–`v0.40.4`):** Added `ncdu` and threaded `gdu` to `cli-diagnostics-nastymap`.
- **LDAP SSH key fix (`v0.40.4`):** Automatically adds the `ldapPublicKey` objectClass when modifying users with `sshPublicKey` hits Object Class Violation (`65`).
- **Sovereign AI probe (`v0.40.1`):** `eluvix-provider-agent` probes local `LastKV :8008` workers and advertises `lastkv-1l/ctx-256k`.
- **Dependencies & CI (`#55`, `#56`, `#57`):** Updated `softprops/action-gh-release`, the `axonwall-analytics` Helm chart action group, and npm dependencies.

## 4. Operator Upgrade Notes

- **Verify static lifetimes after switching from DHCP (pre-`v0.41.0` nodes):** Run `ip -4 addr show dev <iface>` and confirm `valid_lft forever preferred_lft forever`. If you still see `dynamic` and a ticking `valid_lft`, run `sudo ip addr replace <IP>/<CIDR> dev <iface>`.
- **Older `set_crowdsec_blacklists` nft sets:** If an upgraded host rejects `eluvixctl apply` with `Error: existing set lacks interval flag`, replace the empty legacy set in `table inet axonwall` so both IPv4 and IPv6 sets include `flags interval, timeout`:
  ```bash
  sudo nft -f - <<'NFT'
  delete set inet axonwall set_crowdsec_blacklists
  add set inet axonwall set_crowdsec_blacklists { type ipv4_addr; flags interval, timeout; }
  add set inet axonwall set_crowdsec_blacklists_v6 { type ipv6_addr; flags interval, timeout; }
  NFT
  ```
- **Verify `k3s.service` boot state:** On K3s nodes, confirm `sudo systemctl is-enabled k3s` returns `enabled` before rebooting so the node rejoins automatically after maintenance.
