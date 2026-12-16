export async function startServer() {
  process.env.CORS_ORIGIN ||= 'http://localhost:5173';
  const { default: app } = await import('../app.js');
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = (
    path,
    {
      cookies,
      body,
      method,
      origin = process.env.CORS_ORIGIN,
      headers = {},
    } = {}
  ) =>
    fetch(base + path, {
      method: method || (body ? 'POST' : 'GET'),
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(cookies ? { Cookie: cookies } : {}),
        ...(origin ? { Origin: origin } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  const cookieHeader = (response) =>
    response.headers.getSetCookie()
      .map((cookie) => cookie.split(';', 1)[0])
      .join('; ');
  const cookieValue = (response, name) => {
    const cookie = response.headers.getSetCookie()
      .find((value) => value.startsWith(`${name}=`));
    return cookie?.split(';', 1)[0].slice(name.length + 1);
  };
  return {
    request,
    cookieHeader,
    cookieValue,
    close: () =>
  new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
    server.closeAllConnections();
  }),
  };
}
