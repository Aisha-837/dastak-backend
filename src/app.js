require('dotenv').config();
const express=require('express'),cors=require('cors'),connect=require('./db');
const app=express();const o=process.env.CLIENT_URL;
app.use(cors({origin:o?o.split(','):true}));app.use(express.json({limit:'1mb'}));
app.get('/',(q,s)=>s.json({app:'DASTAK API',ok:true}));
let seeded; // first request on an EMPTY database auto-seeds demo data (services, providers, admin)
app.use(async(q,s,n)=>{try{await connect();
 if(!seeded)seeded=(async()=>{const {User,Service}=require('./models');if(!(await Service.countDocuments())&&!(await User.countDocuments()))await require('./seed')()})().catch(console.error);
 await seeded;n()}catch(e){n(e)}});
app.use('/api/auth',require('./routes/auth'));
app.use('/api',require('./routes/public'));
app.use('/api',require('./routes/bookings'));
app.use('/api/admin',require('./routes/admin'));
app.use('/api/ai',require('./routes/ai'));
app.use((q,s)=>s.status(404).json({message:'Route not found'}));
app.use((e,q,s,n)=>{console.error(e);s.status(e.name==='CastError'||e.name==='ValidationError'?400:500).json({message:e.name==='CastError'?'Invalid id':e.message||'Server error'})});
module.exports=app;
