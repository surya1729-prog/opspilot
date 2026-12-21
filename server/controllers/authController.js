const {validationResult}=require('express-validator');
const User=require('../models/User');
const createToken=require('../utils/token');

exports.register=async(req,res,next)=>{try{const errors=validationResult(req);if(!errors.isEmpty())return res.status(400).json({message:errors.array()[0].msg,errors:errors.array()});const {name,email,password,role}=req.body;if(await User.findOne({email}))return res.status(409).json({message:'Email already registered'});const user=await User.create({name,email,password,role:role==='Admin'?'Admin':'Developer'});const token=createToken(user);res.status(201).json({token,user:{id:user._id,name:user.name,email:user.email,role:user.role}})}catch(e){next(e)}};
exports.login=async(req,res,next)=>{try{const errors=validationResult(req);if(!errors.isEmpty())return res.status(400).json({message:errors.array()[0].msg,errors:errors.array()});const {email,password}=req.body;const user=await User.findOne({email}).select('+password');if(!user||!(await user.comparePassword(password)))return res.status(401).json({message:'Invalid email or password'});const token=createToken(user);res.json({token,user:{id:user._id,name:user.name,email:user.email,role:user.role}})}catch(e){next(e)}};
exports.me=async(req,res)=>res.json({user:req.user});
exports.users=async(req,res,next)=>{try{res.json(await User.find().select('-password').sort({name:1}))}catch(e){next(e)}};
