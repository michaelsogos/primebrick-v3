import { createHash, createHmac } from 'node:crypto';

function sha256Hex(data) {
  return createHash('sha256').update(data).digest('hex');
}

function hmac(key, data) {
  return createHmac('sha256', key).update(data).digest();
}

function encodeRfc3986(value) {
  return encodeURIComponent(String(value)).replace(/[!'()*]/g, (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`);
}

function encodePath(path) {
  return path.split('/').map((part) => encodeRfc3986(part)).join('/');
}

function canonicalQuery(query) {
  return Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => [encodeRfc3986(key), encodeRfc3986(value)])
    .sort(([ak, av], [bk, bv]) => (ak === bk ? av.localeCompare(bv) : ak.localeCompare(bk)))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');
}

function normalizeHeaderValue(value) {
  return String(value).trim().replace(/\s+/g, ' ');
}

function amzDates(date = new Date()) {
  const iso = date.toISOString().replace(/[:-]|\.\d{3}/g, '');
  return { amz_date: iso, short_date: iso.slice(0, 8) };
}

export class S3SigV4Client {
  constructor({ endpoint, access_key, secret_key, region = 'us-east-1' }) {
    this.endpoint = new URL(endpoint);
    this.accessKey = access_key;
    this.secretKey = secret_key;
    this.region = region;
    this.service = 's3';
  }

  signingKey(shortDate) {
    const kDate = hmac(`AWS4${this.secretKey}`, shortDate);
    const kRegion = hmac(kDate, this.region);
    const kService = hmac(kRegion, this.service);
    return hmac(kService, 'aws4_request');
  }

  urlFor(path, query = {}) {
    const encodedPath = encodePath(path);
    const qs = canonicalQuery(query);
    return `${this.endpoint.origin}${encodedPath}${qs ? `?${qs}` : ''}`;
  }

  canonicalHeaders(headers) {
    const normalized = new Map();
    for (const [key, value] of Object.entries(headers)) {
      normalized.set(key.toLowerCase(), normalizeHeaderValue(value));
    }
    const names = [...normalized.keys()].sort();
    return {
      names,
      canonical: names.map((name) => `${name}:${normalized.get(name)}\n`).join(''),
    };
  }

  async request(method, path, { query = {}, headers = {}, body = Buffer.alloc(0), date = new Date(), timeout_ms = 15_000 } = {}) {
    const payload = Buffer.isBuffer(body) ? body : Buffer.from(String(body));
    const payloadHash = sha256Hex(payload);
    const { amz_date, short_date } = amzDates(date);
    const signedHeadersInput = {
      ...headers,
      host: this.endpoint.host,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amz_date,
    };
    const canonicalHeaders = this.canonicalHeaders(signedHeadersInput);
    const qs = canonicalQuery(query);
    const canonicalRequest = [
      method.toUpperCase(),
      encodePath(path),
      qs,
      canonicalHeaders.canonical,
      canonicalHeaders.names.join(';'),
      payloadHash,
    ].join('\n');
    const scope = `${short_date}/${this.region}/${this.service}/aws4_request`;
    const stringToSign = [
      'AWS4-HMAC-SHA256',
      amz_date,
      scope,
      sha256Hex(canonicalRequest),
    ].join('\n');
    const signature = createHmac('sha256', this.signingKey(short_date)).update(stringToSign).digest('hex');
    const authorization = `AWS4-HMAC-SHA256 Credential=${this.accessKey}/${scope}, SignedHeaders=${canonicalHeaders.names.join(';')}, Signature=${signature}`;
    const response = await fetch(this.urlFor(path, query), {
      method,
      signal: AbortSignal.timeout(timeout_ms),
      headers: {
        ...headers,
        'x-amz-content-sha256': payloadHash,
        'x-amz-date': amz_date,
        authorization,
      },
      body: method === 'GET' || method === 'HEAD' ? undefined : payload,
    });
    const responseBody = Buffer.from(await response.arrayBuffer());
    return {
      status: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      body: responseBody,
      text: responseBody.toString('utf8'),
    };
  }

  presign(method, path, { query = {}, expires_seconds = 300, date = new Date() } = {}) {
    const { amz_date, short_date } = amzDates(date);
    const scope = `${short_date}/${this.region}/${this.service}/aws4_request`;
    const signedQuery = {
      ...query,
      'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
      'X-Amz-Credential': `${this.accessKey}/${scope}`,
      'X-Amz-Date': amz_date,
      'X-Amz-Expires': String(expires_seconds),
      'X-Amz-SignedHeaders': 'host',
    };
    const canonicalHeaders = `host:${this.endpoint.host}\n`;
    const canonicalRequest = [
      method.toUpperCase(),
      encodePath(path),
      canonicalQuery(signedQuery),
      canonicalHeaders,
      'host',
      'UNSIGNED-PAYLOAD',
    ].join('\n');
    const stringToSign = [
      'AWS4-HMAC-SHA256',
      amz_date,
      scope,
      sha256Hex(canonicalRequest),
    ].join('\n');
    const signature = createHmac('sha256', this.signingKey(short_date)).update(stringToSign).digest('hex');
    return this.urlFor(path, { ...signedQuery, 'X-Amz-Signature': signature });
  }
}

export async function unsignedRequest(endpoint, method, path, { query = {}, headers = {}, body, timeout_ms = 15_000 } = {}) {
  const base = new URL(endpoint);
  const encodedPath = encodePath(path);
  const qs = canonicalQuery(query);
  const payload = body === undefined ? undefined : Buffer.isBuffer(body) ? body : Buffer.from(String(body));
  const response = await fetch(`${base.origin}${encodedPath}${qs ? `?${qs}` : ''}`, {
    method,
    signal: AbortSignal.timeout(timeout_ms),
    headers,
    body: method === 'GET' || method === 'HEAD' ? undefined : payload,
  });
  const responseBody = Buffer.from(await response.arrayBuffer());
  return {
    status: response.status,
    headers: Object.fromEntries(response.headers.entries()),
    body: responseBody,
    text: responseBody.toString('utf8'),
  };
}
