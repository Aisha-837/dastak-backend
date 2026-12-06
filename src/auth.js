const jwt=require('jsonwebtoken');const {User}=require('./models');
exports.h=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
exports.sign=u=>jwt.sign({id:u._id},process.env.JWT_SECRET,{expiresIn:'7d'});
const load=async req=>{const t=(req.headers.authorization||'').replace('Bearer ','');if(!t)return null;
 try{const d=jwt.verify(t,process.env.JWT_SECRET);const u=await User.findById(d.id);return u&&!u.blocked?u:null}catch{return null}};
// 1) JWT check. Role is read from DB (not from token) so it cannot be forged
exports.auth=async(req,res,next)=>{const u=await load(req);if(!u)return res.status(401).json({message:'Please login first'});req.user=u;next()};
exports.optAuth=async(req,res,next)=>{req.user=await load(req);next()};
// 2) Role check (RBAC)
exports.allow=(...roles)=>(req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({message:'Access denied: your role cannot do this'});
