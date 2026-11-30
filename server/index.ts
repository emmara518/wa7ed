import 'dotenv/config';
import express, {
  type ErrorRequestHandler,
  type Request,
  type RequestHandler,
  type Response,
} from 'express';
import { existsSync } from 'node:fs';
import path from 'node:path';
import {
  clearFailedLogins,
  clientIp,
  createSession,
  loginRateLimiter,
  recordFailedLogin,
  requireAdmin,
  revokeSession,
  verifyPassword,
} from './auth';
import { config } from './config';
import { ApiError } from './errors';
import { MenuStateStore, type StateResponse } from './store';
import {
  isRecord,
  parseBrandPatch,
  parseId,
  parseItemPatch,
  parseNewItem,
  parseNewOffer,
  parseOfferPatch,
} from './validation';

const store = new MenuStateStore(config.dataDir);
const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '512kb' }));

type AsyncRoute = (req: Request, res: Response) => Promise<void>;

const asyncHandler = (handler: AsyncRoute): RequestHandler => {
  return (req, res, next) => {
    void handler(req, res).catch(next);
  };
};

const distDir = path.resolve(process.cwd(), 'dist');
const distIndex = path.join(distDir, 'index.html');
const hasFrontendBuild = existsSync(distIndex);

function sendState(res: Response, state: StateResponse, status = 200): void {
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json(state);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/menu/state', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(store.snapshot());
});

app.get('/api/menu/stream', (req, res) => {
  store.addClient(req, res);
});

// ---------------------------------------------------------------------------
// Admin auth
// ---------------------------------------------------------------------------

// Admin responses must never be cached by proxies/browsers.
app.use('/api/admin', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

app.post('/api/admin/login', loginRateLimiter, (req, res) => {
  const body: unknown = req.body;
  if (!isRecord(body) || typeof body.password !== 'string') {
    res.status(400).json({ error: 'كلمة المرور مطلوبة' });
    return;
  }

  const ip = clientIp(req);
  if (!verifyPassword(body.password)) {
    recordFailedLogin(ip);
    res.status(401).json({ error: 'كلمة المرور غير صحيحة' });
    return;
  }

  clearFailedLogins(ip);
  const session = createSession();
  res.setHeader('Cache-Control', 'no-store');
  res.json(session);
});

app.post('/api/admin/logout', requireAdmin, (req, res) => {
  revokeSession(req);
  res.status(204).end();
});

// ---------------------------------------------------------------------------
// Item writes
// ---------------------------------------------------------------------------

app.put(
  '/api/admin/items/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id, 'id');
    const patch = parseItemPatch(req.body as unknown);
    const state = await store.update((draft) => {
      draft.items[id] = { ...(draft.items[id] ?? {}), ...patch };
    });
    sendState(res, state);
  })
);

app.post(
  '/api/admin/items',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const item = parseNewItem(req.body as unknown);
    const state = await store.update((draft) => {
      if (
        Object.hasOwn(draft.items, item.id) ||
        draft.customItems.some((custom) => custom.id === item.id)
      ) {
        throw new ApiError(409, 'معرّف العنصر مستخدم بالفعل');
      }
      draft.customItems.push(item);
    });
    sendState(res, state, 201);
  })
);

app.delete(
  '/api/admin/items/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id, 'id');
    const state = await store.update((draft) => {
      draft.items[id] = { ...(draft.items[id] ?? {}), deleted: true };
    });
    sendState(res, state);
  })
);

app.post(
  '/api/admin/items/:id/restore',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id, 'id');
    const state = await store.update((draft) => {
      const existing = draft.items[id];
      if (!existing) {
        return;
      }
      const { deleted: _deleted, ...rest } = existing;
      if (Object.keys(rest).length === 0) {
        delete draft.items[id];
      } else {
        draft.items[id] = { ...rest, deleted: false };
      }
    });
    sendState(res, state);
  })
);

// ---------------------------------------------------------------------------
// Offer writes
// ---------------------------------------------------------------------------

app.put(
  '/api/admin/offers/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id, 'id');
    const patch = parseOfferPatch(req.body as unknown);
    const state = await store.update((draft) => {
      draft.offers[id] = { ...(draft.offers[id] ?? {}), ...patch };
    });
    sendState(res, state);
  })
);

