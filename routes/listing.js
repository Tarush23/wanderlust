const express=require("express")
const router=express.Router();
const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");
const wrapAsync = require("../utils/wrapAsync.js");
const {isLoggedIn}=require("../middleware.js")
const multer=require("multer"); // multer is used for handling miltuipart-form data
const {storage}= require("../cloudConfig.js")
const upload=multer({storage})


router.get("/", wrapAsync(async (req, res) => {
    let allListings = await Listing.find();
    res.render("listings/index.ejs", { allListings });
  })
);

// New Route
router.get("/new", isLoggedIn, (req,res) => {
    // console.log(res.locals)
    console.log(res.locals.user)

    // here "isLoggedIn" is middleware that checks whether user is logged in or not. if not then he cant create a listing

    res.render("listings/newListing.ejs");
});

// Show Route
router.get("/:id", wrapAsync(async (req,res,next) => {
    let { id } = req.params;
    let data = await Listing.findById(id)
      .populate({ path: "reviews", populate: { path: "author" } })
      .populate("owner");
    console.log(data);
    if (!data){
        req.flash("error","listing you requested does not exist");
        return res.redirect("/listings")
    } 
    res.render("listings/show.ejs",{ data });
}));

// Create Route
router.post("/",upload.single('image'), async (req,res) => {
    if(!req.body){
        throw new ExpressError(400,"send valid data for listing") //? 400 means a bad request i.e. some mistake is made by the client 
        // this error is mentioned so that if anyone tries to send empty data through hoppscoth then its not stored
    }
    let url=req.file.path;
    let filename=req.file.fieldname;
    const new_listing = new Listing(req.body);
    let id=res.locals.user._id
    new_listing.owner=id;
    new_listing.image={url,filename}
    await new_listing.save();
    req.flash("success","new listing created successfully")
    res.redirect("/listings");
    
});




// Edit Route
router.get("/:id/edit",isLoggedIn, wrapAsync(async (req,res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    let originalImageUrl=listing.image.url;
    originalImageUrl=originalImageUrl.replace("/upload","/upload/h_300,w_250");
    if(listing.owner.toString()===res.locals.user._id.toString()){
        res.render("listings/edit.ejs",{ listing,originalImageUrl });
    }
    else{
        req.flash("error","only owner can edit this listng")
        res.redirect(`/listings/${id}`)
    }
}));

// Update Route
router.patch("/:id",isLoggedIn,upload.single('new_image'), wrapAsync(async (req,res) => {
    let { id } = req.params;

    const updatedListing = {
        title: req.body.new_title,
        description: req.body.new_desc,
        price: req.body.new_price,
        country: req.body.new_country,
        location: req.body.new_location,
    };
    let listing=await Listing.findByIdAndUpdate(id, updatedListing);
    if(typeof req.file !=="undefined"){
        let url=req.file.path;
        let filename=req.file.fieldname;
        listing.image={url,filename};
        await listing.save()
    }
    res.redirect(`/listings/${id}`);
}));


// Delete Route
router.delete("/:id",isLoggedIn, wrapAsync(async (req,res) => {
    let { id } = req.params;
    let listing=await Listing.findById(id);
    if(listing.owner.toString()===res.locals.user._id.toString()){
        await Listing.findByIdAndDelete(id);  // this query will call the post middleware in for deleting the reviews also 

        req.flash("success",`${listing.title} listing deleted successfully`)
        res.redirect("/listings");
    }
    else{
        req.flash("error","not allowed to delete this listing")
        res.redirect(`/listings/${id}`)
    }
}));

module.exports=router;