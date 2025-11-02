const express=require("express");
const router=express.Router({mergeParams:true});
const wrapAsync = require("../utils/wrapAsync.js");
const User=require("../models/user.js")
const passport = require("passport");
const LocalStrategy=require("passport-local");
const { saveRedirectUrl } = require("../middleware.js");

router.get("/signup",(req,res)=>{
    res.render("users/signup.ejs")
})


router.post("/signup",wrapAsync(async(req,res)=>{
    try{
        let {username,email,password}=req.body;
    let newUser=new User({
        email:email,
        username:username
      })
    
      let registeredUser=await User.register(newUser,password);
      req.login(registeredUser,(err)=>{  // here req.login automatically logins the user so no need to login after sign up 
        if(err){
          return next(err);
        }
        else{
          req.flash("success","welcome to wanderlust !")
      res.redirect("/listings");
        }
      })
      
    }
    catch(e){
        req.flash("error",e.message);
        res.redirect("/signup")
    }
}))

router.get("/login",(req,res)=>{
    // console.log(res.locals)
    res.render("../views/users/login.ejs")
})

router.post(
  "/login",
  saveRedirectUrl,
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
  }),
  async (req, res) => {
    req.flash("success","logged in successfully");
    if(res.locals.requestedPath){
      res.redirect(res.locals.requestedPath);
    }
    else{
      res.redirect("/listings");
    }
  }
);

router.get("/logout",(req,res)=>{
    req.logout((err)=>{
        if(err){
           return next(err);
        } 
        req.flash("success","you are logged out now");
        res.redirect("/listings")
    })
})

module.exports=router 