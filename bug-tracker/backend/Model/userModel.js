import mongoose from 'mongoose'

const ROLES = ['admin', 'developer']

const userSchema = mongoose.Schema({
    userName : {
        type: String,
        required : true,
        trim: true
    },
    email : {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password : {
        type: String,
        required: true
    },
    role : {
        type: String,
        required: true,
        enum: ROLES
    },
    id: {
        type: String,
    }
})

const User = mongoose.model('User', userSchema)
User.ROLES = ROLES

export default User