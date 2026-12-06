const r=require('express').Router();const {Booking,Service,User,Review,Payment,Complaint,recompute}=require('../models');const {auth,allow,h}=require('../auth');
const today=()=>new Date(Date.now()+5*36e5).toISOString().slice(0,10); // Pakistan time
const bad=(res,m)=>res.status(400).json({message:m});
// OWNERSHIP CHECK: booking must belong to logged-in user in given field (customer/provider)
const mine=async(req,res,field)=>{const b=await Booking.findById(req.params.id);
 if(!b){res.status(404).json({message:'Booking not found'});return null}
 if(String(b[field])!==String(req.user._id)){res.status(403).json({message:'This booking does not belong to you'});return null}return b};

// ---------- CUSTOMER ----------
r.post('/bookings',auth,allow('customer'),h(async(req,res)=>{
 const b=req.body;for(const k of ['serviceSlug','providerId','date','time','address','city'])if(!String(b[k]||'').trim())return bad(res,'Missing field: '+k);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(b.date)||b.date<today())return bad(res,'Choose a valid future date');
 const s=await Service.findOne({slug:b.serviceSlug,active:true});if(!s)return res.status(404).json({message:'Service not found'});
 const p=await User.findOne({_id:b.providerId,role:'provider',status:'approved',blocked:false,serviceSlug:s.slug});
 if(!p)return bad(res,'Provider not available for this service');
 // price always comes from server, never from client
 res.status(201).json(await Booking.create({customer:req.user._id,provider:p._id,service:s._id,serviceSlug:s.slug,serviceName:s.name,price:s.price,
  date:b.date,time:b.time,address:b.address.trim().slice(0,250),city:b.city,note:String(b.note||'').slice(0,300)}))}));
r.get('/bookings/mine',auth,allow('customer'),h(async(req,res)=>res.json(await Booking.find({customer:req.user._id}).populate('provider','name phone city rating').sort('-createdAt'))));
r.patch('/bookings/:id/cancel',auth,allow('customer'),h(async(req,res)=>{
 const b=await mine(req,res,'customer');if(!b)return;if(!['pending','accepted'].includes(b.status))return bad(res,'Booking cannot be cancelled now');
 b.status='cancelled';await b.save();res.json({message:'Booking cancelled'})}));
// FAKE PAYMENT (demo only - no real money, no gateway)
r.post('/bookings/:id/pay',auth,allow('customer'),h(async(req,res)=>{
 const b=await mine(req,res,'customer');if(!b)return;const method=req.body.method;
 if(!['cash','jazzcash','easypaisa','card'].includes(method))return bad(res,'Invalid payment method');
 if(b.paid)return bad(res,'Already paid');if(b.status==='cancelled')return bad(res,'Booking is cancelled');
 const p=await Payment.create({booking:b._id,customer:b.customer,provider:b.provider,amount:b.price,method,txnId:'FAKE-'+Date.now().toString(36).toUpperCase()});
 b.paid=true;b.paymentMethod=method;await b.save();res.json({message:'Demo payment successful ✅ (no real money moved). Txn: '+p.txnId})}));
r.post('/bookings/:id/review',auth,allow('customer'),h(async(req,res)=>{
 const b=await mine(req,res,'customer');if(!b)return;const rt=parseInt(req.body.rating);
 if(b.status!=='completed')return bad(res,'You can review only completed jobs');if(b.reviewed)return bad(res,'Already reviewed');if(!(rt>=1&&rt<=5))return bad(res,'Rating 1-5');
 await Review.create({booking:b._id,customer:b.customer,provider:b.provider,serviceName:b.serviceName,rating:rt,comment:String(req.body.comment||'').slice(0,400)});
 b.reviewed=true;await b.save();await recompute(b.provider);res.json({message:'Thanks for your review!'})}));
r.get('/reviews',h(async(req,res)=>res.json(await Review.find().sort('-createdAt').limit(6).populate('customer','name city').populate('provider','name'))));
r.post('/complaints',auth,allow('customer','provider'),h(async(req,res)=>{
 if(!req.body.subject||!req.body.message)return bad(res,'Subject and message required');
 res.status(201).json(await Complaint.create({user:req.user._id,booking:req.body.bookingId||undefined,subject:String(req.body.subject).slice(0,100),message:String(req.body.message).slice(0,500)}))}));

// ---------- PROVIDER ----------
const NEXT={pending:['accepted','cancelled'],accepted:['in_progress','cancelled'],in_progress:['completed']};
r.get('/provider/bookings',auth,allow('provider'),h(async(req,res)=>
 res.json(await Booking.find({provider:req.user._id}).populate('customer','name phone city').sort('-createdAt'))));
r.patch('/provider/bookings/:id/status',auth,allow('provider'),h(async(req,res)=>{
 if(req.user.status!=='approved')return res.status(403).json({message:'Your account is awaiting admin approval'});
 const b=await mine(req,res,'provider');if(!b)return;const to=req.body.status;
 if(!(NEXT[b.status]||[]).includes(to))return bad(res,`Cannot change ${b.status} → ${to}`);
 b.status=to;await b.save();res.json(b)}));
r.get('/provider/earnings',auth,allow('provider'),h(async(req,res)=>{
 const list=await Payment.find({provider:req.user._id}).populate('booking','serviceName date').sort('-createdAt');
 const gross=list.reduce((a,p)=>a+p.amount,0);res.json({gross,fee:Math.round(gross*.1),net:Math.round(gross*.9),list})}));
module.exports=r;
