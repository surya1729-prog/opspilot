const Incident=require('../models/Incident');
const Service=require('../models/Service');

exports.overview=async(req,res,next)=>{try{const [total,open,investigating,resolved,closed,services,recent] = await Promise.all([
Incident.countDocuments(),Incident.countDocuments({status:'Open'}),Incident.countDocuments({status:'Investigating'}),Incident.countDocuments({status:'Resolved'}),Incident.countDocuments({status:'Closed'}),Service.find().sort({name:1}),Incident.find().populate('affectedService','name status').populate('assignee','name').populate('createdBy','name').sort({createdAt:-1}).limit(8)
]);const severity=await Incident.aggregate([{$group:{_id:'$severity',count:{$sum:1}}}]);const status=await Incident.aggregate([{$group:{_id:'$status',count:{$sum:1}}}]);res.json({stats:{total,open,investigating,resolved,closed},services,recent,severity,status})}catch(e){next(e)}};