app.post(
  '/api/admin/offers',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const offer = parseNewOffer(req.body as unknown);
    const state = await store.update((draft) => {
      if (
        Object.hasOwn(draft.offers, offer.id) ||
        draft.customOffers.some((custom) => custom.id === offer.id)
      ) {
        throw new ApiError(409, 'معرّف العرض مستخدم بالفعل');
      }
      draft.customOffers.push(offer);
    });
    sendState(res, state, 201);
  })
);

app.delete(
  '/api/admin/offers/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id, 'id');
    const state = await store.update((draft) => {
      draft.offers[id] = { ...(draft.offers[id] ?? {}), deleted: true };
    });
    sendState(res, state);
  })
);

app.post(
  '/api/admin/offers/:id/restore',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id, 'id');
    const state = await store.update((draft) => {
      const existing = draft.offers[id];
      if (!existing) {
        return;
      }
      const { deleted: _deleted, ...rest } = existing;
      if (Object.keys(rest).length === 0) {
        delete draft.offers[id];
      } else {
        draft.offers[id] = { ...rest, deleted: false };
      }
    });
    sendState(res, state);
  })
);

// ---------------------------------------------------------------------------
// Brand + reset
// ---------------------------------------------------------------------------

app.put(
  '/api/admin/brand',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const patch = parseBrandPatch(req.body as unknown);
    const state = await store.update((draft) => {
      draft.brand = { ...draft.brand, ...patch };
    });
    sendState(res, state);
  })
);

app.post(
  '/api/admin/reset',
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const state = await store.reset();
    sendState(res, state);
  })
);

// ---------------------------------------------------------------------------
// Static frontend + fallbacks
// ---------------------------------------------------------------------------

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'المسار غير موجود' });
});

if (hasFrontendBuild) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (path.extname(req.path)) {
      next();
      return;
    }
    res.sendFile(distIndex, (error) => {
      if (error) {
        next(error);
      }
    });
  });
} else {
  app.get('/', (_req, res) => {
    res
      .status(200)
      .type('text/plain; charset=utf-8')
      .send(
        'Wa7ed menu API is running. In development the customer app is served by Vite at http://localhost:3000.'
      );
  });
}

app.use((_req, res) => {
  res.status(404).type('text/plain; charset=utf-8').send('Not found');
});

const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ApiError) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  const parserError = error as { type?: unknown; status?: unknown };
  if (parserError.type === 'entity.too.large') {
    res.status(413).json({ error: 'حجم الطلب أكبر من المسموح (512 كيلوبايت)' });
    return;
  }
  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json({ error: 'صيغة JSON غير صالحة' });
    return;
  }
  if (
    typeof parserError.status === 'number' &&
    parserError.status >= 400 &&
    parserError.status < 500
  ) {
    res.status(parserError.status).json({ error: 'صيغة الطلب غير صالحة' });
    return;
  }

  console.error('[wa7ed] Unhandled server error:', error);
  res.status(500).json({ error: 'حدث خطأ داخلي في الخادم' });
};

app.use(errorHandler);

// ---------------------------------------------------------------------------
// Startup / shutdown
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  await store.load();

  const server = app.listen(config.port, '0.0.0.0', () => {
    console.log(`[wa7ed] API listening on http://localhost:${config.port}`);
    console.log(`[wa7ed] Menu state file: ${store.filePath}`);
    if (hasFrontendBuild) {
      console.log(`[wa7ed] Serving frontend from ${distDir}`);
    } else {
      console.log(
        '[wa7ed] dist/ not found; API only. Run "npm run build" to serve the frontend from this server.'
      );
    }
  });

  server.on('error', (error: unknown) => {
    console.error('[wa7ed] Failed to start the API server:', error);
    process.exit(1);
  });

  let shuttingDown = false;
  const shutdown = (signal: string): void => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    console.log(`[wa7ed] Received ${signal}; shutting down.`);
    store.closeAll();
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

void main().catch((error: unknown) => {
  console.error('[wa7ed] Could not start the API:', error);
  process.exit(1);
});
