# Recover PDM on a replacement host

Use a portable backup when the original Docker image may be unavailable. It
contains the existing PostgreSQL and object-storage backup plus the exact
application image. The application image is exported by ID, and restore
checks its identity before starting services. The recipient's OpenPGP key
protects the database, credentials, model files and application image during
transfer and storage.

These commands apply to the isolated local installation described in the
[operator reference](operations.md#backup-and-isolated-restore). They retain the
existing unencrypted backup format and restore commands. Portable restore
creates a fresh loopback installation with captured email and leaves the
worker stopped for review.

## Prepare the recovery materials

- Set up a recovery key with an encryption-capable OpenPGP subkey. Keep
  the private key and its passphrase recoverable separately from the
  backup destination. Only the exported public key belongs on the source.
- Compare the full recovery key fingerprint with a trusted copy before
  sealing. A filename or email address alone does not establish identity.
- Keep a copy of this source revision and the matching Compose template
  reachable independently of the original host. The portable bundle contains
  the exact application image, while PostgreSQL, RustFS and Mailpit are
  pulled by the template's pinned image references. Mirror those images
  separately if the replacement host cannot reach their registries.
- Use a replacement host with the same image platform and compatible Docker
  image store. Use Bun, Docker with Compose, GNU tar and GnuPG with
  `--recipient-file` support. The local rehearsal used Docker's containerd
  store and GnuPG 2.4. Docker must report the restored application image
  with the same ID that the source reported.
- Use a private local directory on a filesystem that supports hard links
  and has space for multiple copies of the database backup and application
  image. Seal uses private plaintext scratch files beside its output, and
  restore uses them beside its encrypted input. Both remove their temporary
  directories on ordinary completion or errors. After an interruption inspect
  any leftover `.pdm-*` staging directories before discarding them. Use
  encrypted local storage if your recovery materials require encryption at rest.

From the checked-out source, inspect the exported recipient key and build the
encrypted file:

```sh
gpg --show-keys --fingerprint RECOVERY_PUBLIC_KEY
bun scripts/pdm-backup.ts create STACK PRIVATE_DIRECTORY/pdm.tar
bun scripts/pdm-backup.ts seal PRIVATE_DIRECTORY/pdm.tar RECOVERY_PUBLIC_KEY \
  PRIVATE_DIRECTORY/pdm-portable.gpg
```

Creating the ordinary backup briefly stops the application, worker and storage
services. Sealing an existing backup uses its exact image ID and does not stop
services. The tool verifies the ordinary backup's payload hashes, exports the
image without tags, and writes a mode-0600 ciphertext only after encryption
finishes. An existing output name is refused.

Transfer only `pdm-portable.gpg` to your independent backup destination. Store
the lowercase SHA-256 printed by `seal` in a separately authenticated record,
such as a protected backup log. Recipient encryption protects confidentiality
but does not identify the sender. Use the recorded digest, not a digest from
the same untrusted channel as the encrypted file. Verify that the remote copy
matches before counting it as a backup. The original `pdm.tar` and its sidecar
remain private on the source, under your existing retention policy.

## Restore and verify

Copy the encrypted backup to a private local directory on the replacement
host. Use a private GnuPG home containing the recovery key. If the key is
passphrase protected, have its normal GnuPG agent or pinentry available and
unlock it as required by your local setup. Do not put the passphrase in command
arguments or environment variables.

Choose a new directory with a basename starting `voxelspy-pdm-restore-` and
five unused loopback ports, in application, database, object storage, inbox
and SMTP order. Run from the saved source checkout:

```sh
bun scripts/pdm-backup.ts restore-portable PRIVATE_DIRECTORY/pdm-portable.gpg \
  RECOVERY_GPG_HOME RECORDED_CIPHERTEXT_SHA256 \
  NEW_RESTORE_STACK APP_PORT DB_PORT STORAGE_PORT INBOX_PORT SMTP_PORT
```

The tool checks the known ciphertext digest before decryption, verifies
the nested backup and image archive, refuses existing target resources
and checks for a conflicting local image tag. It rejects occupied loopback ports
before opening the bundle. Choose an existing parent directory and a target
basename unique on the Docker host. The operator takes Compose settings from
the selected stack files so shell settings cannot replace its image or ports.
It loads the image only
when the exact ID is missing and assigns the manifest's retained image tag
only when needed. The ordinary restore workflow creates an isolated stack,
rewrites endpoints to its own services, and records source and target
identities in its private restore receipt.

Before accepting the exercise, compare the database against the backup,
verify authenticated revision and artifact downloads against retained
SHA-256 digests, and test that anonymous and unauthorized users cannot
read them. Check the worker is absent and other installations were
untouched. Document elapsed time, observed loss of recent writes and
subsequent operations that need separate authorization. Repair a failed
restore in a separately named target after inspecting the private
evidence. The operator will not overwrite an existing target.

A synthetic loopback rehearsal restored 15 public tables and 11 job and
migration tables with all row values preserved. Two revisions and one
artifact matched authenticated download digests, and all three refused
anonymous requests. A separate image-store check removed the synthetic
application image before loading it again. Wrong credentials, digest and target checks were also exercised. A second
rehearsal on the updated build verified all 26 tables again, authenticated
a source and artifact download, and preserved the exact requested ports and
image despite conflicting settings in the invoking shell. This work establishes a local portable
recovery path. A rehearsal with the owner's real destination, separate
hardware and a separately recovered key remains open.
