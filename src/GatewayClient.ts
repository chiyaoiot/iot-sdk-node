import { ApiClient, type FetchLike } from "./api-client.js";

export type Paginated<T = unknown> = {
  items: T[];
  meta: {
    current_page?: number;
    per_page?: number;
    total?: number;
    [key: string]: unknown;
  };
};

export type GatewayClientOptions = {
  timeoutMs?: number;
  tokenSkewSeconds?: number;
  fetch?: FetchLike;
};

/**
 * iot-gateway 北向 Node SDK 入口。
 * 仅使用应用凭证 appID + secretKey；自动换取并刷新 Bearer token。
 */
export class GatewayClient {
  private readonly api: ApiClient;

  constructor(
    appId: string,
    secretKey: string,
    endpoint: string,
    options: GatewayClientOptions = {},
  ) {
    this.api = new ApiClient(
      appId,
      secretKey,
      endpoint,
      options.timeoutMs ?? 30_000,
      options.tokenSkewSeconds ?? 60,
      options.fetch,
    );
  }

  refreshToken(): Promise<void> {
    return this.api.refreshToken();
  }

  // Products
  listProducts(query: Record<string, string | number | boolean | undefined> = {}): Promise<Paginated> {
    return this.asList(this.api.request("GET", "/products", { query }));
  }

  createProduct(body: Record<string, unknown>): Promise<unknown> {
    return this.api.request("POST", "/products", { json: body });
  }

  getProduct(id: string | number): Promise<unknown> {
    return this.api.request("GET", `/products/${encodeURIComponent(String(id))}`);
  }

  getThingModel(productId: string | number): Promise<unknown> {
    return this.api.request(
      "GET",
      `/products/${encodeURIComponent(String(productId))}/thing-model`,
    );
  }

  // Devices
  listDevices(query: Record<string, string | number | boolean | undefined> = {}): Promise<Paginated> {
    return this.asList(this.api.request("GET", "/devices", { query }));
  }

  createDevice(body: Record<string, unknown>): Promise<unknown> {
    return this.api.request("POST", "/devices", { json: body });
  }

  getDevice(deviceId: string): Promise<unknown> {
    return this.api.request("GET", `/devices/${encodeURIComponent(deviceId)}`);
  }

  updateDevice(deviceId: string, body: Record<string, unknown>): Promise<unknown> {
    return this.api.request("PATCH", `/devices/${encodeURIComponent(deviceId)}`, { json: body });
  }

  // Shadow
  getShadow(deviceId: string): Promise<unknown> {
    return this.api.request("GET", `/devices/${encodeURIComponent(deviceId)}/shadow`);
  }

  updateDesired(deviceId: string, desired: Record<string, unknown>): Promise<unknown> {
    return this.api.request("PUT", `/devices/${encodeURIComponent(deviceId)}/shadow/desired`, {
      json: { desired },
    });
  }

  // Gateways
  listGateways(query: Record<string, string | number | boolean | undefined> = {}): Promise<Paginated> {
    return this.asList(this.api.request("GET", "/gateways", { query }));
  }

  createGateway(body: Record<string, unknown>): Promise<unknown> {
    return this.api.request("POST", "/gateways", { json: body });
  }

  getGateway(gatewayId: string | number): Promise<unknown> {
    return this.api.request("GET", `/gateways/${encodeURIComponent(String(gatewayId))}`);
  }

  async listGatewayDevices(
    gatewayId: string | number,
    query: Record<string, string | number | boolean | undefined> = {},
  ): Promise<Paginated & { gateway?: unknown }> {
    const data = await this.api.request(
      "GET",
      `/gateways/${encodeURIComponent(String(gatewayId))}/devices`,
      { query },
    );
    if (!data || typeof data !== "object") {
      return { items: [], meta: {} };
    }
    const obj = data as { items?: unknown; meta?: unknown; gateway?: unknown };
    return {
      items: Array.isArray(obj.items) ? obj.items : [],
      meta: obj.meta && typeof obj.meta === "object" ? (obj.meta as Paginated["meta"]) : {},
      gateway: obj.gateway,
    };
  }

  /** 将设备绑定（换绑）到指定网关。无独立解绑。 */
  bindDevice(gatewayId: string | number, deviceId: string | number): Promise<unknown> {
    return this.api.request(
      "POST",
      `/gateways/${encodeURIComponent(String(gatewayId))}/bind-device`,
      { json: { device_id: String(deviceId) } },
    );
  }

  // Tasks
  listTasks(query: Record<string, string | number | boolean | undefined> = {}): Promise<Paginated> {
    return this.asList(this.api.request("GET", "/tasks", { query }));
  }

  createTask(body: Record<string, unknown>): Promise<unknown> {
    return this.api.request("POST", "/tasks", { json: body });
  }

  getTask(taskId: string): Promise<unknown> {
    return this.api.request("GET", `/tasks/${encodeURIComponent(taskId)}`);
  }

  // Data
  listEvents(
    deviceId: string,
    query: Record<string, string | number | boolean | undefined> = {},
  ): Promise<Paginated> {
    return this.asList(
      this.api.request("GET", `/devices/${encodeURIComponent(deviceId)}/events`, { query }),
    );
  }

  listCommLogs(
    deviceId: string,
    query: Record<string, string | number | boolean | undefined> = {},
  ): Promise<Paginated> {
    return this.asList(
      this.api.request("GET", `/devices/${encodeURIComponent(deviceId)}/comm-logs`, { query }),
    );
  }

  /** 遥测历史（Influx）。query: from / to / metrics */
  async listTelemetry(
    deviceId: string,
    query: Record<string, string | number | boolean | undefined> = {},
  ): Promise<Paginated> {
    const data = await this.api.request("GET", `/devices/${encodeURIComponent(deviceId)}/telemetry`, {
      query,
    });
    if (!data || typeof data !== "object") {
      return { items: [], meta: {} };
    }
    const obj = data as { items?: unknown; meta?: unknown };
    return {
      items: Array.isArray(obj.items) ? obj.items : [],
      meta: obj.meta && typeof obj.meta === "object" ? (obj.meta as Paginated["meta"]) : {},
    };
  }

  private async asList(promise: Promise<unknown>): Promise<Paginated> {
    const data = await promise;
    if (!data || typeof data !== "object") {
      return { items: [], meta: {} };
    }
    const obj = data as { items?: unknown; meta?: unknown };
    return {
      items: Array.isArray(obj.items) ? obj.items : [],
      meta: obj.meta && typeof obj.meta === "object" ? (obj.meta as Paginated["meta"]) : {},
    };
  }
}
