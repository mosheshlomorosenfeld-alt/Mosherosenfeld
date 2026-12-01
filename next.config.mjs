/** @type {import('next').NextConfig} */
const repo = 'rosenfeld-productions-website';
const isProd = process.env.NODE_ENV === 'production';
const base = isProd ? `/${repo}` : '';
export default {
  output: 'export',
  basePath: base,
  assetPrefix: isProd ? `/${repo}/` : '',
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: base },
};
