export class GatewayException extends Error {
  readonly apiCode: number;
  readonly httpStatus: number | null;
  readonly payload: unknown;

  constructor(
    message: string,
    apiCode = 1,
    httpStatus: number | null = null,
    payload: unknown = null,
  ) {
    super(message);
    this.name = "GatewayException";
    this.apiCode = apiCode;
    this.httpStatus = httpStatus;
    this.payload = payload;
  }
}

export class AuthenticationException extends GatewayException {
  constructor(message: string, apiCode = 1, httpStatus: number | null = 401, payload: unknown = null) {
    super(message, apiCode, httpStatus, payload);
    this.name = "AuthenticationException";
  }
}

export class ForbiddenException extends GatewayException {
  constructor(message: string, apiCode = 1, httpStatus: number | null = 403, payload: unknown = null) {
    super(message, apiCode, httpStatus, payload);
    this.name = "ForbiddenException";
  }
}

export class NotFoundException extends GatewayException {
  constructor(message: string, apiCode = 1, httpStatus: number | null = 404, payload: unknown = null) {
    super(message, apiCode, httpStatus, payload);
    this.name = "NotFoundException";
  }
}

export class ValidationException extends GatewayException {
  constructor(message: string, apiCode = 1, httpStatus: number | null = 422, payload: unknown = null) {
    super(message, apiCode, httpStatus, payload);
    this.name = "ValidationException";
  }
}

export class ServerException extends GatewayException {
  constructor(message: string, apiCode = 1, httpStatus: number | null = 500, payload: unknown = null) {
    super(message, apiCode, httpStatus, payload);
    this.name = "ServerException";
  }
}

export class TransportException extends GatewayException {
  constructor(message: string, cause?: unknown) {
    super(message, 1, null, cause);
    this.name = "TransportException";
  }
}
