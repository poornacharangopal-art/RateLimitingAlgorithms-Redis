const express = require("express");
const app = express();

app.use(express.json());

// Redis connections
const { connectRedis: connectFixed } = require("./FixedWindowalgorithm/services/redis");
const { connectRedis: connectLog } = require("./SlidingWindowLog/services/redis");
const { connectRedis: connectCounter } = require("./SlidingWindowCounter/services/redis");
const { connectRedis: connectToken } = require("./TokenBucketalgorithm/services/redis");

// Rate-limiting middlewares
const { ratelimiting: FixedWindow } = require("./FixedWindowalgorithm/Middleware/Ratelimiting");
const { ratelimiting: SlidingWindowLog } = require("./SlidingWindowLog/Middleware/Ratelimiting");
const { Slidingwindowcounter } = require("./SlidingWindowCounter/Middleware/RateLimiting");
const { tokenBucket: TokenBucket } = require("./TokenBucketalgorithm/Middleware/RateLimiting");

// Fixed Window
app.get("/fixed-window", FixedWindow, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Fixed Window: Request successful"
    });
});

// Sliding Window Log
app.get("/sliding-window-log", SlidingWindowLog, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Sliding Window Log: Request successful"
    });
});

// Sliding Window Counter
app.get("/sliding-window-counter", Slidingwindowcounter, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Sliding Window Counter: Request successful"
    });
});

// Token Bucket
app.get("/token-bucket", TokenBucket, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Token Bucket: Request successful"
    });
});

const PORT = 3000;

const startServer = async () => {
    try {
        await Promise.all([
            connectFixed(),
            connectLog(),
            connectCounter(),
            connectToken()
        ]);

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
    }
};

startServer();