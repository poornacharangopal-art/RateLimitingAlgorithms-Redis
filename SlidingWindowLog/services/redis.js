
const { createClient } = require("redis");

const redis = createClient({
    url: "redis://localhost:6379"
});

redis.on("error", (error) => {
    console.log("Redis Error:", error);
});

const connectRedis = async () => {
    await redis.connect();
    console.log("Redis connected successfully");
};

module.exports = {
    connectRedis,
    redis
};