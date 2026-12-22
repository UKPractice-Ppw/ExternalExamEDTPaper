const Redis = require('ioredis');

const redis = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379', {
    lazyConnect: true,
    maxRetriesPerRequest: 1,
});
async function connectRedis()
{
    await redis.connect();
    console.log('Redis Connected Successfully');
}
async function disconnectRedis()
{
    await redis.quit();
    console.log("Redis Disconnected Successfully");
}
async function SetCache(redis,key,value)
{
    return await redis.set(key, JSON.stringify(value));
}
async function GetCache(redis,key)
{
    const data = await redis.get(key);
    return data ? JSON.parse(data): null;
}
async function ExpireCache(redis,key, seconds)
{
    return await redis.expire(key,seconds);
}
async function DeleteCache(redis,key)
{
    return await redis.del(key);
}
module.exports = {
    redis,
    connectRedis,
    disconnectRedis,
    SetCache,
    GetCache,
    ExpireCache,
    DeleteCache
};
