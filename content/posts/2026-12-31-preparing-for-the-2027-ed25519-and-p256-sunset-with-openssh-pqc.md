---
title: "Preparing Your SSH Fleet for the 2027 Ed25519 & P-256 Sunset (OpenSSH 10.7 + Hybrid ML-DSA)"
date: "2026-12-31"
summary: "Why NIST's December 2026 transition timeline and OpenSSH 10.7 move default SSH keys off standalone Ed25519, common upgrade pitfalls, and a capability-aware refresh_keys.sh script for zero-lockout fleet migration."
author: "Eluvix Engineering"
category: "Security"
tags: ["security", "pqc", "openssh", "cryptography", "nist", "eluvixos"]
featured: true
---

If your SSH automation still defaults to `ssh-keygen -t ed25519`, 2027 is the year to migrate before deadlines catch up with your fleet.

Following the [NIST Accelerated Cryptographic Algorithm Transition Timelines](https://csrc.nist.gov/News/2026/accelerating-cryptographic-algorithm-transition) (December 30, 2026) and the [USG Five-Agency Follow-Up Joint Statement on Post-Quantum Cryptography](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4687735/usg-follow-up-joint-statement-on-post-quantum-cryptography/), **standalone Ed25519, X25519, and P-256** are on a firm sunset path. **OpenSSH 10.7** (released December 28, 2026) reflects that shift directly by moving `ssh-keygen`'s default away from `id_ed25519` to **ECDSA NIST P-384** while promoting composite post-quantum keys.

Below is the practical transition timeline, the three-tier key strategy we use across EluvixOS and mixed Linux fleets, upgrade pitfalls to avoid, and a hardened, capability-aware `refresh_keys.sh` helper you can run today without locking yourself out.

## 1. Key Deadlines on the 2027 Horizon

| Target Date | Milestone | What Changes for Operators |
| :--- | :--- | :--- |
| **Jan 6–15, 2027** | Public ACME & CA P-256 cutoffs | Automated ACME resolvers should request `EC384` (`secp384r1`) certificates instead of P-256. |
| **Feb 23 & Mar 15, 2027** | OS & browser P-256 CA distrust | Root/issuer chains containing P-256 CA keys lose public trust across Windows and major browsers. |
| **Jun 30, 2027** | Critical infrastructure cutover | Recommended internal target to rotate admin SSH keys, internal CAs, and artifact/Git signing keys off standalone Ed25519 and P-256. |
| **Dec 31, 2027** | **Standalone Ed25519 & P-256 cutoff** | Last permitted day under NIST guidance to create standalone signatures or key exchanges on `<384`-bit curves (`Ed25519`, `X25519`, `P-256`). Post-2027 usage is restricted to approved PQC hybrids or verifying pre-2028 signatures. |
| **Dec 31, 2028** | Classical bridge deprecation | `ECDSA P-384`, `P-521`, and `RSA-2048+` enter deprecation (planned disallowance after Dec 31, 2032). Moving directly to hybrid `ML-DSA` keys where supported avoids a second migration later. |

## 2. A Three-Tier SSH Key Strategy (Avoid Rework in 2029)

Not every endpoint upgrades to OpenSSH 10.7 on the same day. Rather than forcing a single key type everywhere, split keys by endpoint capability:

- **Tier A — Composite Post-Quantum Hybrids (OpenSSH `10.6+` / `10.7+`):**
  - `mldsa87-p384` (`ssh-mldsa87-p384`, OpenSSH `10.7+`): Combines ML-DSA-87 with ECDSA P-384 for NIST Category 5 margin and no 2029 rework.
  - `mldsa44-ed25519` (`ssh-mldsa44-ed25519`, OpenSSH `10.6+`): Combines ML-DSA-44 with Ed25519 — permitted past 2027 under the NIST hybrid rule when both ends are on `10.6+` before upgrading to `10.7+`.
- **Tier B — `ECDSA P-384` Classical Bridge (`ssh-keygen -t ecdsa -b 384`):**
  - Broadly compatible with Git hosting services (GitHub SSH auth), storage appliances, and LTS cloud instances still shipping OpenSSH `9.x`.
- **Tier C — Hardware FIDO2 `ecdsa384-sk` (Opt-In):**
  - Resident, user-verified hardware keys (`-O resident -O verify-required`) for privileged admin access, provided your security key firmware supports `ES384` / P-384.

## 3. Hard-Won Pitfalls Before You Upgrade or Generate Keys

1. **OpenSSH `10.6` vs. `10.7` algorithm skew:** A script that blindly runs `ssh-keygen -t mldsa87-p384` under `set -e` will abort on an OpenSSH `10.6` workstation. Always probe `ssh -Q key` first and skip cleanly with an upgrade hint.
2. **Broken multiline `-C` comments:** Wrapping a `-C "user@host-pq-2027"` argument across lines embeds a literal newline inside the `.pub` file, which silently corrupts `authorized_keys` parsing and CI secret imports. Sanitize comments and verify every `.pub` file is exactly one line (`wc -l`).
3. **Accidentally overwriting active keys:** Key-refresh scripts should be idempotent by default — skip existing key paths, print their `ssh-keygen -lf` fingerprint, and require an explicit `--force` flag to overwrite. Keep `umask 077` active and `chmod 700 ~/.ssh`.
4. **Blocking on hardware FIDO2 touches:** Keep `ecdsa384-sk` behind an explicit `--with-fido` flag so automated or headless runs do not hang waiting for a token that isn't plugged in.
5. **Two OpenSSH `10.7` behavioral breaking changes:**
   - **Drain multiplexed `ControlMaster` sockets before upgrading:** OpenSSH `10.7` changed `%C` and `%j` `ControlPath` hashing. Close active sockets first so sessions don't hang or mismatch:
     ```bash
     for sock in ~/.ssh/ctl/* ~/.ssh/master-*; do
       [ -S "$sock" ] && ssh -S "$sock" -O exit dummy 2>/dev/null || rm -f "$sock"
     done
     ```
   - **Stop using `scp host:/proc/...`:** OpenSSH `10.7` blocks SFTP reads of Linux `procfs` files (even as `root`), and `scp` defaults to SFTP. Replace `scp` reads in health-check scripts with streamed commands:
     ```bash
     ssh root@example-node 'cat /proc/spl/kstat/zfs/arcstats' > arcstats.txt
     ```

## 4. The Hardened `refresh_keys.sh` Script

This drop-in script fixes all of the pitfalls above. It supports `--dry-run`, `--ssh-dir`, `--comment-prefix`, `--with-fido`, `--non-interactive`, and `--force`, probes `ssh -Q key` dynamically, verifies single-line `.pub` outputs, and prints a ready-to-paste `~/.ssh/config` block:

```bash
#!/usr/bin/env bash
# Generate tiered SSH keys for the 2027 NIST Ed25519 / P-256 transition.
#
# Dynamically probes `ssh -Q key` so mixed OpenSSH 9.x / 10.6 / 10.7+ fleets
# never fail on unsupported algorithms, preserves existing keys unless --force
# is passed, enforces single-line .pub comments, and keeps FIDO2 opt-in.

set -euo pipefail
umask 077

SSH_DIR="${HOME}/.ssh"
HOST_SHORT="$(hostname -s 2>/dev/null || hostname)"
COMMENT_PREFIX="${USER:-operator}@${HOST_SHORT}"
WITH_FIDO=0
NON_INTERACTIVE=0
FORCE=0
DRY_RUN=0

usage() {
  cat <<'EOF'
Usage: refresh_keys.sh [OPTIONS]

Generate tiered post-quantum / P-384 SSH keys safely and idempotently.

Options:
  --ssh-dir <dir>         Target SSH directory (default: ~/.ssh)
  --comment-prefix <str>  Key comment prefix (default: <user>@<hostname>)
  --with-fido             Also generate Tier C hardware FIDO2 ecdsa384-sk key
  --non-interactive       Pass -N "" (empty passphrase; for automation/tests)
  --force                 Overwrite existing target key files
  --dry-run               Print actions without creating or modifying files
  -h, --help              Show this help message
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --ssh-dir)
      [[ $# -ge 2 ]] || { echo "Error: --ssh-dir requires a value" >&2; exit 2; }
      SSH_DIR="$2"
      shift 2
      ;;
    --comment-prefix)
      [[ $# -ge 2 ]] || { echo "Error: --comment-prefix requires a value" >&2; exit 2; }
      COMMENT_PREFIX="$2"
      shift 2
      ;;
    --with-fido)
      WITH_FIDO=1
      shift
      ;;
    --non-interactive)
      NON_INTERACTIVE=1
      shift
      ;;
    --force)
      FORCE=1
      shift
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Error: unknown option: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

# Sanitize comment prefix so .pub files are guaranteed single-line.
COMMENT_PREFIX="$(printf '%s' "$COMMENT_PREFIX" | tr -d '\r\n' | tr -s '[:space:]' '-')"
COMMENT_PREFIX="${COMMENT_PREFIX#-}"
COMMENT_PREFIX="${COMMENT_PREFIX%-}"
if [[ -z "$COMMENT_PREFIX" ]]; then
  echo "Error: --comment-prefix cannot be empty after sanitization" >&2
  exit 2
fi

if ! command -v ssh >/dev/null 2>&1 || ! command -v ssh-keygen >/dev/null 2>&1; then
  echo "Error: ssh and ssh-keygen must be installed and on PATH" >&2
  exit 1
fi

SSH_VERSION="$(ssh -V 2>&1 || true)"
SUPPORTED_KEYS="$(ssh -Q key 2>/dev/null || true)"

supports_key_type() {
  local algo="$1"
  grep -Fxq "$algo" <<< "$SUPPORTED_KEYS"
}

GENERATED_PUBS=()
PRESENT_PUBS=()

ensure_ssh_dir() {
  if [[ "$DRY_RUN" -eq 1 ]]; then
    echo "[dry-run] mkdir -p \"$SSH_DIR\" && chmod 700 \"$SSH_DIR\""
    return 0
  fi
  mkdir -p "$SSH_DIR"
  chmod 700 "$SSH_DIR"
}

generate_key() {
  local tier="$1"
  local q_algo="$2"
  local key_type="$3"
  local filename="$4"
  local comment="$5"
  local upgrade_note="$6"
  shift 6
  local extra_args=("$@")

  local key_path="${SSH_DIR}/${filename}"
  local pub_path="${key_path}.pub"

  if ! supports_key_type "$q_algo"; then
    echo "[skip] ${tier}: '${q_algo}' not supported by local client (${SSH_VERSION}). ${upgrade_note}"
    return 0
  fi

  if [[ -e "$key_path" || -e "$pub_path" ]] && [[ "$FORCE" -ne 1 ]]; then
    echo "[keep] ${tier}: ${key_path} already exists (pass --force to overwrite)"
    if [[ -f "$pub_path" ]]; then
      PRESENT_PUBS+=("$pub_path")
      ssh-keygen -lf "$pub_path"
    fi
    return 0
  fi

  local cmd=(ssh-keygen -t "$key_type")
  if [[ ${#extra_args[@]} -gt 0 ]]; then
    cmd+=("${extra_args[@]}")
  fi
  cmd+=(-f "$key_path" -C "$comment")
  if [[ "$NON_INTERACTIVE" -eq 1 ]]; then
    cmd+=(-N "")
  fi

  if [[ "$DRY_RUN" -eq 1 ]]; then
    if [[ "$FORCE" -eq 1 && ( -e "$key_path" || -e "$pub_path" ) ]]; then
      echo "[dry-run] overwrite ${key_path} (${tier})"
    fi
    echo "[dry-run] ${cmd[*]}"
    return 0
  fi

  if [[ "$FORCE" -eq 1 ]]; then
    rm -f "$key_path" "$pub_path"
  fi

  echo "[gen]  ${tier}: generating ${key_path} (${q_algo})"
  "${cmd[@]}"
  GENERATED_PUBS+=("$pub_path")
  PRESENT_PUBS+=("$pub_path")
}

echo "OpenSSH client: ${SSH_VERSION}"
echo "Target directory: ${SSH_DIR}"
echo "Comment prefix: ${COMMENT_PREFIX}"
echo

ensure_ssh_dir

# Tier A1: Full OpenSSH 10.7+ fleet (Composite ML-DSA-87 + ECDSA P-384, NIST Category 5 margin).
generate_key \
  "Tier A1 (PQ composite)" \
  "ssh-mldsa87-p384" \
  "mldsa87-p384" \
  "id_mldsa87_p384" \
  "${COMMENT_PREFIX}-pq-2027" \
  "Upgrade to OpenSSH 10.7+ to generate ML-DSA-87 + P-384 keys."

# Tier A2: OpenSSH 10.6+ hosts (Composite ML-DSA-44 + Ed25519; permitted post-2027 under NIST hybrid rule).
generate_key \
  "Tier A2 (hybrid PQ)" \
  "ssh-mldsa44-ed25519" \
  "mldsa44-ed25519" \
  "id_mldsa44_ed25519" \
  "${COMMENT_PREFIX}-hybrid-2027" \
  "Upgrade to OpenSSH 10.6+ to generate ML-DSA-44 + Ed25519 hybrid keys."

# Tier B: Mixed / external endpoints (GitHub SSH auth, storage appliances, LTS cloud nodes).
generate_key \
  "Tier B (P-384 bridge)" \
  "ecdsa-sha2-nistp384" \
  "ecdsa" \
  "id_ecdsa_p384" \
  "${COMMENT_PREFIX}-p384-2027" \
  "ECDSA P-384 is required for the >=384-bit classical bridge." \
  -b 384

# Tier C: Hardware FIDO2 security keys (opt-in; requires ES384 / P-384 firmware support).
if [[ "$WITH_FIDO" -eq 1 ]]; then
  generate_key \
    "Tier C (FIDO2 P-384)" \
    "sk-ecdsa-sha2-nistp384@openssh.com" \
    "ecdsa384-sk" \
    "id_ecdsa384_sk" \
    "${COMMENT_PREFIX}-fido-p384" \
    "Upgrade OpenSSH and confirm your FIDO2 token supports ES384 (P-384)." \
    -O resident -O verify-required
else
  echo "[skip] Tier C (FIDO2 P-384): pass --with-fido with an ES384 security key attached."
fi

if [[ "$DRY_RUN" -eq 0 && ${#GENERATED_PUBS[@]} -gt 0 ]]; then
  echo
  echo "=== Generated Key Verification ==="
  for pub in "${GENERATED_PUBS[@]}"; do
    lines="$(wc -l < "$pub" | tr -d ' ')"
    if [[ "$lines" -ne 1 ]]; then
      echo "Error: expected single-line public key in ${pub}, got ${lines} lines" >&2
      exit 1
    fi
    ssh-keygen -lf "$pub"
  done
fi

cat <<EOF

=== Recommended ~/.ssh/config Priority Block (Dual-Key Rollout) ===
Host *
  # Prefer composite PQ keys first, P-384 bridge next, legacy Ed25519 last until removed.
  IdentityFile ~/.ssh/id_mldsa87_p384
  IdentityFile ~/.ssh/id_mldsa44_ed25519
  IdentityFile ~/.ssh/id_ecdsa_p384
  IdentityFile ~/.ssh/id_ed25519
  IdentitiesOnly yes
EOF
```

Preview your exact actions before touching `~/.ssh`:

```bash
chmod +x refresh_keys.sh
./refresh_keys.sh --dry-run
./refresh_keys.sh
```

## 5. Zero-Lockout Dual-Key Rollout

### Client Priority (`~/.ssh/config`)

Offer your strongest key first while keeping `id_ed25519` last during the transition window so older hosts keep connecting until they are upgraded:

```sshconfig
Host *
  IdentityFile ~/.ssh/id_mldsa87_p384
  IdentityFile ~/.ssh/id_mldsa44_ed25519
  IdentityFile ~/.ssh/id_ecdsa_p384
  IdentityFile ~/.ssh/id_ed25519
  IdentitiesOnly yes
```

### Server Stage 1 Drop-In (`/etc/ssh/sshd_config.d/10-pqc-transition.conf`)

On Linux nodes running OpenSSH `10.7+`, serve composite, P-384, and legacy Ed25519 host keys concurrently during Stage 1, and prefer post-quantum hybrid key exchange:

```bash
sudo ssh-keygen -t mldsa87-p384 -f /etc/ssh/ssh_host_mldsa87_p384_key -N ""
sudo ssh-keygen -t ecdsa -b 384 -f /etc/ssh/ssh_host_ecdsa_p384_key -N ""

sudo tee /etc/ssh/sshd_config.d/10-pqc-transition.conf >/dev/null <<'EOF'
# Post-quantum hybrid KEX first; >=384-bit ECDH bridge second
KexAlgorithms mlkem768x25519-sha256,sntrup761x25519-sha512,ecdh-sha2-nistp384,ecdh-sha2-nistp521

# Stage 1 HostKeys: prefer PQ composite, then P-384, keep Ed25519 during rollout
HostKey /etc/ssh/ssh_host_mldsa87_p384_key
HostKey /etc/ssh/ssh_host_ecdsa_p384_key
HostKey /etc/ssh/ssh_host_ed25519_key

HostKeyAlgorithms ssh-mldsa87-p384,ssh-mldsa44-ed25519,ecdsa-sha2-nistp384,rsa-sha2-512,ssh-ed25519
PubkeyAcceptedAlgorithms ssh-mldsa87-p384,ssh-mldsa87-p384-cert-v01@openssh.com,ssh-mldsa44-ed25519,ecdsa-sha2-nistp384,ecdsa-sha2-nistp384-cert-v01@openssh.com,sk-ecdsa-sha2-nistp384@openssh.com,rsa-sha2-512,ssh-ed25519

WarnWeakCrypto yes
EOF

sudo sshd -t && sudo systemctl reload sshd
```

Always validate syntax with `sudo sshd -t` and test a login from a **second terminal** before closing your active session. Once your fleet and CI runners verify against the new keys, remove `ssh-ed25519` from `authorized_keys`, `HostKey`, `HostKeyAlgorithms`, and `PubkeyAcceptedAlgorithms` in Stage 2.

### Don't Forget WireGuard Peers

SSH isn't the only `25519` surface. WireGuard's `Noise_IK` handshake uses `X25519`. Setting a unique 256-bit `PresharedKey` (`wg genpsk`) on every peer immediately hardens tunnels against harvest-now, decrypt-later packet capture without dropping live connections.
