import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Request, Response } from 'express';
import type { BrandInfo, MenuItem, OfferDeal } from '../src/types/menu';
import type { ItemOverride, OfferOverride } from '../src/menu/types';
import { isRecord, isValidId } from './validation';

export interface MenuState {
  items: Record<string, ItemOverride>;
  customItems: MenuItem[];
  offers: Record<string, OfferOverride>;
  customOffers: OfferDeal[];
  brand: Partial<BrandInfo>;
  updatedAt: string;
}

export interface StateResponse {
  overrides: MenuState;
  updatedAt: string;
}

const HEARTBEAT_MS = 25_000;

function emptyState(updatedAt = new Date().toISOString()): MenuState {
  return {
    items: {},
    customItems: [],
    offers: {},
    customOffers: [],
    brand: {},
    updatedAt,
  };
}

function hasErrno(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === code
  );
}

function customItemsFrom(value: unknown): MenuItem[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const items: MenuItem[] = [];
  for (const entry of value) {
    if (isRecord(entry) && isValidId(entry.id)) {
      items.push(entry as unknown as MenuItem);
    }
  }
  return items;
}

function customOffersFrom(value: unknown): OfferDeal[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const offers: OfferDeal[] = [];
  for (const entry of value) {
    if (isRecord(entry) && isValidId(entry.id)) {
      offers.push(entry as unknown as OfferDeal);
    }
  }
  return offers;
}

function isSafePatchKey(key: string): boolean {
  return (
    key !== 'id' &&
    key !== '__proto__' &&
    key !== 'prototype' &&
    key !== 'constructor'
  );
}

/**
 * Repairs a hand-edited state file enough to keep the front-end merge safe.
 * In particular, patches are never allowed to carry an `id`.
 */
function normalizeState(value: unknown): MenuState {
  const state = emptyState();
  if (!isRecord(value)) {
    return state;
  }

  if (isRecord(value.items)) {
    for (const [id, rawPatch] of Object.entries(value.items)) {
      if (!isValidId(id) || !isRecord(rawPatch)) {
        continue;
      }
      const patch: Record<string, unknown> = {};
      for (const [key, patchValue] of Object.entries(rawPatch)) {
        if (isSafePatchKey(key)) {
          patch[key] = patchValue;
        }
      }
      state.items[id] = patch as unknown as ItemOverride;
    }
  }

  if (isRecord(value.offers)) {
    for (const [id, rawPatch] of Object.entries(value.offers)) {
      if (!isValidId(id) || !isRecord(rawPatch)) {
        continue;
      }
      const patch: Record<string, unknown> = {};
      for (const [key, patchValue] of Object.entries(rawPatch)) {
        if (isSafePatchKey(key)) {
          patch[key] = patchValue;
        }
      }
      state.offers[id] = patch as unknown as OfferOverride;
    }
  }

  state.customItems = customItemsFrom(value.customItems);
  state.customOffers = customOffersFrom(value.customOffers);
  state.brand = isRecord(value.brand)
    ? (value.brand as unknown as Partial<BrandInfo>)
    : {};

  if (
    typeof value.updatedAt === 'string' &&
    !Number.isNaN(Date.parse(value.updatedAt))
  ) {
    state.updatedAt = value.updatedAt;
  }

  return state;
}

function formatSseEvent(state: StateResponse): string {
  return `event: menu-state\ndata: ${JSON.stringify(state)}\n\n`;
}

/**
 * In-memory cache + serialized, atomic JSON persistence for menu overrides.
 */
export class MenuStateStore {
  readonly filePath: string;

  private readonly dataDir: string;
  private state: MenuState = emptyState();
  private writeQueue: Promise<unknown> = Promise.resolve();
  private readonly clients = new Map<Response, NodeJS.Timeout>();

  constructor(dataDir: string) {
    this.dataDir = dataDir;
    this.filePath = path.join(dataDir, 'menu-state.json');
  }

