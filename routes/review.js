const express=require("express");
const router=express.Router({mergeParams:true});
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const Review = require("../models/reviews.js");
const {isLoggedIn}=require("../middleware.js")



// review route
router.post("/",isLoggedIn,wrapAsync(async(req,res)=>{
  let {rating,comment}=req.body;
  let {id}=req.params;
  let listing=await Listing.findById(id);
  let newReview = new Review(req.body);
  newReview.author=res.locals.user;
  req.flash("success","new Review added");

  listing.reviews.push(newReview)
  await newReview.save();
  await listing.save();
  res.redirect(`/listings/${id}`);
}))

router.delete("/:reviewId",isLoggedIn,wrapAsync(async(req,res)=>{
  let {id,reviewId}=req.params;
  console.log(req.params);
  let review=await Review.findById(reviewId);
  if(review.author._id.toString()===res.locals.user._id.toString()){
    await Review.findByIdAndDelete(reviewId);
  await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}})
  res.redirect(`/listings/${id}`);
  }
  else{
    req.flash("error","you cannot delete this comment")
    res.redirect(`/listings/${id}`);
  }
}))


module.exports=router;
