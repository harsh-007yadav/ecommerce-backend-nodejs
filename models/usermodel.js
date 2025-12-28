const mongoose = require('mongoose');
const validator = require('validator')
const bcrypt = require('bcryptjs');
const { required } = require('nodemon/lib/config');

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:[true , 'please enter your name']

    },
    email:{
        type: String,
        required:[true , 'please enter your email '],
        unique: true,
        lowercase: true,
        validate:[validator.isEmail, 'please enter a valid email addres ']

    },
    role:{
        type: String,
        default: "user"

    },
    password:{
        type: String,
        required:[true , ' please enter a password'],
        minlength: 8,
        select: false
    },

    confirmPassword:{
        type: String,
        required:[true ,' please confirm your password '],
        validate:{
            validator: function(val){
                return val==this.password;
            },
            message: ' password and confirm password does not match '
        }

    }

})
userSchema.pre('save', async function(next){
if(!this.isModified('password')) return next();

this.password = await bcrypt.hash(this.password,12);
this.confirmPassword = undefined;
next();

});

userSchema.methods.comparePasswordInDB = async function(pswd, pswDB){
    return await bcrypt.compare(pswd,pswDB)
}
const User = mongoose.model('User' , userSchema);

module.exports = User;