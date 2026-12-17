const {redis}=require('../services/redis');
exports.tokenBucket=async(req,res,next)=>{
    try{
        const userId=req.ip;
        const capacity=10;
        const refillrate=2;//per second
        const key='rate:bucket:${userId}';
        const bucket=await redis.hGetAll(key);
        const now=Date.now();
        let tokens=bucket.tokens?Number(bucket.tokens):capacity;
        let lastrefill=bucket.lastrefill?Number(bucket.lastrefill):now;
        const elapsedtime=(now-lastrefill)/1000;
        tokens=Math.min(capacity,tokens+elapsedtime*refillrate);
        if(tokens<1){
            return res.status(429).json({
                success:false,
                message:"Too Many Request:Try Again Later"
            });
        }
        tokens-=1;
        await redis.hSet(key,{
            tokens:string(tokens),
            lastrefill:string(now)
        });
        redis.pexpire(key,6000),
        next();
    }catch(error){
        console.error(error);
        return res.status(500).json({
            success:false,
            message:"Internal Server"
        });
    }
}