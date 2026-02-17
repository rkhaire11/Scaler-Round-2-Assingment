import Redis from "ioredis";

const getRedisUrl = () => {
    if (process.env.REDIS_URL) {
        return process.env.REDIS_URL;
    }
    console.warn("REDIS_URL is not defined, falling back to localhost");
    return "redis://localhost:6379";
};

export const redis = new Redis(getRedisUrl());
