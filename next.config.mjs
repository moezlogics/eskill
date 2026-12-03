/** @type {import('next').NextConfig} */
const nextConfig = {
  // Always put meta tags in <head> for every visitor and crawler (Search Console, WhatsApp, Facebook, Bing)
  htmlLimitedBots: /.*/,
};
export default nextConfig;
