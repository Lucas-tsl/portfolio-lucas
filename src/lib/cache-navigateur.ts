/**
 * Pages et données de navigation (RSC) construites d'avance : le navigateur les revérifie avant de les réutiliser.
 * L'en-tête d'origine (stale-while-revalidate, 30 jours) lui permettait de ressortir les données d'avant une mise en
 * ligne avec le JavaScript d'après : « Cannot read properties of undefined ». Inchangées, elles ne sont pas renvoyées (304).
 */
export function reverifier(req: Request, res: Response): Response {
  if (!res.headers.get("cache-control")?.includes("stale-while-revalidate")) return res;
  const headers = new Headers(res.headers);
  headers.set("cache-control", "public, max-age=0, must-revalidate");
  const nu = (etag: string) => etag.trim().replace(/^W\//, "");
  const etag = res.headers.get("etag");
  const connus = req.headers.get("if-none-match")?.split(",").map(nu);
  if (res.status === 200 && etag && connus?.includes(nu(etag))) {
    void res.body?.cancel();
    headers.delete("content-length");
    return new Response(null, { status: 304, headers });
  }
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}
