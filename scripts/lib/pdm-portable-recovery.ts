import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { copyFile, link, mkdtemp, open, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const names = ['backup.tar', 'application.tar', 'portable-manifest.json'] as const
const sha256 = /^[a-f0-9]{64}$/u

interface BackupIdentity {
  appImageId: string
  retainedImage: string
}

type BackupVerifier = (bundle: string, destination: string) => Promise<BackupIdentity>

interface PortableManifest {
  schemaVersion: 1
  kind: 'voxelspy-pdm-portable'
  appImageId: string
  backupSha256: string
  imageSha256: string
}

export async function backupDigest(file: string) {
  const digest = createHash('sha256')
  for await (const bytes of createReadStream(file)) digest.update(bytes)
  return digest.digest('hex')
}

/** Stream potentially large archives; bound the few text results we parse. */
async function command(
  executable: string,
  args: string[],
  { input, output, allowMissing }: { input?: string; output?: string; allowMissing?: boolean } = {},
): Promise<string | undefined> {
  const source = input ? await open(input, 'r') : undefined
  try {
    const destination = output ? await open(output, 'wx', 0o600) : undefined
    try {
      return await new Promise<string | undefined>((resolve, reject) => {
        const child = spawn(executable, args, {
          stdio: [source?.fd ?? 'ignore', destination?.fd ?? 'pipe', 'ignore'],
        })
        let stdout = ''
        child.stdout?.setEncoding('utf8').on('data', (chunk: string) => {
          stdout += chunk
          if (stdout.length > 8 * 1024 * 1024) {
            child.kill()
            reject(new Error(`${executable} returned excessive metadata.`))
          }
        })
        child.on('error', () => reject(new Error(`Could not start ${executable}.`)))
        child.on('close', (code) => {
          if (code === 0) resolve(stdout.trim())
          else if (allowMissing && code === 1) resolve(undefined)
          else reject(new Error(`${executable} failed during portable recovery.`))
        })
      })
    } finally {
      await destination?.close()
    }
  } finally {
    await source?.close()
  }
}

async function readArchiveEntry(file: string, entry: string) {
  const contents = await command('tar', ['--extract', '--to-stdout', '--file', file, '--', entry])
  return JSON.parse(contents ?? '')
}

async function validateArchive(file: string, expectedNames: readonly string[]) {
  const options = ['--file', file, '--quoting-style=escape']
  const memberNames = (await command('tar', ['--list', ...options]))?.split('\n') ?? []
  if (memberNames.sort().join('\n') !== [...expectedNames].sort().join('\n')) {
    throw new Error('Unexpected portable archive members.')
  }
  const metadata = (await command('tar', ['--list', '--verbose', ...options]))?.split('\n') ?? []
  if (
    metadata.length !== expectedNames.length ||
    metadata.some((entry) => !entry.startsWith('-'))
  ) {
    throw new Error('Portable archives must contain ordinary files only.')
  }
}

async function verifyImageEntry(file: string, entry: string, digest: string) {
  const directory = await mkdtemp(join(dirname(file), 'image-metadata-'))
  try {
    const extracted = join(directory, 'entry.json')
    await command('tar', ['--extract', '--to-stdout', '--file', file, '--', entry], {
      output: extracted,
    })
    if ((await backupDigest(extracted)) !== digest)
      throw new Error('Portable image metadata digest mismatch.')
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}

async function validateImageArchive(file: string, imageId: string) {
  const listing =
    (await command('tar', ['--list', '--file', file, '--quoting-style=escape']))?.split('\n') ?? []
  if (
    listing.includes('repositories') ||
    listing.filter((entry) => entry === 'manifest.json').length !== 1
  ) {
    throw new Error('Portable image contains unexpected repository metadata.')
  }
  const entries: unknown = await readArchiveEntry(file, 'manifest.json')
  if (!Array.isArray(entries) || entries.length !== 1)
    throw new Error('Expected one image in the portable archive.')
  const [image] = entries
  const configuration =
    typeof image?.Config === 'string'
      ? /^(?:blobs\/sha256\/([a-f0-9]{64})|([a-f0-9]{64})\.json)$/u.exec(image.Config)
      : null
  if (
    !configuration ||
    (image.RepoTags !== null && !(Array.isArray(image.RepoTags) && image.RepoTags.length === 0))
  ) {
    throw new Error('Portable image must contain one valid untagged configuration.')
  }
  const configDigest = configuration[1] ?? configuration[2]!
  await verifyImageEntry(file, image.Config, configDigest)

  // Docker's classic image store uses the configuration digest as the ID.
  // The containerd store may use the OCI manifest or index descriptor digest.
  let descriptorDigest: string | undefined
  if (listing.includes('index.json')) {
    if (listing.filter((entry) => entry === 'index.json').length !== 1) {
      throw new Error('Portable image contains duplicate OCI metadata.')
    }
    const index = await readArchiveEntry(file, 'index.json')
    const [descriptor] = Array.isArray(index?.manifests) ? index.manifests : []
    if (
      !descriptor ||
      index.manifests.length !== 1 ||
      !/^sha256:[a-f0-9]{64}$/u.test(descriptor.digest) ||
      Object.keys(descriptor.annotations ?? {}).some(
        (key) => key === 'org.opencontainers.image.ref.name' || key === 'io.containerd.image.name',
      )
    )
      throw new Error('Portable image contains unexpected OCI descriptors or tags.')
    descriptorDigest = descriptor.digest
  }
  if (imageId === descriptorDigest) {
    const digest = imageId.slice('sha256:'.length)
    await verifyImageEntry(file, `blobs/sha256/${digest}`, digest)
  } else if (imageId !== `sha256:${configDigest}`) {
    throw new Error('Portable image metadata differs from the required application image ID.')
  }
}

export async function sealBackup(
  bundle: string,
  recipientFile: string,
  output: string,
  verifyBackup: BackupVerifier,
) {
  const directory = await mkdtemp(join(dirname(output), '.pdm-seal-'))
  try {
    const backup = join(directory, names[0])
    const image = join(directory, names[1])
    await copyFile(bundle, backup)
    const verificationDirectory = await mkdtemp(join(directory, 'verify-'))
    const { appImageId } = await verifyBackup(backup, verificationDirectory)
    await rm(verificationDirectory, { recursive: true })
    if (
      (await command('docker', ['image', 'inspect', '--format', '{{.Id}}', appImageId])) !==
      appImageId
    ) {
      throw new Error('The exact application image is unavailable.')
    }
    await command('docker', ['image', 'save', appImageId], { output: image })
    await validateImageArchive(image, appImageId)
    const manifest: PortableManifest = {
      schemaVersion: 1,
      kind: 'voxelspy-pdm-portable',
      appImageId,
      backupSha256: await backupDigest(backup),
      imageSha256: await backupDigest(image),
    }
    await writeFile(join(directory, names[2]), JSON.stringify(manifest), { mode: 0o600 })
    const archive = join(directory, 'portable.tar')
    await command('tar', ['--create', '--file', archive, '-C', directory, ...names])
    const ciphertext = join(directory, 'portable.gpg')
    const encryptionHome = await mkdtemp(join(directory, 'gpg-'))
    await command(
      'gpg',
      [
        '--no-options',
        '--homedir',
        encryptionHome,
        '--batch',
        '--no-auto-key-locate',
        '--no-auto-key-retrieve',
        '--rfc4880',
        '--cipher-algo',
        'AES256',
        '--compress-algo',
        'none',
        '--recipient-file',
        recipientFile,
        '--encrypt',
        '--output',
        '-',
      ],
      { input: archive, output: ciphertext },
    )
    const digest = await backupDigest(ciphertext)
    const complete = await open(ciphertext, 'r+')
    try {
      await complete.sync()
    } finally {
      await complete.close()
    }
    // Publish a complete ciphertext atomically without replacing an existing backup.
    await link(ciphertext, output)
    return digest
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}

export async function withPortableBackup<T>(
  ciphertext: string,
  decryptionHome: string,
  expectedDigest: string,
  verifyBackup: BackupVerifier,
  recover: (bundle: string, backup: BackupIdentity) => Promise<T>,
): Promise<T> {
  if (!sha256.test(expectedDigest))
    throw new Error('Specify a trusted lowercase SHA-256 digest for the encrypted backup.')
  const directory = await mkdtemp(join(dirname(ciphertext), '.pdm-portable-'))
  try {
    const encrypted = join(directory, 'portable.gpg')
    await copyFile(ciphertext, encrypted)
    if ((await backupDigest(encrypted)) !== expectedDigest)
      throw new Error('Encrypted backup SHA-256 mismatch.')
    const archive = join(directory, 'portable.tar')
    await command(
      'gpg',
      [
        '--no-options',
        '--homedir',
        decryptionHome,
        '--batch',
        '--no-auto-key-locate',
        '--no-auto-key-retrieve',
        '--decrypt',
        '--output',
        '-',
      ],
      { input: encrypted, output: archive },
    )
    await validateArchive(archive, names)
    await command('tar', [
      '--extract',
      '--file',
      archive,
      '-C',
      directory,
      '--no-same-owner',
      '--no-same-permissions',
    ])
    const manifest = (await readArchiveEntry(archive, names[2])) as PortableManifest
    const bundle = join(directory, names[0])
    const image = join(directory, names[1])
    if (
      manifest?.schemaVersion !== 1 ||
      manifest.kind !== 'voxelspy-pdm-portable' ||
      !/^sha256:[a-f0-9]{64}$/u.test(manifest.appImageId) ||
      !sha256.test(manifest.backupSha256) ||
      !sha256.test(manifest.imageSha256)
    )
      throw new Error('Unsupported portable backup manifest.')
    if (
      (await backupDigest(bundle)) !== manifest.backupSha256 ||
      (await backupDigest(image)) !== manifest.imageSha256
    ) {
      throw new Error('Portable backup payload checksum mismatch.')
    }
    const verificationDirectory = await mkdtemp(join(directory, 'verify-'))
    const backup = await verifyBackup(bundle, verificationDirectory)
    if (backup.appImageId !== manifest.appImageId)
      throw new Error('Portable image identity differs from the verified backup.')
    await validateImageArchive(image, backup.appImageId)
    await rm(verificationDirectory, { recursive: true })
    await rm(archive)
    await rm(encrypted)
    return await recover(bundle, backup)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}

export async function preparePortableImage(bundle: string, backup: BackupIdentity) {
  const inspect = (reference: string) =>
    command('docker', ['image', 'inspect', '--format', '{{.Id}}', reference], {
      allowMissing: true,
    })
  await command('docker', ['info', '--format', '{{.ServerVersion}}'])
  const existing = await inspect(backup.retainedImage)
  if (existing && existing !== backup.appImageId) {
    throw new Error('A local image already uses the required backup tag with a different image ID.')
  }
  if ((await inspect(backup.appImageId)) !== backup.appImageId) {
    await command('docker', ['image', 'load', '--quiet'], {
      input: join(dirname(bundle), names[1]),
    })
  }
  if ((await inspect(backup.appImageId)) !== backup.appImageId) {
    throw new Error('The imported image does not match the verified backup image ID.')
  }
  if (!existing) await command('docker', ['image', 'tag', backup.appImageId, backup.retainedImage])
}
