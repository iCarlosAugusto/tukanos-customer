import type { NextRequest } from "next/server";

// Repassa /api para o servidor Traccar, guardando a sessão do locatário num cookie próprio.
//
// O Traccar usa um cookie só, JSESSIONID, e o navegador separa cookies pelo host, não pela porta
// nem pelo site: com o painel da locadora e este site no mesmo host (localhost:8082 e
// localhost:3001, ou o mesmo domínio em produção), um login sobrescrevia a sessão do outro.
// Aqui o navegador só vê SESSION_COOKIE; o JSESSIONID do painel, que o navegador também manda,
// nunca chega ao servidor por este caminho.

const TRACCAR_URL = (process.env.TRACCAR_URL ?? "http://localhost:8082").replace(/\/$/, "");
const TRACCAR_COOKIE = "JSESSIONID";
const SESSION_COOKIE = "tukanos_cliente";

// Cabeçalhos que dizem respeito a esta conexão, não à que vai para o Traccar.
const HOP_HEADERS = ["host", "connection", "content-length", "accept-encoding", "cookie", "keep-alive", "transfer-encoding"];

// O fetch do servidor já entrega o corpo descompactado e com outro tamanho.
const RESPONSE_SKIP = ["content-encoding", "content-length", "transfer-encoding", "connection", "set-cookie"];

async function forward(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const target = `${TRACCAR_URL}/api/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;

  const headers = new Headers(request.headers);
  HOP_HEADERS.forEach((name) => headers.delete(name));
  const session = request.cookies.get(SESSION_COOKIE)?.value;
  if (session) {
    headers.set("cookie", `${TRACCAR_COOKIE}=${session}`);
  }

  const method = request.method;
  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method,
      headers,
      body: method === "GET" || method === "HEAD" ? undefined : await request.arrayBuffer(),
      redirect: "manual",
      cache: "no-store",
    });
  } catch {
    return new Response("Server unavailable", { status: 502, headers: { "content-type": "text/plain" } });
  }

  const responseHeaders = new Headers();
  upstream.headers.forEach((value, name) => {
    if (!RESPONSE_SKIP.includes(name.toLowerCase())) {
      responseHeaders.set(name, value);
    }
  });
  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append(
      "set-cookie",
      cookie.startsWith(`${TRACCAR_COOKIE}=`) ? SESSION_COOKIE + cookie.slice(TRACCAR_COOKIE.length) : cookie,
    );
  }

  return new Response(method === "HEAD" ? null : upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}

export { forward as GET, forward as POST, forward as PUT, forward as DELETE, forward as PATCH, forward as HEAD };
