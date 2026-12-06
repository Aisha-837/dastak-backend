const r=require('express').Router();const {Service,Booking}=require('../models');const {optAuth,h}=require('../auth');
// Rule-based bilingual assistant. It only SUGGESTS & GUIDES. It never books, pays or cancels by itself.
r.post('/chat',optAuth,h(async(req,res)=>{
 const msg=String(req.body.message||'').slice(0,300),t=msg.toLowerCase();const ur=/[\u0600-\u06FF]/.test(msg)||req.body.lang==='ur';const say=(e,u)=>ur?u:e;
 if(/bill|بل|bijli ka|electricity|gas|internet bill/.test(t))return res.json({reply:say('Bill payments (electricity, gas, internet) are coming soon in DASTAK. For now you can book a Wi-Fi setup or electrician.','بجلی، گیس اور انٹرنیٹ بل کی ادائیگی جلد آ رہی ہے۔ فی الحال آپ وائی فائی سیٹ اپ یا الیکٹریشن بک کر سکتے ہیں۔'),link:{to:'/services',label:say('Browse services','سروسز دیکھیں')}});
 if(/status|track|my booking|meri booking|booking ka|اسٹیٹس|ٹریک|میری بکنگ|بکنگ کا/.test(t)){
  if(!req.user)return res.json({reply:say('Please login to see your booking status.','بکنگ کا اسٹیٹس دیکھنے کے لیے لاگ ان کریں۔'),link:{to:'/login',label:'Login'}});
  const bs=await Booking.find({customer:req.user._id}).sort('-createdAt').limit(3);
  return res.json({reply:bs.length?bs.map(b=>`• ${b.serviceName} (${b.date}): ${b.status}`).join('\n'):say('You have no bookings yet.','آپ کی کوئی بکنگ نہیں ہے۔'),link:{to:'/my-bookings',label:say('Open My Bookings','میری بکنگز')}})}
 if(/cancel|pay|payment|منسوخ|ادائیگی|کینسل/.test(t))return res.json({reply:say('For your safety I cannot cancel or pay on your behalf. Please do it from My Bookings.','آپ کی حفاظت کے لیے میں خود کینسل یا ادائیگی نہیں کر سکتا۔ براہ کرم "میری بکنگز" سے کریں۔'),link:{to:'/my-bookings',label:say('Open My Bookings','میری بکنگز')}});
 const tok=t.split(/[\s,.?!؟،]+/).filter(x=>x.length>1);const all=await Service.find({active:true});
 const top=all.map(s=>{const hay=[s.name,s.nameUr,s.category,...(s.keywords||[])].join(' ').toLowerCase(),w=hay.split(/\s+/);
  return {s,score:tok.filter(x=>w.includes(x)||(x.length>3&&hay.includes(x))).length}}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,3).map(x=>x.s);
 if(!top.length)return res.json({reply:say('I could not find a matching service. Try words like "AC repair", "plumber", "cleaning", "doctor", "tutor".','مطابقت والی سروس نہیں ملی۔ "اے سی", "پلمبر", "صفائی", "ڈاکٹر", "ٹیوٹر" جیسے الفاظ لکھیں۔'),link:{to:'/services',label:say('Browse all','سب دیکھیں')}});
 res.json({reply:say('Here are services that match. Tap one to choose a provider and book:','یہ سروسز آپ کی ضرورت سے ملتی ہیں۔ کسی ایک پر کلک کر کے بکنگ کریں:'),suggestions:top.map(s=>({slug:s.slug,name:ur?s.nameUr:s.name,price:s.price}))})}));
module.exports=r;
