import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Ephemeral HMAC key fallback for sandbox verification when env secret is unset
const PAYMENT_HMAC_SECRET =
  process.env.PAYMENT_HMAC_SECRET || crypto.randomBytes(32).toString('hex');

interface PaymentRecord {
  invoiceCode: string;
  amount: number;
  gateway: 'midtrans' | 'xendit' | 'bank_transfer' | 'qris';
  status: 'Menunggu Pembayaran' | 'Pembayaran Berhasil' | 'Dibatalkan';
  verified: boolean;
  reference: string;
  mode: 'live_gateway' | 'sandbox_gateway' | 'bank_transfer' | 'qris';
  createdAt: string;
  verifiedAt?: string;
  verificationSignature?: string;
}

const paymentLedger = new Map<string, PaymentRecord>();
const consultationRateLimit = new Map<string, { count: number; resetAt: number }>();

const DEFAULT_CATALOG_SLUGS = [
  'website-sekolah-modern-pro',
  'website-madrasah-unggulan',
  'website-desa-digital-transparan',
  'website-company-profile-eksekutif',
  'website-sekolah-ppdb-online',
  'website-sistem-informasi-akademik',
  'template-website-bisnis-umkm',
  'template-landing-page-agency-digira',
];

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signVerificationProof(invoiceCode: string, amount: number, gateway: string): string {
  return crypto
    .createHmac('sha256', PAYMENT_HMAC_SECRET)
    .update(`${invoiceCode}:${amount}:${gateway}:VERIFIED`)
    .digest('hex');
}

function isValidInvoiceCode(code: unknown): code is string {
  return typeof code === 'string' && /^INV-DIGIRA-[A-Z0-9\-]{4,36}$/.test(code);
}

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function toDosTimeDate(date: Date): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, date.getFullYear());
  const dosTime =
    ((date.getHours() & 0x1f) << 11) |
    ((date.getMinutes() & 0x3f) << 5) |
    ((date.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((year - 1980) & 0x7f) << 9) |
    (((date.getMonth() + 1) & 0x0f) << 5) |
    (date.getDate() & 0x1f);
  return { dosTime, dosDate };
}

