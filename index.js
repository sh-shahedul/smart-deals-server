 const express = require('express')
 require('dotenv').config()
 const cors = require('cors');
 const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
 const app = express()
 const port = process.env.PORT||3000

app.use(cors())
app.use(express.json())

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.wbmojlp.mongodb.net/?appName=Cluster0`;


const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});


async function run() {
  try {
    await client.connect();
     const db = client.db("db");
     //cpllectopn
    const productsCollection = db.collection("products");
    const bidsCollection = db.collection('bids')
    const usrsCollection = db.collection('users')

   //users api

   app.post('/users',async(req,res)=>{
     const newUser = req.body

     const email = req.body.email;
     const query = {email:email}
     const existingUser = await usrsCollection.findOne(query)
     if(existingUser){
      res.send({message:'user already exisist .do not need to insert'})
     }
     
   else{
      const result = await usrsCollection.insertOne(newUser);
      res.send(result)
   }
   })




     //products api
   app.get('/products',async(req,res)=>{
        // const peojectField ={title:1,price_min:1,price_max :1, category:1 }
        //  const cursor = productsCollection.find().sort({price_min:1}).skip(3).limit(4).project(peojectField)
        console.log(req.query)
        const email = req.query.email;
        const query={}
        if(email){
            query.email=email
        }
          const cursor = productsCollection.find(query)
         const result = await cursor.toArray();
         res.send(result)

   })
   app.get('/latest-product',async(req,res)=>{
        const cursor = productsCollection.find().sort({created_at:-1}).limit(6)
        const result  = await cursor.toArray()
        res.send(result)

   })





   app.get('/products/:id',async(req,res)=>{
        const id = req.params.id
        const query ={_id: id}
         const result = await productsCollection.findOne(query)
         res.send(result)
   })

   app.post('/products',async(req,res)=>{
        const newProduct = req.body;
        const result = await productsCollection.insertOne(newProduct);
        res.send(result)
   })
   app.patch('/products/:id',async(req,res)=>{
    const id =req.params.id;
    const updateProduct= req.body
    const query = {_id : new ObjectId(id)}
    const update = { 
        $set: { 
            name: updateProduct.name, 
            price: updateProduct.price ,
        }};
        // const options = {};
        const result = await productsCollection.updateOne(query, update);
        res.send(result)
   })

 app.delete('/products/:id',async(req,res)=>{
          const  id= req.params.id;
          const query = {_id : new ObjectId(id)}
          const result = await productsCollection.deleteOne(query);
          res.send(result) 

 })

  //bids releted api
  app.get('/bids',async(req,res)=>{

   console.log(req.query)
   const email = req.query.email
   const query={}
   if(email){
    query.buyer_email=email
   }
     const cursor = bidsCollection.find(query);
  const result = await cursor.toArray();
  res.send(result)

  })
   app.get('/products/bids/:productId',async(req,res)=>{
    const productId = req.params.productId
    const  query= {product:productId}
    const cursor =  bidsCollection.find(query).sort({bid_price:-1})
    const result = await cursor.toArray();
    res.send(result)
  })


  app.get('/bids/:id',async(req,res)=>{
    const id = req.params.id;
    const query = {_id :new ObjectId(id)};
    const result = await bidsCollection.findOne(query)
    res.send(result)
  })

  

  app.post('/bids',async(req,res)=>{
    const newbid =req.body;
    const result = await bidsCollection.insertOne(newbid)
    res.send(result)
  })

 



  app.delete('/bids/:id',async(req,res)=>{
        const id  = req.params.id;
        const query = { _id: new ObjectId(id) };
        const result = await bidsCollection.deleteOne(query);
        res.send(result)
  }) 




    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {

  }
}
run().catch(console.dir);
app.get('/', (req, res) =>{
      res.send('smart dealis server running')
})
app.listen(port, () => {
    console.log(`smart dealis server running on port ${port}`)
})