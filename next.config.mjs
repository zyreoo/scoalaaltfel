/** @type {import('next').NextConfig} */
const nextConfig = {
  // Load the Firebase Admin SDK from node_modules at runtime instead of
  // bundling it (it relies on Node-only modules and dynamic requires).
  serverExternalPackages: ["firebase-admin"],
};

export default nextConfig;
