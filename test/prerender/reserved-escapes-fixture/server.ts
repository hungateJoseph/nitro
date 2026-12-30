export default {
  fetch(req: Request) {
    const { pathname, search } = new URL(req.url);
    const body =
      pathname === "/"
        ? `<a href="/tags/c%23">c#</a><a href="/caf%C3%A9">café</a>`
        : `rendered ${pathname}${search}`;
    return new Response(`<!DOCTYPE html><html><body>${body}</body></html>`, {
      headers: { "content-type": "text/html" },
    });
  },
};
