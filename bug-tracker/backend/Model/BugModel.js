import mongoose from 'mongoose'

const PRIORITIES = ['1', '2', '3'] // 1 = High, 2 = Moderate, 3 = Low

const BugSchema = mongoose.Schema({
    title : { type : String, required : true, trim : true, maxlength : 200 },
    version : String,
    priority : { type : String, required : true, enum : PRIORITIES },
    steps : { type : String, required : true },
    details : { type : String, required : true },
    creator : String,   // user id of the admin who reported the bug
    name : String,      // userName of the creator (used by the UI)
    assigned : String,  // userName of the assigned developer
    devResponse : String,
    isResolved : {
        type : Boolean,
        default : false,
    },
    createdOn : {
        type : Date,
        default : Date.now,
    }
})

const Bug = mongoose.model('Bug', BugSchema)
export default Bug