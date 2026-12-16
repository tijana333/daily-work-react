export async function request(path, method = "GET", body) {
  const response = await fetch("/api/" + path, {
    method,
    credentials: "include",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(20000),
    ...(body === undefined
      ? {}
      : {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
  });
  const text = await response.text();
  return {
    status: response.status,
    ok: response.ok,
    data: text ? JSON.parse(text) : null,
  };
}
