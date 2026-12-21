const mongoose = require('mongoose');
const activitySchema = new mongoose.Schema({
  incident:{type:mongoose.Schema.Types.ObjectId,ref:'Incident',required:true,index:true},
  actor:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  action:{type:String,required:true,enum:['created','updated','status_changed','assigned','commented','deleted']},
  details:{type:String,default:''}
},{timestamps:true});
module.exports=mongoose.model('ActivityLog',activitySchema);
