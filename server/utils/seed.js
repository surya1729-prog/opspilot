require('dotenv').config();
const mongoose=require('mongoose');
const bcrypt=require('bcryptjs');
const connectDB=require('../config/db');
const User=require('../models/User');
const Service=require('../models/Service');
const Incident=require('../models/Incident');

async function seed(){await connectDB();await Promise.all([User.deleteMany({}),Service.deleteMany({}),Incident.deleteMany({})]);const password=await bcrypt.hash('Password123!',12);const users=await User.insertMany([{name:'OpsPilot Admin',email:'admin@opspilot.local',password,role:'Admin'},{name:'Developer One',email:'developer@opspilot.local',password,role:'Developer'}]);const services=await Service.insertMany([{name:'API Gateway',description:'Public API routing and authentication',status:'Operational',createdBy:users[0]._id},{name:'Database Cluster',description:'Primary application database',status:'Degraded',createdBy:users[0]._id},{name:'Email Worker',description:'Transactional email processing',status:'Operational',createdBy:users[0]._id}]);await Incident.insertMany([{title:'API latency increase',description:'Requests to public API endpoints are experiencing elevated latency.',severity:'High',status:'Investigating',affectedService:services[0]._id,assignee:users[1]._id,createdBy:users[0]._id},{title:'Database connection retries',description:'Application workers are retrying database connections intermittently.',severity:'Critical',status:'Open',affectedService:services[1]._id,assignee:users[1]._id,createdBy:users[0]._id},{title:'Email delivery delay resolved',description:'The queue backlog was cleared and delivery is normal.',severity:'Medium',status:'Resolved',affectedService:services[2]._id,assignee:users[1]._id,createdBy:users[0]._id}]);console.log('Demo data seeded: admin@opspilot.local / Password123!');await mongoose.disconnect()}
seed().catch(error=>{console.error(error);process.exit(1)});
