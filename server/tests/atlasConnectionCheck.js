require('dotenv').config({path:require('path').join(__dirname,'..','.env')});
const mongoose=require('mongoose');

const srv=process.env.MONGODB_URI;
const standard=srv
  .replace('@cluster0.kqjbl4g.mongodb.net/opspilot','@ac-kwgjlsu-shard-00-00.kqjbl4g.mongodb.net:27017,ac-kwgjlsu-shard-00-01.kqjbl4g.mongodb.net:27017,ac-kwgjlsu-shard-00-02.kqjbl4g.mongodb.net:27017/opspilot')
  + '?replicaSet=atlas-kwgjlsu-shard-0&authSource=admin&tls=true';

mongoose.connect(standard,{serverSelectionTimeoutMS:15000})
  .then(async()=>{console.log('MongoDB connection verified');await mongoose.disconnect();process.exit(0);})
  .catch(error=>{console.error(error.name+': '+error.message);process.exit(1);});
