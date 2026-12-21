const dns = require('node:dns');

if (process.env.NODE_ENV !== 'production') {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
}require('dotenv').config({path:require('path').join(__dirname,'.env')});
if(process.platform==='win32'&&process.env.NODE_ENV==='development'&&process.env.USE_GOOGLE_DNS==='true'){require('node:dns').setServers(['8.8.8.8','8.8.4.4']);}
const express=require('express');const cors=require('cors');const morgan=require('morgan');const connectDB=require('./config/db');const errorHandler=require('./middleware/errorHandler');
const app=express();app.use(cors({origin:process.env.CLIENT_URL||'http://localhost:5173',credentials:true}));app.use(express.json({limit:'1mb'}));if(process.env.NODE_ENV==='development')app.use(morgan('dev'));
app.get('/api/health',(req,res)=>res.json({status:'ok',service:'OpsPilot API'}));app.use('/api/auth',require('./routes/authRoutes'));app.use('/api/services',require('./routes/serviceRoutes'));app.use('/api/incidents',require('./routes/incidentRoutes'));app.use('/api/dashboard',require('./routes/dashboardRoutes'));app.use(errorHandler);
async function start(){await connectDB();const port=process.env.PORT||5000;app.listen(port,()=>console.log(`OpsPilot server running on port ${port}`));}
if(require.main===module){start().catch(error=>{console.error(error);process.exit(1)});}module.exports={app,connectDB,start};
