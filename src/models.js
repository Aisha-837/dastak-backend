const m=require('mongoose');const {Schema}=m;const ref=n=>({type:Schema.Types.ObjectId,ref:n});
const M=(n,s)=>m.models[n]||m.model(n,s);
exports.User=M('User',new Schema({name:{type:String,required:true,trim:true},email:{type:String,required:true,unique:true,lowercase:true,trim:true},phone:String,
 password:{type:String,required:true,select:false},role:{type:String,enum:['customer','provider','admin'],default:'customer'},city:String,address:String,language:{type:String,default:'en'},
 serviceSlug:String,category:String,experience:Number,cnic:String,documents:[String],bio:String,
 status:{type:String,enum:['pending','approved','rejected'],default:'approved'},rating:{type:Number,default:0},ratingCount:{type:Number,default:0},blocked:{type:Boolean,default:false}},{timestamps:true}));
exports.Service=M('Service',new Schema({slug:{type:String,unique:true},name:String,nameUr:String,category:String,description:String,price:Number,image:String,keywords:[String],popular:{type:Boolean,default:false},active:{type:Boolean,default:true}},{timestamps:true}));
exports.Booking=M('Booking',new Schema({customer:ref('User'),provider:ref('User'),service:ref('Service'),serviceSlug:String,serviceName:String,price:Number,date:String,time:String,address:String,city:String,note:String,
 status:{type:String,enum:['pending','accepted','in_progress','completed','cancelled'],default:'pending'},paid:{type:Boolean,default:false},paymentMethod:String,reviewed:{type:Boolean,default:false}},{timestamps:true}));
exports.Review=M('Review',new Schema({booking:{...ref('Booking'),unique:true},customer:ref('User'),provider:ref('User'),serviceName:String,rating:{type:Number,min:1,max:5},comment:String},{timestamps:true}));
exports.Payment=M('Payment',new Schema({booking:ref('Booking'),customer:ref('User'),provider:ref('User'),amount:Number,method:String,txnId:String,status:{type:String,default:'success'}},{timestamps:true}));
exports.Complaint=M('Complaint',new Schema({user:ref('User'),booking:ref('Booking'),subject:String,message:String,status:{type:String,enum:['open','resolved'],default:'open'},reply:String},{timestamps:true}));
exports.recompute=async pid=>{const a=await exports.Review.aggregate([{$match:{provider:pid}},{$group:{_id:null,avg:{$avg:'$rating'},n:{$sum:1}}}]);
 await exports.User.findByIdAndUpdate(pid,{rating:a[0]?+a[0].avg.toFixed(1):0,ratingCount:a[0]?a[0].n:0})};
