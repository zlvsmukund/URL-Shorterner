import 'server-only';

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { Redis } from '@upstash/redis';

import { createRandomCode, createUnlockCookieValue, sha256 } from '@/lib/hash';
import { normalizeInputUrl } from '@/lib/url';

export type LinkStatus = 'active' | 'expired' | 'limit_reached';

export type LinkRecord = {
  code: string;
  originalUrl: string;
  createdAt: string;
  lastClickAt: string | null;
  expiresAt: string | null;
  maxClicks: number | null;
  clickCount: number;
  passwordHash: string | null;
};

type LinkStorage = {
  links: Record<string, LinkRecord>;
};

const storeDirectory = process.env.TINYLINK_DATA_DIR ?? path.join(os.tmpdir(), 'tinylink-data');
const storeFile = path.join(storeDirectory, 'links.json');
const useKv = process.env.USE_KV === '1';
const kvKey = 'tinylink:links';
const upstash = useKv
  ? new Redis({ url: process.env.KV_REST_API_URL ?? '', token: process.env.KV_REST_API_TOKEN ?? '' })
  : null;
let writeQueue = Promise.resolve();

async function readStore(): Promise<LinkStorage> {
  if (useKv && upstash) {
    const raw = await upstash.get(kvKey);
    console.log('links.read.upstash.hasValue', Boolean(raw));
    if (!raw) return { links: {} };
    try {
      let parsed: LinkStorage;
      if (typeof raw === 'string') {
        parsed = JSON.parse(raw as string) as LinkStorage;
      } else {
        parsed = raw as LinkStorage;
      }

      console.log('links.read.upstash.count', Object.keys(parsed.links ?? {}).length);
      return { links: parsed.links ?? {} };
    } catch (e) {
      console.log('links.read.upstash.parseError', String(e));
      return { links: {} };
    }
  }

  try {
    const content = await readFile(storeFile, 'utf8');
    const parsed = JSON.parse(content) as LinkStorage;
    return {
      links: parsed.links ?? {}
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return { links: {} };
    }

    throw error;
  }
}

async function writeStore(storage: LinkStorage) {
  if (useKv && upstash) {
    await upstash.set(kvKey, JSON.stringify(storage));
    return;
  }

  await mkdir(storeDirectory, { recursive: true });
  await writeFile(storeFile, JSON.stringify(storage, null, 2), 'utf8');
}

async function withWriteLock<T>(task: () => Promise<T>) {
  const nextTask = writeQueue.then(task, task);
  writeQueue = nextTask.then(
    () => undefined,
    () => undefined
  );

  return nextTask;
}

export async function listLinks() {
  const storage = await readStore();
  return Object.values(storage.links).sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export async function getLink(code: string) {
  const storage = await readStore();
  return storage.links[code] ?? null;
}

export function getLinkStatus(link: LinkRecord, now = new Date()): LinkStatus {
  if (link.expiresAt && new Date(link.expiresAt).getTime() <= now.getTime()) {
    return 'expired';
  }

  if (link.maxClicks !== null && link.clickCount >= link.maxClicks) {
    return 'limit_reached';
  }

  return 'active';
}

export function getLinkStatusLabel(link: LinkRecord, now = new Date()) {
  const status = getLinkStatus(link, now);

  if (status === 'expired') {
    return 'Expired';
  }

  if (status === 'limit_reached') {
    return 'Limit reached';
  }

  return 'Active';
}

export async function createLink(input: {
  url: string;
  alias?: string;
  password?: string;
  expiresInHours?: number;
  maxClicks?: number;
}) {
  const storage = await readStore();
  const normalizedUrl = normalizeInputUrl(input.url);
  const passwordHash = input.password ? sha256(input.password) : null;
  const expiresAt = typeof input.expiresInHours === 'number' ? new Date(Date.now() + input.expiresInHours * 60 * 60 * 1000).toISOString() : null;

  let code: string | undefined = input.alias?.trim();

  if (code) {
    if (storage.links[code]) {
      throw new Error('That alias is already in use');
    }
  } else {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const candidate = createRandomCode(6);
      if (!storage.links[candidate]) {
        code = candidate;
        break;
      }
    }

    if (!code) {
      throw new Error('Unable to generate a unique code');
    }
  }

  const finalCode = code;

  if (!finalCode) {
    throw new Error('Unable to generate a unique code');
  }

  const link: LinkRecord = {
    code: finalCode,
    originalUrl: normalizedUrl,
    createdAt: new Date().toISOString(),
    lastClickAt: null,
    expiresAt,
    maxClicks: typeof input.maxClicks === 'number' ? input.maxClicks : null,
    clickCount: 0,
    passwordHash
  };

  await withWriteLock(async () => {
    const latest = await readStore();
    if (latest.links[finalCode]) {
      throw new Error('That alias is already in use');
    }

    latest.links[finalCode] = link;
    await writeStore(latest);
  });

  return link;
}

export async function recordClick(code: string) {
  return withWriteLock(async () => {
    const storage = await readStore();
    const link = storage.links[code];

    if (!link) {
      throw new Error('Link not found');
    }

    if (getLinkStatus(link) !== 'active') {
      throw new Error('Link is not active');
    }

    link.clickCount += 1;
    link.lastClickAt = new Date().toISOString();
    storage.links[code] = link;
    await writeStore(storage);

    return link;
  });
}

export async function unlockLink(code: string, password: string) {
  const link = await getLink(code);
  if (!link) {
    return null;
  }

  if (!link.passwordHash) {
    return link;
  }

  if (link.passwordHash !== sha256(password)) {
    return null;
  }

  return link;
}

export function getUnlockCookieName(code: string) {
  return `tinylink_unlock_${code}`;
}

export function getUnlockCookieValue(code: string, passwordHash: string) {
  return createUnlockCookieValue(code, passwordHash);
}