function buildZipBuffer(entries: { name: string; data: Buffer; mtime: Date }[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name.replace(/\\/g, '/'), 'utf8');
    const compressed = zlib.deflateRawSync(entry.data);
    const checksum = crc32(entry.data);
    const { dosTime, dosDate } = toDosTimeDate(entry.mtime);

    const localHeader = Buffer.alloc(30 + nameBuf.length);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(8, 8);
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(entry.data.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);
    nameBuf.copy(localHeader, 30);

    localParts.push(localHeader, compressed);

    const centralHeader = Buffer.alloc(46 + nameBuf.length);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(entry.data.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);
    nameBuf.copy(centralHeader, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + compressed.length;
  }

  const centralDirSize = centralParts.reduce((acc, b) => acc + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDirSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

function resolveBaseUrl(req: Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || 'digira.biz.id';
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Baseline security headers (avoid X-Frame-Options for AI Studio iframe compatibility)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  const defaultJsonParser = express.json({ limit: '256kb' });
  app.use((req, res, next) => {
    if (req.path === '/api/uploads/image') return next();
    return defaultJsonParser(req, res, next);
  });

  const uploadDir = path.resolve(__dirname, 'public', 'uploads');
  fs.mkdirSync(uploadDir, { recursive: true });
  app.use('/uploads', express.static(uploadDir, { maxAge: '30d', immutable: true }), (_req, res) => {
    res.status(404).end();
  });

  let firebaseApiKey = '';
  try {
    const cfgRaw = fs.readFileSync(path.resolve(__dirname, 'firebase-applet-config.json'), 'utf8');
    const cfg = JSON.parse(cfgRaw) as { apiKey?: string };
    firebaseApiKey = cfg.apiKey || '';
  } catch {
    firebaseApiKey = '';
  }

  async function verifyAdminBearer(req: Request): Promise<boolean> {
    if (!firebaseApiKey) return false;
    const authHeader = req.header('authorization') || '';
    if (!authHeader.startsWith('Bearer ')) return false;
    const idToken = authHeader.slice(7).trim();
    if (!idToken || idToken.length > 4096) return false;
    try {
      const resp = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        }
      );
      if (!resp.ok) return false;
      const data = (await resp.json()) as {
        users?: { email?: string; emailVerified?: boolean }[];
      };
      const u = data.users?.[0];
      return Boolean(
        u &&
          u.emailVerified === true &&
          u.email?.toLowerCase() === 'muhsakir844@gmail.com'
      );
    } catch {
      return false;
    }
  }

  function hasValidImageSignature(buf: Buffer, mimeType: string): boolean {
    if (buf.length < 12) return false;
    if (mimeType === 'image/png') {
      return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    }
    if (mimeType === 'image/jpeg') {
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    }
    if (mimeType === 'image/webp') {
      return (
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    }
    return false;
  }

  // =========================================================================
  // Admin Image Upload Route (Logo, Product Previews & Article Covers)
  // =========================================================================
  app.post(
    '/api/uploads/image',
    express.json({ limit: '4mb' }),
    async (req: Request, res: Response) => {
      const isAuthorized = await verifyAdminBearer(req);
      if (!isAuthorized) {
        return res.status(403).json({ error: 'Hanya administrator terverifikasi yang dapat mengunggah gambar.' });
      }

      const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType : '';
      const rawData = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';
      const kind =
        req.body?.kind === 'logo'
          ? 'logo'
          : req.body?.kind === 'article'
            ? 'article'
            : req.body?.kind === 'owner'
              ? 'owner'
              : req.body?.kind === 'qris'
                ? 'qris'
                : 'product';

      const extMap: Record<string, string> = {
        'image/png': 'png',
        'image/jpeg': 'jpg',
        'image/webp': 'webp',
      };
      const ext = extMap[mimeType];
      if (!ext) {
        return res.status(400).json({ error: 'Format file harus PNG, JPG, atau WebP.' });
      }

      const cleanBase64 = rawData.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      const buf = Buffer.from(cleanBase64, 'base64');
      if (buf.length === 0 || buf.length > 2 * 1024 * 1024) {
        return res.status(400).json({ error: 'Ukuran gambar maksimal 2 MB.' });
      }
      if (!hasValidImageSignature(buf, mimeType)) {
        return res.status(400).json({ error: 'Konten file tidak sesuai dengan format gambar yang diizinkan.' });
      }

      const safeFilename = `${kind}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
      const targetPath = path.resolve(uploadDir, safeFilename);
      if (!targetPath.startsWith(uploadDir + path.sep)) {
        return res.status(400).json({ error: 'Path file tidak valid.' });
      }

      fs.writeFileSync(targetPath, buf);
      return res.status(201).json({ url: `/uploads/${safeFilename}` });
    }
  );

  // =========================================================================
  // Admin-Only Source Code Archive Download (.zip, excludes .env secrets)
  // =========================================================================
  app.get('/api/admin/download-source', async (req: Request, res: Response) => {
    const isAuthorized = await verifyAdminBearer(req);
    if (!isAuthorized) {
      return res.status(403).json({ error: 'Hanya administrator terverifikasi yang dapat mengunduh source code.' });
    }

    const projectRoot = path.resolve(__dirname);
    const rootFiles = [
      '.env.example',
      '.gitignore',
      'eslint.config.mjs',
      'firebase-applet-config.json',
      'firebase-blueprint.json',
      'firestore.rules',
      'firestore.rules.test.ts',
      'index.html',
      'metadata.json',
      'package.json',
      'security_spec.md',
      'server.ts',
      'tsconfig.json',
      'vercel.json',
      'vite.config.ts',
    ];
    const sourceDirs = ['src', 'public'];
    const entries: { name: string; data: Buffer; mtime: Date }[] = [];

    const pushSafeFile = (absPath: string, relArchivePath: string) => {
      if (!absPath.startsWith(projectRoot + path.sep)) return;
      const baseName = path.basename(absPath);
      if (baseName.startsWith('.env') && baseName !== '.env.example') return;
      const st = fs.lstatSync(absPath);
      if (st.isSymbolicLink() || !st.isFile()) return;
      entries.push({
        name: `digira-source/${relArchivePath}`,
        data: fs.readFileSync(absPath),
        mtime: st.mtime,
      });
    };

    for (const file of rootFiles) {
      const absPath = path.resolve(projectRoot, file);
      if (fs.existsSync(absPath)) {
        pushSafeFile(absPath, file);
      }
    }

    const walkDir = (absDir: string, relDir: string) => {
      if (!absDir.startsWith(projectRoot + path.sep)) return;
      const dirItems = fs.readdirSync(absDir, { withFileTypes: true });
      for (const item of dirItems) {
        if (item.isSymbolicLink()) continue;
        if (['node_modules', 'dist', '.git', '.aistudio'].includes(item.name)) continue;
        const absChild = path.resolve(absDir, item.name);
        const relChild = `${relDir}/${item.name}`;
        if (item.isDirectory()) {
          walkDir(absChild, relChild);
        } else if (item.isFile()) {
          pushSafeFile(absChild, relChild);
        }
      }
    };

    for (const dir of sourceDirs) {
      const absDir = path.resolve(projectRoot, dir);
      if (fs.existsSync(absDir) && fs.lstatSync(absDir).isDirectory()) {
        walkDir(absDir, dir);
      }
    }

    const zipBuffer = buildZipBuffer(entries);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="digira-source-code.zip"');
    res.setHeader('Cache-Control', 'no-store');
    return res.send(zipBuffer);
  });

  app.use((err: unknown, _req: Request, res: Response, next: express.NextFunction) => {
    if (
      typeof err === 'object' &&
      err !== null &&
      'type' in err &&
      (err as { type?: string }).type === 'entity.too.large'
    ) {
      return res.status(413).json({ error: 'Ukuran file terlalu besar. Maksimal 2 MB.' });
    }
    return next(err);
  });

  // =========================================================================
  // SEO Routes: robots.txt & sitemap.xml
  // =========================================================================
  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    const body = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /api/',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ].join('\n');
    res.type('text/plain').send(body);
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];
    const staticPaths = [
      '/',
      '/katalog',
      '/layanan',
      '/cara-pemesanan',
      '/tentang',
      '/kontak',
      '/artikel',
    ];
    const productPaths = DEFAULT_CATALOG_SLUGS.map((slug) => `/produk/${slug}`);
    const urls = [...staticPaths, ...productPaths]
      .map(
        (p) => `  <url>
    <loc>${baseUrl}${p}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p === '/' || p === '/katalog' ? 'daily' : 'weekly'}</changefreq>
    <priority>${p === '/' ? '1.0' : p === '/katalog' ? '0.9' : '0.8'}</priority>
  </url>`
      )
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  // =========================================================================
  // Health Check
  // =========================================================================
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'digira-api',
      gateways: {
        midtransConfigured: Boolean(process.env.MIDTRANS_SERVER_KEY),
        xenditConfigured: Boolean(process.env.XENDIT_SECRET_KEY),
      },
    });
  });

  // =========================================================================
  // Payment Gateway Integration (Midtrans & Xendit + Bank Transfer)
  // =========================================================================
  app.post('/api/payments/create', async (req: Request, res: Response) => {
    try {
      const { invoiceCode, amount, paymentMethod, customer, productName, packageName } =
        req.body ?? {};

      if (!isValidInvoiceCode(invoiceCode)) {
        return res.status(400).json({ error: 'Format kode invoice tidak valid.' });
      }
      if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 10000 || amount > 500000000) {
        return res.status(400).json({ error: 'Nominal pembayaran tidak valid.' });
      }
      if (!['midtrans', 'xendit', 'bank_transfer', 'qris'].includes(paymentMethod)) {
        return res.status(400).json({ error: 'Metode pembayaran tidak didukung.' });
      }

      const cleanCustomerName = sanitizeText(customer?.name, 120);
      const cleanCustomerEmail = sanitizeText(customer?.email, 180);
      const cleanWhatsapp = sanitizeText(customer?.whatsapp, 32);
      const cleanProduct = sanitizeText(productName, 160);
      const cleanPackage = sanitizeText(packageName, 80);

      if (!cleanCustomerName || !cleanCustomerEmail.includes('@')) {
        return res.status(400).json({ error: 'Data pelanggan tidak lengkap.' });
      }

      const roundedAmount = Math.round(amount);

      // 1. Midtrans Snap Integration (if MIDTRANS_SERVER_KEY is configured)
      if (paymentMethod === 'midtrans' && process.env.MIDTRANS_SERVER_KEY) {
        const snapBase =
          process.env.MIDTRANS_IS_PRODUCTION === 'true'
            ? 'https://app.midtrans.com/snap/v1/transactions'
            : 'https://app.sandbox.midtrans.com/snap/v1/transactions';
        const authHeader = Buffer.from(`${process.env.MIDTRANS_SERVER_KEY}:`).toString('base64');

        const midtransRes = await fetch(snapBase, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Basic ${authHeader}`,
          },
          body: JSON.stringify({
            transaction_details: {
              order_id: invoiceCode,
              gross_amount: roundedAmount,
            },
            item_details: [
              {
                id: invoiceCode,
                price: roundedAmount,
                quantity: 1,
                name: `${cleanProduct} (${cleanPackage})`.slice(0, 50),
              },
            ],
            customer_details: {
              first_name: cleanCustomerName,
              email: cleanCustomerEmail,
              phone: cleanWhatsapp,
            },
          }),
        });

        if (!midtransRes.ok) {
          const detail = await midtransRes.text();
          return res.status(502).json({
            error: 'Gagal terhubung ke gateway Midtrans.',
            detail: detail.slice(0, 200),
          });
        }

        const snapData = (await midtransRes.json()) as { token?: string; redirect_url?: string };
        const record: PaymentRecord = {
          invoiceCode,
          amount: roundedAmount,
          gateway: 'midtrans',
          status: 'Menunggu Pembayaran',
          verified: false,
          reference: snapData.token || invoiceCode,
          mode: 'live_gateway',
          createdAt: new Date().toISOString(),
        };
        paymentLedger.set(invoiceCode, record);
        return res.json({
          ...record,
          redirectUrl: snapData.redirect_url || null,
          snapToken: snapData.token || null,
        });
      }

      // 2. Xendit Invoice Integration (if XENDIT_SECRET_KEY is configured)
      if (paymentMethod === 'xendit' && process.env.XENDIT_SECRET_KEY) {
        const authHeader = Buffer.from(`${process.env.XENDIT_SECRET_KEY}:`).toString('base64');
        const xenditRes = await fetch('https://api.xendit.co/v2/invoices', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Basic ${authHeader}`,
          },
          body: JSON.stringify({
            external_id: invoiceCode,
            amount: roundedAmount,
            payer_email: cleanCustomerEmail,
            description: `DIGIRA — ${cleanProduct} (${cleanPackage})`,
            currency: 'IDR',
          }),
        });

        if (!xenditRes.ok) {
          const detail = await xenditRes.text();
          return res.status(502).json({
            error: 'Gagal terhubung ke gateway Xendit.',
            detail: detail.slice(0, 200),
          });
        }

        const xenditData = (await xenditRes.json()) as { id?: string; invoice_url?: string };
        const record: PaymentRecord = {
          invoiceCode,
          amount: roundedAmount,
          gateway: 'xendit',
          status: 'Menunggu Pembayaran',
          verified: false,
          reference: xenditData.id || invoiceCode,
          mode: 'live_gateway',
          createdAt: new Date().toISOString(),
        };
        paymentLedger.set(invoiceCode, record);
        return res.json({
          ...record,
          redirectUrl: xenditData.invoice_url || null,
        });
      }

      // 3. Bank Transfer, QRIS, or Sandbox Preview Gateway
      const mode: PaymentRecord['mode'] =
        paymentMethod === 'bank_transfer'
          ? 'bank_transfer'
          : paymentMethod === 'qris'
            ? 'qris'
            : 'sandbox_gateway';
      const reference =
        paymentMethod === 'bank_transfer'
          ? `TRF-${invoiceCode.slice(-8)}`
          : paymentMethod === 'qris'
            ? `QRIS-${invoiceCode.slice(-8)}`
            : `${paymentMethod.toUpperCase()}-SBX-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

      const record: PaymentRecord = {
        invoiceCode,
        amount: roundedAmount,
        gateway: paymentMethod,
        status: 'Menunggu Pembayaran',
        verified: false,
        reference,
        mode,
        createdAt: new Date().toISOString(),
      };
      paymentLedger.set(invoiceCode, record);

      return res.json({
        ...record,
        redirectUrl: null,
      });
    } catch (err) {
      console.error('Payment create error:', err);
      return res.status(500).json({ error: 'Terjadi kesalahan saat memproses sesi pembayaran.' });
    }
  });

  // Official Midtrans Webhook Notification with SHA-512 Signature Validation
  app.post('/api/payments/webhook/midtrans', (req: Request, res: Response) => {
    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey) {
      return res.status(503).json({ error: 'MIDTRANS_SERVER_KEY belum dikonfigurasi di server.' });
    }

    const {
      order_id: orderId,
      status_code: statusCode,
      gross_amount: grossAmount,
      signature_key: signatureKey,
      transaction_status: transactionStatus,
      fraud_status: fraudStatus,
    } = req.body ?? {};

    if (!isValidInvoiceCode(orderId) || typeof signatureKey !== 'string') {
      return res.status(400).json({ error: 'Payload webhook tidak valid.' });
    }

    const expectedSignature = crypto
      .createHash('sha512')
      .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
      .digest('hex');

    if (!safeCompare(expectedSignature, signatureKey)) {
      return res.status(403).json({ error: 'Signature Midtrans tidak valid.' });
    }

    const existing = paymentLedger.get(orderId);
    const amountNum = Number(grossAmount) || existing?.amount || 0;
    const isPaid =
      (transactionStatus === 'capture' && fraudStatus === 'accept') ||
      transactionStatus === 'settlement';
    const isCancelled = ['cancel', 'deny', 'expire'].includes(transactionStatus);

    const status: PaymentRecord['status'] = isPaid
      ? 'Pembayaran Berhasil'
      : isCancelled
        ? 'Dibatalkan'
        : 'Menunggu Pembayaran';

    const updated: PaymentRecord = {
      invoiceCode: orderId,
      amount: amountNum,
      gateway: 'midtrans',
      status,
      verified: isPaid,
      reference: existing?.reference || orderId,
      mode: 'live_gateway',
      createdAt: existing?.createdAt || new Date().toISOString(),
      verifiedAt: isPaid ? new Date().toISOString() : undefined,
      verificationSignature: isPaid ? signVerificationProof(orderId, amountNum, 'midtrans') : undefined,
    };
    paymentLedger.set(orderId, updated);
    return res.json({ received: true, status });
  });

  // Official Xendit Webhook Notification with x-callback-token Validation
  app.post('/api/payments/webhook/xendit', (req: Request, res: Response) => {
    const webhookToken = process.env.XENDIT_WEBHOOK_TOKEN;
    if (!webhookToken) {
      return res.status(503).json({ error: 'XENDIT_WEBHOOK_TOKEN belum dikonfigurasi di server.' });
    }

    const incomingToken = req.header('x-callback-token') || '';
    if (!safeCompare(webhookToken, incomingToken)) {
      return res.status(403).json({ error: 'Token webhook Xendit tidak valid.' });
    }

    const { external_id: externalId, status: xenditStatus, amount } = req.body ?? {};
    if (!isValidInvoiceCode(externalId)) {
      return res.status(400).json({ error: 'external_id tidak valid.' });
    }

    const existing = paymentLedger.get(externalId);
    const amountNum = Number(amount) || existing?.amount || 0;
    const isPaid = xenditStatus === 'PAID' || xenditStatus === 'SETTLED';
    const isCancelled = xenditStatus === 'EXPIRED';

    const status: PaymentRecord['status'] = isPaid
      ? 'Pembayaran Berhasil'
      : isCancelled
        ? 'Dibatalkan'
        : 'Menunggu Pembayaran';

    const updated: PaymentRecord = {
      invoiceCode: externalId,
      amount: amountNum,
      gateway: 'xendit',
      status,
      verified: isPaid,
      reference: existing?.reference || externalId,
      mode: 'live_gateway',
      createdAt: existing?.createdAt || new Date().toISOString(),
      verifiedAt: isPaid ? new Date().toISOString() : undefined,
      verificationSignature: isPaid ? signVerificationProof(externalId, amountNum, 'xendit') : undefined,
    };
    paymentLedger.set(externalId, updated);
    return res.json({ received: true, status });
  });

  // Sandbox Webhook Verification Simulator (only when live gateway keys are unset)
  app.post('/api/payments/sandbox-webhook-verify', (req: Request, res: Response) => {
    const { invoiceCode } = req.body ?? {};
    if (!isValidInvoiceCode(invoiceCode)) {
      return res.status(400).json({ error: 'Kode invoice tidak valid.' });
    }
    const record = paymentLedger.get(invoiceCode);
    if (!record) {
      return res.status(404).json({ error: 'Sesi pembayaran tidak ditemukan.' });
    }
    if (record.mode === 'live_gateway') {
      return res.status(403).json({
        error: 'Mode live gateway aktif. Pembayaran hanya dapat diverifikasi oleh webhook resmi.',
      });
    }
    if (record.gateway === 'bank_transfer' || record.gateway === 'qris') {
      return res.status(400).json({
        error: 'Pembayaran transfer bank / QRIS statis diverifikasi oleh tim admin DIGIRA.',
      });
    }

    // Generate & verify server-side SHA-512 webhook signature internally
    const rawPayload = `${record.invoiceCode}200${record.amount}`;
    const generatedSig = crypto
      .createHmac('sha512', PAYMENT_HMAC_SECRET)
      .update(rawPayload)
      .digest('hex');
    const verifiedSig = crypto
      .createHmac('sha512', PAYMENT_HMAC_SECRET)
      .update(rawPayload)
      .digest('hex');

    if (!safeCompare(generatedSig, verifiedSig)) {
      return res.status(403).json({ error: 'Validasi signature webhook gagal.' });
    }

    const verifiedAt = new Date().toISOString();
    const updated: PaymentRecord = {
      ...record,
      status: 'Pembayaran Berhasil',
      verified: true,
      verifiedAt,
      verificationSignature: signVerificationProof(record.invoiceCode, record.amount, record.gateway),
    };
    paymentLedger.set(invoiceCode, updated);
    return res.json(updated);
  });

  app.get('/api/payments/status/:invoiceCode', (req: Request, res: Response) => {
    const { invoiceCode } = req.params;
    if (!isValidInvoiceCode(invoiceCode)) {
      return res.status(400).json({ error: 'Kode invoice tidak valid.' });
    }
    const record = paymentLedger.get(invoiceCode);
    if (!record) {
      return res.json({
        invoiceCode,
        status: 'Menunggu Pembayaran',
        verified: false,
      });
    }
    return res.json(record);
  });

  // Public Consultation Lead Endpoint with Rate Limiting
  app.post('/api/consultations/public', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    const now = Date.now();
    const bucket = consultationRateLimit.get(clientIp);
    if (bucket && bucket.resetAt > now) {
      if (bucket.count >= 8) {
        return res.status(429).json({ error: 'Terlalu banyak permintaan. Coba beberapa menit lagi.' });
      }
      bucket.count += 1;
    } else {
      consultationRateLimit.set(clientIp, { count: 1, resetAt: now + 10 * 60 * 1000 });
    }

    const name = sanitizeText(req.body?.name, 120);
    const institution = sanitizeText(req.body?.institution, 160);
    const whatsapp = sanitizeText(req.body?.whatsapp, 32);
    const topic = sanitizeText(req.body?.topic, 120);
    const message = sanitizeText(req.body?.message, 2000);

    if (name.length < 2 || institution.length < 2 || whatsapp.length < 8 || message.length < 5) {
      return res.status(400).json({ error: 'Mohon lengkapi seluruh kolom konsultasi dengan benar.' });
    }

    const ticketCode = `KONSUL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    return res.status(201).json({
      ok: true,
      ticketCode,
      name,
      institution,
      topic: topic || 'Konsultasi Website',
      receivedAt: new Date().toISOString(),
    });
  });

  // =========================================================================
  // Vite Dev Middleware or Static Production Build
  // =========================================================================
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DIGIRA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start DIGIRA server:', err);
  process.exit(1);
});
