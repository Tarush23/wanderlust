const mongoose=require("mongoose");
const Schema=mongoose.Schema;
const passportLocalMongoose=require("passport-local-mongoose");

const userSchema=new Schema({
    email:{
        type:String,
        required:true,
    },
})
userSchema.plugin(passportLocalMongoose);
// passport-local-mongoose adds username + password fields automatically:
// username
// hash
// salt

module.exports = mongoose.model('User', userSchema);