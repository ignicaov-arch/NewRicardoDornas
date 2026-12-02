declare module '../functions/api/*.js' {
  export function onRequestGet(ctx: {
    env?: Record<string, unknown>;
    request: Request;
  }): Promise<Response>;
  export function onRequestPost(ctx: {
    env?: Record<string, unknown>;
    request: Request;
  }): Promise<Response>;
}
