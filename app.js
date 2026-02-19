require('dotenv').config();
const PORT = process.env.PORT || 3000;
const express = require('express');
const app = express();
const path = require('path');
const usermodel = require("./models/user");
const taskmodel = require("./models/task");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const Key = process.env.JWT_SECRET;

app.use(express.json())
app.use(express.urlencoded({ extended:true }))
app.use(cookieParser());

app.set('view engine', "ejs")
app.use(express.static(path.join(__dirname,"/public")))

//for sign up page click krne ke baad button
app.post("/signup",async function(req,res){

    // checking  user exist krta h ya nai
    const data =  await usermodel.findOne({ email : req.body.email })
    if(data) {
        res.send("User Already exist");
    }
    else 
    {
        // password ko ek hash mai convert krenge through bcrypting
        await bcrypt.genSalt(10, function(err, salt) {
    bcrypt.hash(req.body.password, salt, function(err, hash) {
        req.body.password = hash;

        // user ko store krenge memory mai 
        usermodel.create(req.body)

        // email ko token bnakr cookie mai denge
        let token = jwt.sign(req.body.email, Key);
    
    //token ko cookie mai save kr diya through token name
    res.cookie("token",token);
    res.redirect("/home");
    })
    })
    
}
})

//login wale page ke liye normal open krne ke liye
app.get("/login",function(req,res){
    res.render("login");
})

//login wale button pr click krne ke baad
app.post("/login",async function(req,res){
    const data = await usermodel.findOne({ email:req.body.email })

    // check if the password matches or not
    bcrypt.compare(req.body.password,data.password,function(err,result){
        if(result)
        {
            let token = jwt.sign(req.body.email,Key);
            res.cookie("token",token);
            res.redirect("/home")
        }
        else
           res.send("Something went wrong!")
    })
})

//home pr jane ke baad
app.get("/home",async function(req,res){
    const token = req.cookies.token;
    if(!token)
        res.redirect("/");
    else{
        const user = jwt.verify(token,Key);
    const userdata = await usermodel.findOne({email : user})
    const usertask = await taskmodel.find({ userId : userdata._id});
    // ejs page pr data object ki trh bhejenge
       res.render("home",{userdata : userdata , usertask : usertask });
    }
})

app.post("/addtask",async function(req,res){
    const token = req.cookies.token;
    const user = jwt.verify(token,Key);
    const userdata = await usermodel.findOne({email : user})
    const task = await taskmodel.create({ userId : userdata._id, task : req.body.task })
    res.json({ success : true , id : task._id });
})

app.post("/deletetask",async function(req,res){
    const token = req.cookies.token;
    const user = jwt.verify(token,Key);
    const userid =await usermodel.findOne({ email : user});
    const taskid = req.body._id;
    await taskmodel.findOneAndDelete({ userId : userid._id, _id : taskid});
    res.redirect("/home");
})

//ye normal signup page pr jane ke liye
app.get("/",function(req,res){
    const token = req.cookies.token;
    res.render("index");
})

app.listen(PORT);