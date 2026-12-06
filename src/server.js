const app=require('./app');
app.listen(process.env.PORT||5000,()=>console.log('DASTAK API running on port '+(process.env.PORT||5000)));
