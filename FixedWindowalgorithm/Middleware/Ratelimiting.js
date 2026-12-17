const {redis}=require("../services/redis");
exports.ratelimiting=async(req,res,next)=>{
    try{
        const ip=req.ip;
        const key='rate_limiting:${ip}';
        const window=60;
        const limit=5;
        const count=await redis.incr(key);
        if(count==1){
            await redis.expire(key,window)
        }
        if(count>=limit){
            return res.status(429).json({
                success:false,
                message:"To many requests,Try Again later"
            });
        }
        next();
    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Internal Server error "
        })
        //or
        //next(error)
    }
}