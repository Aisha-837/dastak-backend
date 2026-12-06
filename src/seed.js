require('dotenv').config();
const mongoose=require('mongoose'),bcrypt=require('bcryptjs');
const {User,Service,Booking,Review,Payment,Complaint,recompute}=require('./models');
// slug|name|nameUr|category|price|image|keywords|popular
const S=`electrician|Electrician|الیکٹریشن|repair|1500|electrician.jpg|bijli wiring switch light electric وائرنگ|1
plumber|Plumber|پلمبر|repair|1200|repair2|pipe tap leakage nal paani پائپ|1
ac-repair|AC Repair & Service|اے سی ریپئر|repair|2500|ac_repair|ac air conditioner cooling gas اے سی|1
refrigerator-repair|Refrigerator Repair|فریج ریپئر|repair|2000|refrigerator_repair.jpg|fridge freezer فریج|0
washing-machine-repair|Washing Machine Repair|واشنگ مشین ریپئر|repair|1800|washing_machine_repair.jpg|washing machine مشین|0
solar-technician|Solar Panel Technician|سولر ٹیکنیشن|repair|5000|solar_service.jpg|solar panel inverter سولر|0
deep-cleaning|Home Deep Cleaning|گھر کی صفائی|cleaning|6000|cleaning|ghar safai clean deep maid صفائی|1
kitchen-cleaning|Kitchen Cleaning|کچن کی صفائی|cleaning|3000|kitchen_cleaning.jpg|kitchen chimney کچن|0
bathroom-cleaning|Bathroom Cleaning|باتھ روم کی صفائی|cleaning|1800|cleaning2|bathroom washroom toilet sanitize باتھ روم|0
sofa-cleaning|Sofa Cleaning|صوفہ صفائی|cleaning|3500|cleaning1_1|sofa couch washing صوفہ|1
carpet-cleaning|Carpet Cleaning|قالین صفائی|cleaning|2500|carpet_cleaning.jpg|carpet rug qaleen قالین|0
cctv-installation|CCTV Installation|سی سی ٹی وی انسٹالیشن|installation|8000|home_install|cctv camera security سی سی ٹی وی|1
tv-installation|TV Wall Mount|ٹی وی انسٹالیشن|installation|1500|homeinstall|tv led wall mount bracket ٹی وی|1
wifi-setup|Internet / Wi-Fi Setup|وائی فائی سیٹ اپ|installation|1000|wifi_repair.jpg|wifi router internet broadband وائی فائی|0
door-lock|Door Lock Installation|دروازے کا لاک|installation|2000|door_lock.jpg|lock smart door تالا لاک|0
water-filter|Water Filter Installation|واٹر فلٹر|installation|2500|home_install2|water filter purifier ro فلٹر|0
laundry|Laundry|لانڈری|homecare|800|homecare|laundry washing clothes kapray dhobi لانڈری|1
ironing|Ironing|استری|homecare|500|ironing.jpg|iron press clothes istri استری|0
home-shifting|Home Shifting|گھر شفٹنگ|homecare|15000|homecare1|shifting moving packing movers شفٹنگ|0
gardening|Gardening|باغبانی|homecare|1500|gardening.jpg|garden lawn plants mali باغبانی|0
roof-waterproofing|Roof Waterproofing|چھت واٹر پروفنگ|homecare|20000|roof_waterproofing.jpg|roof leakage waterproof chhat چھت|0
doctor-consultation|Doctor Consultation|ڈاکٹر سے مشورہ|health|1500|dosctor.jpg|doctor dentist physician clinic appointment ڈاکٹر|0
nurse-at-home|Nurse at Home|گھر پر نرس|health|2500|nurse.jpg|nurse injection drip patient care نرس|0
lab-test-home|Lab Test at Home|گھر پر لیب ٹیسٹ|health|1200|lab_test_at_home_1.jpg|lab test blood sample diagnostic ٹیسٹ|0
home-tutor|Home Tutor|ہوم ٹیوٹر|tutoring|8000|home_tutor.jpg|tutor teacher tuition home ٹیوٹر ٹیوشن|0
online-tutor|Online Tutor|آن لائن ٹیوٹر|tutoring|5000|online_tutor.jpg|online tutor zoom tuition ٹیوٹر|0
quran-teacher|Quran Teacher|قرآن ٹیچر|tutoring|4000|quran_tutor.jpg|quran qari nazra teacher قرآن|0
spa-at-home|Spa at Home|گھر پر سپا|beauty|6000|spa.png|spa massage facial relax سپا مساج|0
salon-at-home|Salon at Home|گھر پر سیلون|beauty|3500|salon_at_home.jpg|salon haircut facial waxing threading manicure pedicure parlour سیلون پارلر|0
makeup-artist|Makeup Artist at Home|گھر پر میک اپ آرٹسٹ|beauty|8000|makeup_artist.jpg|makeup bridal party artist میک اپ|0
hair-color|Hair Color at Home|گھر پر ہیئر کلر|beauty|4500|hair_color.jpg|hair color colour dye بال رنگ|0
mehndi-artist|Mehndi Artist|مہندی آرٹسٹ|beauty|3000|mhndi.png|mehndi henna bridal مہندی|0
mens-grooming|Men's Grooming (Barber)|مردانہ گرومنگ|beauty|1500|mens_grooming.jpg|barber haircut shave beard نائی حجام|0
painter|Painter|پینٹر|repair|8000|painter.jpg|paint wall painting rang رنگ پینٹ|0
carpenter|Carpenter|کارپینٹر|repair|2000|carpenter.jpg|carpenter furniture wood door بڑھئی|0
pest-control|Pest Control|پیسٹ کنٹرول|cleaning|5000|pest_control.jpg|pest termite insects cockroach دیمک کیڑے|0
mattress-cleaning|Mattress Cleaning|گدے کی صفائی|cleaning|3000|mattress_cleaning.jpg|mattress bed گدا|0`.split('\n').map(l=>l.split('|'));
const MF=['Ahmed','Usman','Bilal','Imran','Kamran','Faisal','Hamza','Zeeshan','Naveed','Shahzad','Adnan','Rizwan','Tahir','Asad','Junaid','Waqas'];
const FF=['Ayesha','Sana','Fatima','Hina','Maryam','Zainab','Mehwish','Sidra','Nadia','Rabia','Amna','Kiran','Iqra','Laiba','Hafsa','Komal','Anam','Mahnoor'];
const LN=['Raza','Tariq','Hussain','Qureshi','Ali','Mehmood','Sheikh','Baloch','Akhtar','Khan','Siddiqui','Chaudhry','Abbasi','Memon','Rajput','Mirza','Afridi','Bhatti','Gill','Lashari'];
const CITY={Karachi:'Gulshan-e-Iqbal',Lahore:'Model Town',Islamabad:'F-10',Rawalpindi:'Bahria Town',Peshawar:'University Town',Quetta:'Jinnah Road',Multan:'Cantt',Faisalabad:'Peoples Colony',Hyderabad:'Latifabad',Sialkot:'Cantt',Gujranwala:'Satellite Town',Abbottabad:'Mandian',Gilgit:'Jutial',Muzaffarabad:'Chattar Domel',Sukkur:'Barrage Colony',Bahawalpur:'Model Town A'};
const CITIES=Object.keys(CITY),addr=(i,c)=>`House ${10+i*7}, Street ${i%12+1}, ${CITY[c]}, ${c}`;
// women providers for services where the reference photo shows a lady / female-friendly services
const FEMALE=['laundry','ironing','deep-cleaning','kitchen-cleaning','nurse-at-home','lab-test-home','home-tutor','online-tutor','spa-at-home','salon-at-home','makeup-artist','hair-color','mehndi-artist'];
async function seedAll(){
 await Promise.all([User,Service,Booking,Review,Payment,Complaint].map(M=>M.deleteMany({})));
 const pw=await bcrypt.hash('Password@123',10);
 const svcs=await Service.insertMany(S.map(([slug,name,nameUr,category,price,img,kw,pop])=>({slug,name,nameUr,category,price:+price,image:img?`/images/${img.includes('.')?img:img+'.jpg'}`:'',keywords:kw.split(' '),popular:pop==='1',
  description:`Verified ${name.toLowerCase()} experts at your doorstep. Clear starting price, on-time service.`})));
 await User.create({name:'DASTAK Admin',email:'admin@dastak.pk',password:pw,role:'admin',phone:'03001234567',city:'Islamabad'});
 let k=0;const provs=[];
 for(const s of svcs){for(let j=0;j<2;j++,k++){
  const f=FEMALE.includes(s.slug),first=(f?FF:MF)[(k*3+j)%(f?FF.length:MF.length)],last=LN[(k*7+j*5)%LN.length],city=CITIES[(k*5+j*3)%CITIES.length];
  provs.push({name:`${first} ${last}`,email:`${first}.${last}${k}@dastak.pk`.toLowerCase(),password:pw,role:'provider',phone:`03${[0,1,2,3,4][k%5]}${String(10000000+k*371911).slice(0,8)}`.slice(0,11),city,address:addr(k,city),
   serviceSlug:s.slug,category:s.category,experience:2+(k%9),cnic:`${35202+k}-${String(1234567+k*11).slice(0,7)}-${k%9+1}`,documents:['https://example.com/cnic.pdf'],
   bio:`${2+(k%9)} years of experience in ${s.name}.`,status:'approved',rating:0})}}
 const P=await User.insertMany(provs);
 const C=await User.insertMany([['Hira Tariq','Lahore'],['Ali Haider','Karachi'],['Sadia Iqbal','Islamabad'],['Murtaza Jatoi','Hyderabad'],['Noor Fatima','Peshawar'],['Bakhtiar Khan','Quetta']].map(([name,city],i)=>({
  name,city,email:`${name.split(' ')[0].toLowerCase()}@mail.pk`,password:pw,role:'customer',phone:`0312${3456700+i}`,address:addr(i+3,city)})));
 const R=[['Bohat acha kaam, waqt par pohanche! 👍',5],['سروس بہترین تھی، شکریہ',5],['Very professional and clean work.',4],['Rates thore high thay magar kaam perfect.',4],['Highly recommended for Lahore families.',5],['Time pe aaye aur saaf suthra kaam kiya.',5]];
 for(let i=0;i<R.length;i++){const s=svcs[[0,6,9,15,11,1][i]],p=P.find(x=>x.serviceSlug===s.slug),c=C[i];
  const b=await Booking.create({customer:c._id,provider:p._id,service:s._id,serviceSlug:s.slug,serviceName:s.name,price:s.price,date:'2026-05-10',time:'11:00',address:c.address,city:c.city,status:'completed',paid:true,paymentMethod:'easypaisa',reviewed:true});
  await Payment.create({booking:b._id,customer:c._id,provider:p._id,amount:s.price,method:'easypaisa',txnId:'FAKE-SEED'+i});
  await Review.create({booking:b._id,customer:c._id,provider:p._id,serviceName:s.name,rating:R[i][1],comment:R[i][0]});await recompute(p._id)}
 // give other providers a starting rating so "top-rated" looks good
 await User.updateMany({role:'provider',ratingCount:0},[{$set:{rating:{$round:[{$add:[4,{$rand:{}}]},1]},ratingCount:{$toInt:{$multiply:[{$rand:{}},40]}}}}]);
 console.log('Seeded ✅  admin@dastak.pk / Password@123 | customers: hira@mail.pk, ali@mail.pk... / Password@123 | providers: see Compass (users collection) / Password@123');
}
module.exports=seedAll;
if(require.main===module)mongoose.connect(process.env.MONGO_URI).then(seedAll).then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
