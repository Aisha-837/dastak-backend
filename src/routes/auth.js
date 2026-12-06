const r=require('express').Router();const bcrypt=require('bcryptjs');const {User,Service}=require('../models');const {auth,sign,h}=require('../auth');
const EMAIL=/^\S+@\S+\.\S+$/,PHONE=/^(\+92|0)3\d{9}$/,CNIC=/^\d{5}-?\d{7}-?\d$/;
const bad=(res,m)=>res.status(400).json({message:m});
r.post('/register',h(async(req,res)=>{
 const b=req.body,role=b.role||'customer';
 if(!['customer','provider','admin'].includes(role))return bad(res,'Invalid role');
 if(!b.name||!EMAIL.test(b.email||'')||(b.password||'').length<6)return bad(res,'Name, valid email and password (min 6 chars) required');
 if(!PHONE.test(String(b.phone||'').replace(/[\s-]/g,'')))return bad(res,'Enter a valid Pakistani mobile e.g. 0300-1234567');
 if(role==='admin'&&(!process.env.ADMIN_INVITE_CODE||b.inviteCode!==process.env.ADMIN_INVITE_CODE))return res.status(403).json({message:'Invalid admin invite code'});
 const d={name:b.name.trim(),email:b.email,phone:b.phone,city:b.city,address:b.address,role,status:'approved'};
 if(role==='provider'){
  const s=await Service.findOne({slug:b.serviceSlug});if(!s)return bad(res,'Select a valid service');
  if(!CNIC.test(b.cnic||''))return bad(res,'Enter valid CNIC (13 digits)');
  if(!(Number(b.experience)>=0))return bad(res,'Experience required');
  Object.assign(d,{serviceSlug:s.slug,category:s.category,cnic:b.cnic,experience:Number(b.experience),status:'pending',bio:(b.bio||'').slice(0,300),
   documents:String(b.documents||'').split(',').map(x=>x.trim()).filter(Boolean).slice(0,5)});
 }
 if(await User.findOne({email:b.email.toLowerCase()}))return res.status(409).json({message:'Email already registered'});
 d.password=await bcrypt.hash(b.password,10);
 const u=await User.create(d);const o=u.toObject();delete o.password;
 res.status(201).json({token:sign(u),user:o});}));
r.post('/login',h(async(req,res)=>{
 const u=await User.findOne({email:String(req.body.email||'').toLowerCase()}).select('+password');
 if(!u||!(await bcrypt.compare(String(req.body.password||''),u.password)))return res.status(401).json({message:'Wrong email or password'});
 if(u.blocked)return res.status(403).json({message:'Account blocked. Contact support'});
 const o=u.toObject();delete o.password;res.json({token:sign(u),user:o});}));
r.get('/me',auth,(req,res)=>res.json({user:req.user}));
r.put('/me',auth,h(async(req,res)=>{
 for(const k of ['name','phone','city','address','language'])if(req.body[k]!==undefined)req.user[k]=String(req.body[k]).slice(0,200);
 await req.user.save();res.json({user:req.user});}));
module.exports=r;
