const {redis}=require("../services/redis");
exports.Slidingwindowcounter=async(req,res,next)=>{
    try{
        const userId=req.ip;
        const limit=10;
        const windowsize=60;
        const now=Math.floor(Date.now()/1000)//converting milliseconds to seconds
        //remember the Date.now() number of milliseconds from january 1 ,1970 to current 
        const currentwindow=Math.floor(now/windowsize);
        const previouswindow=currentwindow-1;
        const currentkey='rate:${userId}:${currentwindow}';
        const previouskey='rate:${userId}:${previouswindow}';
        const[currentcount,previouscount]=await promise.all([
            redis.get(currentkey),
            redis.get(previouskey)
        ]);
        const current=Number(currentcount||0);
        const previous=Number(previouscount||0);
        //promise.race->returns the response of first setteled promise (either success or failure)
        //promise.all->waits untill all completed 
        const elapsedtime=now%windowsize;
        const weight=(windowsize-elapsedtime)/windowsize;
        const estimatecount=weight*previous+current;
        if(estimatecount>=limit){
            return res.status(429).json({
                success:false,
                message:"Too many requests:Try Again Later"
            });
        }
        await redis.incr(current);
        await redis.expire(current,2*windowsize);
        next();
    }catch(error){
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"Internal Server Error"
        });
    }
}