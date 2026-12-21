const {validationResult}=require('express-validator');
const Service=require('../models/Service');

exports.list=async(req,res,next)=>{try{const services=await Service.find().populate('createdBy','name email').sort({name:1});res.json({services})}catch(e){next(e)}};
exports.get=async(req,res,next)=>{try{const service=await Service.findById(req.params.id).populate('createdBy','name email');if(!service)return res.status(404).json({message:'Service not found'});res.json({service})}catch(e){next(e)}};
exports.create=async(req,res,next)=>{try{const errors=validationResult(req);if(!errors.isEmpty())return res.status(400).json({message:errors.array()[0].msg,errors:errors.array()});const service=await Service.create({...req.body,createdBy:req.user._id});res.status(201).json({service})}catch(e){next(e)}};
exports.update=async(req,res,next)=>{try{const errors=validationResult(req);if(!errors.isEmpty())return res.status(400).json({message:errors.array()[0].msg,errors:errors.array()});const service=await Service.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true});if(!service)return res.status(404).json({message:'Service not found'});res.json({service})}catch(e){next(e)}};
exports.remove=async(req,res,next)=>{try{const service=await Service.findByIdAndDelete(req.params.id);if(!service)return res.status(404).json({message:'Service not found'});res.json({message:'Service deleted'})}catch(e){next(e)}};
