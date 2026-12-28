import { IncomingMessage, ServerResponse } from 'node:http';
import { getIacDefinition, ProviderEnum } from '../../../common';
import { FunctionDomain } from '../../../types';
import { ParsedRequest, RouteKind, RouteResponse } from '../../../types/localStack';
import { matchTriggerWithParams } from '../event';
import { parseRequest } from '../localServer';
import { Service } from './plan';

export const routeRequest = (s: Service, req: IncomingMessage, stage: string, strict?: boolean) => {
  const { iac } = s;
  const url = new URL(req.url!, 'http://localhost');
  const parsed = parseRequest(req, true, stage);
  if (!parsed && strict) return;
  const request: ParsedRequest = parsed ?? {
    url: url.pathname,
    rawUrl: url.pathname,
    stage,
    query: Object.fromEntries(url.searchParams),
    method: req.method!,
    kind: RouteKind.SI_EVENTS,
    identifier: '',
  };
  if (request.kind === RouteKind.SI_FUNCTIONS) {
    const fn = iac.functions!.find((f) => f.key === request.identifier);
    if (fn) return { fn, request };
    return;
  }
  if (request.kind !== RouteKind.SI_EVENTS) return;
  const routes =
    iac.events
      ?.filter((e) => !parsed || e.key === request.identifier)
      .flatMap((event) => event.triggers) ?? [];
  for (const trigger of routes) {
    const match = matchTriggerWithParams({ method: request.method, path: request.url }, trigger, {
      exact: iac.provider.name === ProviderEnum.VOLCENGINE,
    });
    if (match.matched) {
      const fn = getIacDefinition(iac, trigger.backend!)!;
      return { fn, request: { ...request, identifier: fn.key, pathParameters: match.params } };
    }
  }
  if (!parsed && !routes.length && iac.functions!.length === 1) {
    const fn = iac.functions![0];
    return { fn, request: { ...request, identifier: fn.key, kind: RouteKind.SI_FUNCTIONS } };
  }
};

// Built-in FC HTTP triggers and Cloud API Gateway deliver different wire envelopes.
export const nativeEvent = (
  s: Service,
  fn: FunctionDomain,
  parsed: ParsedRequest,
  req: IncomingMessage,
  event: unknown,
  id: string,
) => {
  if (
    s.iac.provider.name !== ProviderEnum.ALIYUN ||
    parsed.kind !== RouteKind.SI_FUNCTIONS ||
    !fn.triggers?.http
  )
    return event;
  const { body } = JSON.parse((event as Buffer).toString());
  return Buffer.from(
    JSON.stringify({
      version: 'v1',
      rawPath: parsed.url,
      rawQueryString: new URL(req.url!, 'http://localhost').search.slice(1),
      requestContext: { requestId: id, http: { method: parsed.method, path: parsed.url } },
      headers: req.headers,
      queryParameters: parsed.query,
      body,
      isBase64Encoded: false,
    }),
  );
};

export const sendResponse = (res: ServerResponse, output: RouteResponse) => {
  const { statusCode, headers, body } = output;
  const raw = typeof body === 'string' || Buffer.isBuffer(body);
  res.writeHead(statusCode, {
    ...(!raw ? { 'content-type': 'application/json' } : {}),
    ...headers,
  });
  res.end(raw ? body : JSON.stringify(body ?? {}));
};
