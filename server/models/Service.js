const mongoose = require('mongoose');
const serviceSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true,unique:true,maxlength:100},
  description:{type:String,default:'',trim:true,maxlength:1000},
  status:{type:String,enum:['Operational','Degraded','Down'],default:'Operational',index:true},
  createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}
},{timestamps:true});
serviceSchema.index({name:'text',description:'text'});
module.exports=mongoose.model('Service',serviceSchema);
