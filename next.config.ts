import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    /* config options here */
    devIndicators: false,
    // Allow ngrok tunnel for development - explicit configuration
    allowedDevOrigins:
        process.env.NODE_ENV === "development"
            ? [
                  "https://semiorthodox-felipe-unblenchingly.ngrok-free.dev",
                  "semiorthodox-felipe-unblenchingly.ngrok-free.dev",
                  "*.ngrok-free.dev",
                  "http://localhost:3000",
                  "https://localhost:3000",
                  "localhost:3000",
              ]
            : [],
};

export default nextConfig;
