require('dotenv').config();
const {connectDB,disconnectDB} = require('./config/database');
const {connectRedis,disconnectRedis} = require('./config/redis');
const {RunPaper} = require('./services/patient.service');

async function main()
{
    try
    {
        await connectDB();
        try
        {
            await connectRedis();
        }
        catch
        {
            throw new Error("Redis COnnection Failed");
        }
        await RunPaper();
        console.log("All Paper Tasks have been completed successfully");
    }
    catch(err)
    {
        if(err.name === 'MongoServerError' || err.name === 'MongoServerSelectionError')
        {
            console.log("DataBase Connection failed Check Atlas Cluster")
        }
        else
        {
            console.log("Error Occured: ",err.message);
        }
        process.exitCode= 1;
    }
    finally
    {
        await disconnectDB();
        await disconnectRedis();
    }
}
main();
