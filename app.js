if(process.env.NODE_ENV != "production"){
  require('dotenv').config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const Review = require("./models/reviews.js");
const path = require("path"); 
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const passport = require("passport");
const LocalStrategy=require("passport-local");
const User=require("./models/user.js")

const listingRouter=require("./routes/listing.js")
const reviewRouter=require("./routes/review.js")
const userRouter=require("./routes/user.js")

// -------------------- Configurations --------------------
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.engine("ejs", ejsMate);

// -------------------- Middleware --------------------
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));

const mongoURL="mongodb://127.0.0.1:27017/wanderlust"
const dbURL=process.env.ATLASDB_URL

// -------------------- Database Connection --------------------
main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(dbURL);
}

// -------------------- Routes --------------------



const session=require("express-session");
const MongoStore=require("connect-mongo");
const flash = require("connect-flash");

const store=MongoStore.create({
  mongoUrl:dbURL,
  crytpo:{
    secret:process.env.SECRET
  },
  touchAfter:24*3600
})

store.on("error",(err)=>{
  console.log("error in mongo session store",err)
})

const sessionOptions={
  store:store,
  secret:process.env.SECRET,
  resave:false,
  saveUnintialized:true,
  cookie:{
    expires:Date.now()+7*24*60*60*1000,
    maxAge:7*24*60*60*1000,
    httpOnly:true,
  }
};
app.use(session(sessionOptions));
app.use(flash());



// ? configuration of passport 

app.use(passport.initialize()) //Activates Passport in your Express app. Without this, Passport won’t run at all.

app.use(passport.session()) // passport also uses session for  persistent login sessions. Required for login state to survive across multiple requests.

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser()); // user se related info ko session ke andar store karwana so that agin and agian login is not required

passport.deserializeUser(User.deserializeUser()); // user ki info. ko session se remove karna 

app.use((req,res,next)=>{
  res.locals.success=req.flash("success");
  res.locals.error=req.flash("error")
  res.locals.user=req.user;  // it will be undefined if user is not logged in and will have the user info. if the user is logged in
  next();
})

app.get("/demoUser",async (req,res)=>{
  let fakeUser=new User({
    email:"student@gmail.com",
    username:"delta-student01"
  })

  let registeredUser=await User.register(fakeUser,"hellloWorld")
  res.send(registeredUser)
})

app.use("/listings",listingRouter)
app.use("/listings/:id/review",reviewRouter)
app.use("/",userRouter)



// -------------------- Error Handling --------------------
// 404 Error Handler (if no routes match)
app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found!"));
});

// General Error Handler
app.use((err, req, res, next) => {
  let { status = 500, message = "Something went wrong" } = err;
  res.status(status).render("error.ejs",{message});
//   res.status(status).send(message); 
});

// -------------------- Server Start --------------------
app.listen(3000, () => {
  console.log("App is listening on port 3000");
});