  async load(): Promise<void> {
    await mkdir(this.dataDir, { recursive: true });

    try {
      const raw = await readFile(this.filePath, 'utf8');
      this.state = normalizeState(
        JSON.parse(raw.replace(/^\uFEFF/, '')) as unknown
      );
      return;
    } catch (error) {
      if (hasErrno(error, 'ENOENT')) {
        this.state = emptyState();
        await this.persist(this.state);
        return;
      }

      if (error instanceof SyntaxError) {
        const backup = `${this.filePath}.corrupt-${Date.now()}`;
        await rename(this.filePath, backup).catch(() => undefined);
        console.error(
          `[wa7ed] Corrupt menu state backed up to ${backup}; starting with an empty state.`
        );
        this.state = emptyState();
        await this.persist(this.state);
        return;
      }

      throw error;
    }
  }

  snapshot(): StateResponse {
    return { overrides: this.state, updatedAt: this.state.updatedAt };
  }

  /**
   * Runs a mutation after all previously queued writes completed. The draft is
   * persisted atomically before becoming the live state, then broadcast to SSE.
   */
  update(mutate: (draft: MenuState) => void): Promise<StateResponse> {
    return this.enqueue(async () => {
      const draft = structuredClone(this.state);
      mutate(draft);
      draft.updatedAt = new Date().toISOString();
      await this.persist(draft);
      this.state = draft;

      const response = this.snapshot();
      this.broadcast(response);
      return response;
    });
  }

  reset(): Promise<StateResponse> {
    return this.update((draft) => {
      draft.items = {};
      draft.customItems = [];
      draft.offers = {};
      draft.customOffers = [];
      draft.brand = {};
    });
  }

  addClient(req: Request, res: Response): void {
    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();
    req.socket.setTimeout(0);

    const heartbeat = setInterval(() => {
      if (res.writableEnded) {
        this.removeClient(res);
        return;
      }
      try {
        res.write(': heartbeat\n\n');
      } catch {
        this.removeClient(res);
      }
    }, HEARTBEAT_MS);
    this.clients.set(res, heartbeat);

    try {
      res.write('retry: 3000\n\n');
      res.write(formatSseEvent(this.snapshot()));
    } catch {
      this.removeClient(res);
      return;
    }

    const cleanup = (): void => this.removeClient(res);
    req.on('close', cleanup);
    res.on('close', cleanup);
    res.on('error', cleanup);
  }

  closeAll(): void {
    for (const res of [...this.clients.keys()]) {
      this.removeClient(res);
    }
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = this.writeQueue.then(task, task);
    this.writeQueue = run.then(
      () => undefined,
      () => undefined
    );
    return run;
  }

  private async persist(state: MenuState): Promise<void> {
    const tmpPath = `${this.filePath}.${process.pid}.${Date.now()}.${Math.random()
      .toString(16)
      .slice(2)}.tmp`;
    const payload = `${JSON.stringify(state, null, 2)}\n`;

    try {
      await writeFile(tmpPath, payload, 'utf8');
      try {
        await rename(tmpPath, this.filePath);
      } catch (error) {
        // Windows may refuse to replace an existing destination file.
        if (
          !hasErrno(error, 'EPERM') &&
          !hasErrno(error, 'EEXIST') &&
          !hasErrno(error, 'EACCES')
        ) {
          throw error;
        }
        const backupPath = `${this.filePath}.${process.pid}.${Date.now()}.bak`;
        await rename(this.filePath, backupPath);
        try {
          await rename(tmpPath, this.filePath);
        } catch (retryError) {
          await rename(backupPath, this.filePath).catch(() => undefined);
          throw retryError;
        }
        await rm(backupPath, { force: true }).catch(() => undefined);
      }
    } finally {
      await rm(tmpPath, { force: true }).catch(() => undefined);
    }
  }

  private broadcast(state: StateResponse): void {
    if (this.clients.size === 0) {
      return;
    }
    const message = formatSseEvent(state);
    for (const res of [...this.clients.keys()]) {
      if (res.writableEnded) {
        this.removeClient(res);
        continue;
      }
      try {
        res.write(message);
      } catch {
        this.removeClient(res);
      }
    }
  }

  private removeClient(res: Response): void {
    const heartbeat = this.clients.get(res);
    if (heartbeat === undefined) {
      return;
    }
    clearInterval(heartbeat);
    this.clients.delete(res);
    try {
      res.end();
    } catch {
      // Socket already closed.
    }
  }
}
