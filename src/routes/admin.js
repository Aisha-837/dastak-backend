const r=require('express').Router();const {User,Service,Booking,Payment,Complaint,Review,recompute}=require('../models');const {auth,allow,h}=require('../auth');
r.use(auth,allow('admin')); // every admin route: JWT + admin role
const bad=(res,m)=>res.status(400).json({message:m});
r.get('/stats',h(async(req,res)=>{
 const [customers,providers,pendingProviders,bookings,openComplaints,rev]=await Promise.all([User.countDocuments({role:'customer'}),User.countDocuments({role:'provider'}),
  User.countDocuments({role:'provider',status:'pending'}),Booking.countDocuments(),Complaint.countDocuments({status:'open'}),Payment.aggregate([{$group:{_id:null,t:{$sum:'$amount'}}}])]);
 const gross=rev[0]?rev[0].t:0;res.json({customers,providers,pendingProviders,bookings,openComplaints,gross,revenue:Math.round(gross*.1)})}));
r.get('/users',h(async(req,res)=>{const q=req.query.role?{role:req.query.role}:{role:{$ne:'admin'}};res.json(await User.find(q).sort('-createdAt').limit(300))}));
r.patch('/users/:id/block',h(async(req,res)=>{const u=await User.findById(req.params.id);if(!u||u.role==='admin')return bad(res,'Cannot change this user');u.blocked=!!req.body.blocked;await u.save();res.json(u)}));
r.patch('/providers/:id/status',h(async(req,res)=>{
 if(!['approved','rejected'].includes(req.body.status))return bad(res,'Invalid status');
 const u=await User.findOneAndUpdate({_id:req.params.id,role:'provider'},{status:req.body.status},{new:true});u?res.json(u):res.status(404).json({message:'Provider not found'})}));
const F=['slug','name','nameUr','category','description','price','image','keywords','active','popular'];
const pick=b=>{const d={};F.forEach(k=>{if(b[k]!==undefined)d[k]=b[k]});if(typeof d.keywords==='string')d.keywords=d.keywords.split(',').map(x=>x.trim()).filter(Boolean);
 if(d.price!==undefined)d.price=Number(d.price);if(!d.slug&&d.name)d.slug=d.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');return d};
r.get('/services',h(async(q,s)=>s.json(await Service.find().sort('category name'))));
r.post('/services',h(async(req,res)=>res.status(201).json(await Service.create(pick(req.body)))));
r.put('/services/:id',h(async(req,res)=>res.json(await Service.findByIdAndUpdate(req.params.id,pick(req.body),{new:true}))));
r.delete('/services/:id',h(async(req,res)=>{await Service.findByIdAndDelete(req.params.id);res.json({message:'Deleted'})}));
r.get('/bookings',h(async(q,s)=>s.json(await Booking.find().populate('customer','name').populate('provider','name').sort('-createdAt').limit(300))));
r.get('/payments',h(async(q,s)=>s.json(await Payment.find().populate('customer','name').populate('provider','name').sort('-createdAt').limit(300))));
r.get('/complaints',h(async(q,s)=>s.json(await Complaint.find().populate('user','name role').sort('-createdAt'))));
r.patch('/complaints/:id',h(async(req,res)=>res.json(await Complaint.findByIdAndUpdate(req.params.id,{status:'resolved',reply:String(req.body.reply||'').slice(0,500)},{new:true}))));
r.get('/reviews',h(async(q,s)=>s.json(await Review.find().populate('customer','name').populate('provider','name').sort('-createdAt').limit(200))));
r.delete('/reviews/:id',h(async(req,res)=>{const v=await Review.findByIdAndDelete(req.params.id);if(v)await recompute(v.provider);res.json({message:'Deleted'})}));
module.exports=r;
