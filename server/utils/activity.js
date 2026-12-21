const ActivityLog = require('../models/ActivityLog');
module.exports=async function logActivity(incident,actor,action,details=''){await ActivityLog.create({incident,actor,action,details})};
