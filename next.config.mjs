/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: { unoptimized: true },
  // Prisma's rust-free client (generator engineType = "client") reads
  // node_modules/.prisma/client/query_compiler_bg.wasm at request time via
  // fs.readFileSync(path.join(config.dirname, 'query_compiler_bg.wasm')).
  // That dynamically built path is invisible to Next's output file tracing,
  // so without this the .wasm is left out of every Vercel serverless
  // function bundle and each DB-backed request fails at runtime with
  // ENOENT ("Application error: a server-side exception has occurred"),
  // even though build-time prerendering succeeds. Force-trace the whole
  // generated client (wasm + JS glue + schema.prisma) into every function.
  // '/**' is deliberate: with picomatch `contains` semantics it matches
  // every route including '/' (whereas '/**/*' alone misses '/' and
  // single-segment routes like '/books').
  outputFileTracingIncludes: {
    '/**': ['./node_modules/.prisma/client/**'],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '4mb',
    },
  },
};

export default nextConfig;
