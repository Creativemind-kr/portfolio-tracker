import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  // 이 사이트 자체와 천안점 교육부 대시보드 안에서만 화면을 띄울 수 있게
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self' https://cnedu.vercel.app" }],
      },
    ];
  },
};

export default nextConfig;
