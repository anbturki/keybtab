# Website

The home page and docs at [keybtab.aliturki.com](https://keybtab.aliturki.com), made with Fumadocs on Next.js and exported as static files. Pages live in `content/docs`.

```bash
bun install
bun run dev         # http://localhost:3575
bun run typecheck
bun run build       # writes out/
```

`DOCS_ORIGIN` sets the address used in link previews. The live keyboard and the lesson counts are read from `../src/lib`.

This folder has its own `bun.lock` and is not part of the package that gets published.
