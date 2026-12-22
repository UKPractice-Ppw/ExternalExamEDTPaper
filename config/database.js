const mongoose = require('mongoose');

async function connectDB()
{
    const {MONGODB_URI} = process.env;
    if(!MONGODB_URI)
    {
        throw new Error('Set MONGODB_URI in .env file');
    }
    const dbName = 'exam_hospital'
    await mongoose.connect(MONGODB_URI,{dbName});
    console.log("MongoDB Connected successfully: DBname : ",dbName);
}

async function disconnectDB()
{
    await mongoose.disconnect();
    console.log("Database Disconnected successfully");
}
module.exports = {connectDB,disconnectDB};
