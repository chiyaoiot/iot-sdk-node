import { describe, expect, it, vi } from "vitest";
import { AuthenticationException, GatewayClient } from "../src/index.js";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("GatewayClient", () => {
  it("listDevices auto fetches token", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse(200, {
          code: 0,
          message: "ok",
          data: {
            access_token: "tok_test",
            token_type: "Bearer",
            expires_in: 7200,
            app_id: "app_x",
          },
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse(200, {
          code: 0,
          message: "ok",
          data: {
            items: [{ id: 1, device_key: "dev-1", device_status: "ACTIVE" }],
            meta: { current_page: 1, per_page: 20, total: 1 },
          },
        }),
      );

    const client = new GatewayClient("app_x", "sk_x", "http://example.test/api/v1", {
      fetch: fetchMock as unknown as typeof fetch,
    });

    const page = await client.listDevices();
    expect(page.items).toHaveLength(1);
    expect((page.items[0] as { device_key: string }).device_key).toBe("dev-1");
    expect(page.meta.total).toBe(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("invalid credentials throw AuthenticationException", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(401, {
        code: 1,
        message: "Invalid app_id or secret_key",
        data: null,
      }),
    );

    const client = new GatewayClient("app_x", "sk_x", "http://example.test/api/v1", {
      fetch: fetchMock as unknown as typeof fetch,
    });

    await expect(client.listDevices()).rejects.toBeInstanceOf(AuthenticationException);
  });

  it("listGateways and bindDevice hit expected paths", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse(200, {
          code: 0,
          message: "ok",
          data: {
            access_token: "tok_test",
            token_type: "Bearer",
            expires_in: 7200,
            app_id: "app_x",
          },
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse(200, {
          code: 0,
          message: "ok",
          data: {
            items: [{ id: 1, gateway_sn: "gw-1", gateway_kind: "edge" }],
            meta: { current_page: 1, per_page: 20, total: 1 },
          },
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse(200, {
          code: 0,
          message: "bound",
          data: { gateway_id: 1, gateway_sn: "gw-1", device: { id: 9 } },
        }),
      );

    const client = new GatewayClient("app_x", "sk_x", "http://example.test/api/v1", {
      fetch: fetchMock as unknown as typeof fetch,
    });

    const page = await client.listGateways();
    expect(page.items).toHaveLength(1);
    const bound = await client.bindDevice("gw-1", "dev-key");
    expect((bound as { gateway_sn: string }).gateway_sn).toBe("gw-1");
    expect(fetchMock).toHaveBeenCalledTimes(3);

    const bindArg = fetchMock.mock.calls[2][0] as URL | string;
    expect(String(bindArg)).toContain("/gateways/gw-1/bind-device");
  });
});
