const mongoose = require('mongoose');
const incidentSchema = new mongoose.Schema({
  title:{type:String,required:true,trim:true,maxlength:160,index:true},
  description:{type:String,required:true,trim:true,maxlength:5000},
  severity:{type:String,enum:['Critical','High','Medium','Low'],default:'Medium',index:true},
  status:{type:String,enum:['Open','Investigating','Resolved','Closed'],default:'Open',index:true},
  affectedService:{type:mongoose.Schema.Types.ObjectId,ref:'Service',required:true,index:true},
  assignee:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null,index:true},
  createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}
},{timestamps:true});
incidentSchema.index({title:'text',description:'text'});
module.exports=mongoose.model('Incident',incidentSchema);
