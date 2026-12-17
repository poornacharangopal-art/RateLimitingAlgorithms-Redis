const {redis}=require("../services/redis");
const {randomUUID}=require("crypto");
//we use redis sorted set also know as zset 
exports.ratelimiting=async(req,res,next)=>{
    try{
    const userid=req.ip;
    const key='rate_limiting:${userid}';
    const limit=5;
    const windowsize=60*1000;
    const now=Date.now();
    const mintime=now-windowsize;
    //1.remove all older timestamps 
    await redis.zRemRangeByScore(key,0,mintime);
    //2.number of requests 
    const count=await redis.zCard(key);
    if(count>=limit){
        return res.status(429).json({
            success:false,
            message:"To many Requests,Try Again Later"
        });
    }
    await redis.zAdd(key,{
        score:now,
        value:randomUUID()
    });
    await redis.pexpire(key,windowsize);
    next();
}catch(error){
    next(error);
}
}