const express = require("express")
const app = express()
const mongoose = require("mongoose")
const path = require("path")
const cors = require("cors")
const jwt = require("jsonwebtoken")
const Products = require("./models/products")
const multer = require("multer")
const User = require("./models/user")
const Admin = require("./models/admin")
require("dotenv").config()


const port = process.env.PORT || 3000;
const url = process.env.MONGO_URL;

app.use("/images", express.static(path.join(__dirname, "upload/images")))
app.use(express.json());
app.use(cors())

mongoose.connect(url)



const storage = multer.diskStorage({
    destination: "./upload/images",
    filename: (req, file, cb)=>{
        return cb(null, `${file.fieldname}_${Date.now()}${path.extname(file.originalname)}`)
    }
})
const upload = multer({storage:storage})
app.post("/upload", upload.single("product"), (req,res)=>{
    res.json({        
    success: true,
        image_url: `http://localhost:${port}/images/${req.file.filename}`
    })
})

const fetchAdmin = async (req, res, next) => {
  const token = req.header("auth-token");
  if (!token) {
    return res.status(401).json({ error: "Access denied, token missing" });
  }

  try {
    const data = jwt.verify(token, process.env.JWT_KEY); // same secret used at login
    req.adminId = data.admin.id; // store admin id for later use
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid token" });
  }
};

module.exports = fetchAdmin;

app.post("/addproduct", fetchAdmin, async(req,res)=>{
    let product = await Products.find()
     let id;
        if(product.length>0){
            let last_product_array = product.slice(-1);
            let last_product = last_product_array[0];
            id=last_product.id+1;
        }else{
            id=1
        }
    const products = new Products({
        id: id,
        name: req.body.name,
        image: req.body.image,
        category: req.body.category,
        subcategory:req.body.subcategory,
        new_price: req.body.new_price,
        old_price: req.body.old_price
    })
    console.log(products)
    await products.save()
    console.log("saved")
    res.json({
        success: true,
        name: req.body.name
    })
})

app.post("/removeproduct", async(req,res)=>{
    await Products.findOneAndDelete({id : req.body.id})
    console.log("removed")
      res.json({
        success: "true",
        name: req.body.name
    })
})
app.get("/allproducts", async(req,res)=>{
   let product = await Products.find({})
   console.log("all product fetched")
    res.send(product)
})

app.post("/signup", async (req, res) => {
    let existingUser = await User.findOne({ email: req.body.email })
    if (existingUser) {
        return res.status(400).json({ success: false, error: "existing user" })
    }

    let cart = {}
    for (let i = 0; i < 300; i++) cart[i] = 0

    const newUser = new User({
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        cartData: cart,
    })

    await newUser.save()

    const token = jwt.sign(
        { user: { id: newUser._id } },
        process.env.JWT_KEY
    )

    res.json({ success: true, token })
})


app.post("/login", async (req, res) => {
    let checkuser = await User.findOne({ email: req.body.email })

    if (!checkuser) {
        return res.json({ success: false, error: "wrong email" })
    }

    const passcompare = req.body.password === checkuser.password

    if (!passcompare) {
        return res.json({ success: false, error: "wrong password" })
    }

    const token = jwt.sign(
        { user: { id: checkuser._id } },
        process.env.JWT_KEY
    )

    res.json({ success: true, token })
})





app.post("/adminlogin", async (req, res) => {
    const { email, password } = req.body;

    // find admin in database
    let admin = await Admin.findOne({ email });
    if (!admin) {
        return res.status(400).json({ success: false, error: "Wrong email" });
    }

    // check password
    if (admin.password !== password) {
        return res.status(400).json({ success: false, error: "Wrong password" });
    }

    // create JWT token
    const token = jwt.sign(
        { admin: { id: admin._id } },
        process.env.JWT_KEY,
        { expiresIn: "1h" }
    );

    res.json({ success: true, token });
});


const createAdmin = async () => {
  try {
    const admin = new Admin({
      name: "Super Admin",
      email: "admin@example.com",
      password: "admin123" // optionally hash
    });

    await admin.save();
    console.log("Admin created successfully!");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

createAdmin();

const fetchuser = async(req, res, next)=>{
    const token = req.header("auth-token")
    if(!token){
        res.status(401).send({error: "please authentication using valid token"})
    }else{
        try{
            const data = jwt.verify(token, process.env.JWT_KEY)
            req.user = data.user;
            next()
        }catch(error){
           res.status(401).send({error: "please authenticate using a valid token "})
        }
    }
}

app.post("/addtocart", fetchuser, async(req,res)=>{
    console.log("Added", req.body.itemId)
    let userData = await User.findOne({_id:req.user.id});
    userData.cartData[req.body.itemId]+= 1;
    await User.findByIdAndUpdate(({_id:req.user.id}, {cartData: userData.cartData}))
    res.send("Added")
})

app.post("/removefromcart", fetchuser, async(req,res)=>{
    console.log("removed", req.body.itemId)
     let userData = await User.findOne({_id:req.user.id});
     if(userData.cartData[req.body.itemId]>0)
    userData.cartData[req.body.itemId]-= 1;
    await User.findByIdAndUpdate(({_id:req.user.id}, {cartData: userData.cartData}))
    res.send("Removed")
})

app.post("/getcart", fetchuser, async(req,res)=>{
    console.log("getcartd")
    let userData = await User.findOne({_id:req.user.id})
    res.json(userData.cartData);
})

app.listen(port, (error)=>{
    if(!error){
        console.log(`server is running in ${port}` )
    
    }else{
        console.log("error", error)
    }
})