const mongoose=require('mongoose');
let p;
// cached connection => works in Vercel serverless
module.exports=()=>{if(!p){mongoose.set('strictQuery',true);p=mongoose.connect(process.env.MONGO_URI,{serverSelectionTimeoutMS:8000}).catch(e=>{p=null;throw e})}return p};
