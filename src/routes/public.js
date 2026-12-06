const r=require('express').Router();const {Service,User}=require('../models');const {CATEGORIES}=require('../constants');const {h}=require('../auth');
r.get('/categories',(q,s)=>s.json(CATEGORIES));
r.get('/services',h(async(req,res)=>{
 const q={active:true};if(req.query.category)q.category=req.query.category;if(req.query.popular)q.popular=true;
 if(req.query.q){const rx=new RegExp(String(req.query.q).slice(0,40).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i');q.$or=[{name:rx},{nameUr:rx},{keywords:rx},{description:rx}]}
 res.json(await Service.find(q).sort('category name'))}));
r.get('/services/:slug',h(async(req,res)=>{const s=await Service.findOne({slug:req.params.slug,active:true});s?res.json(s):res.status(404).json({message:'Service not found'})}));
r.get('/providers',h(async(req,res)=>{
 const q={role:'provider',status:'approved',blocked:false};if(req.query.service)q.serviceSlug=req.query.service;
 res.json(await User.find(q).select('name city rating ratingCount experience serviceSlug bio').sort('-rating -ratingCount').limit(req.query.top?8:30))}));
module.exports=r;
