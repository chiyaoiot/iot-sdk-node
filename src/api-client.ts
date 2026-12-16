import {
  AuthenticationException,
  ForbiddenException,
  GatewayException,
  NotFoundException,
  ServerException,
  TransportException,
  ValidationException,
} from "./errors.js";

export type Envelope = {
  code: number;
  message: string;
  data: unknown;
};

export type FetchLike = typeof fetch;

type RequestOptions = {
  json?: Record<string, unknown> | null;
  query?: Record<string, string | number | boolean | undefined | null>;
  auth?: boolean;
};

export class ApiClient {
  private accessToken: string | null = null;
  private tokenExpiresAt: number | null = null;
  private readonly baseUrl: string;
  private readonly fetchImpl: FetchLike;

  constructor(
    private readonly appId: string,
    private readonly secretKey: string,
    endpoint: string,
    private readonly timeoutMs = 30_000,
    private readonly tokenSkewSeconds = 60,
    fetchImpl?: FetchLike,
  ) {
    this.baseUrl = endpoint.replace(/\/+$/, "");
    this.fetchImpl = fetchImpl ?? fetch;
  }

  async request<T = unknown>(
    method: string,
    path: string,
    options: RequestOptions = {},
  ): Promise<T> {
    const auth = options.auth !== false;
    if (auth) {
      await this.ensureToken();
    }

    let response = await this.send(method, path, options, auth);
    if (auth && response.http === 401) {
      await this.refreshToken();
      response = await this.send(method, path, options, true);
    }

    return this.unwrap<T>(response.body, response.http);
  }

  async refreshToken(): Promise<void> {
    const data = await this.request<{
      access_token?: string;
      expires_in?: number;
    }>("POST", "/auth/token", {
      json: {
        app_id: this.appId,
        secret_key: this.secretKey,
      },
      auth: false,
    });

    if (!data?.access_token) {
      throw new AuthenticationException("Token response missing access_token", 1, 401, data);
    }

    this.accessToken = data.access_token;
    const expiresIn = Number(data.expires_in ?? 7200);
    this.tokenExpiresAt = Math.floor(Date.now() / 1000) + Math.max(60, expiresIn);
  }

  private async ensureToken(): Promise<void> {
    const now = Math.floor(Date.now() / 1000);
    if (
      !this.accessToken ||
      !this.tokenExpiresAt ||
      now >= this.tokenExpiresAt - this.tokenSkewSeconds
    ) {
      await this.refreshToken();
    }
  }

  private async send(
    method: string,
    path: string,
    options: RequestOptions,
    auth: boolean,
  ): Promise<{ http: number; body: Envelope }> {
    const url = new URL(this.baseUrl + (path.startsWith("/") ? path : `/${path}`));
    for (const [key, value] of Object.entries(options.query ?? {})) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
      "Content-Type": "application/json",
    };
    if (auth && this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await this.fetchImpl(url, {
        method,
        headers,
        body: options.json != null ? JSON.stringify(options.json) : undefined,
        signal: controller.signal,
      });
      const raw = await res.text();
      let decoded: Envelope;
      try {
        decoded = raw ? (JSON.parse(raw) as Envelope) : { code: 0, message: "ok", data: null };
      } catch {
        throw new ServerException("Invalid JSON response", 1, res.status, raw);
      }
      return { http: res.status, body: decoded };
    } catch (err) {
      if (err instanceof GatewayException) throw err;
      throw new TransportException(
        err instanceof Error ? `HTTP request failed: ${err.message}` : "HTTP transport error",
        err,
      );
    } finally {
      clearTimeout(timer);
    }
  }

  private unwrap<T>(body: Envelope, http: number): T {
    const code = Number(body.code ?? (http >= 400 ? 1 : 0));
    const message = String(body.message ?? (http >= 400 ? "request failed" : "ok"));
    const data = body.data as T;

    if (http >= 400 || code !== 0) {
      throw this.mapException(message, code, http, body.data);
    }
    return data;
  }

  private mapException(
    message: string,
    code: number,
    http: number,
    data: unknown,
  ): GatewayException {
    if (http === 401) return new AuthenticationException(message, code, http, data);
    if (http === 403) return new ForbiddenException(message, code, http, data);
    if (http === 404) return new NotFoundException(message, code, http, data);
    if (http === 422) return new ValidationException(message, code, http, data);
    if (http >= 500) return new ServerException(message, code, http, data);
    return new GatewayException(message, code, http, data);
  }
}
