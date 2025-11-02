module.exports.isLoggedIn=(req,res,next)=>{
    // console.log(req.user); // iif user is not logged in then req.user will be empty
    if(!req.isAuthenticated()){
        req.flash("error","you must be logged in to create listing");
        let requestedPath=req.originalUrl;
        // store this requested path in session object
        req.session.requestedPath=requestedPath;
        return res.redirect("/login")
    }
    next();
}

module.exports.saveRedirectUrl=(req,res,next)=>{
    if(req.session.requestedPath){
        res.locals.requestedPath=req.session.requestedPath;
    }
    next()
}