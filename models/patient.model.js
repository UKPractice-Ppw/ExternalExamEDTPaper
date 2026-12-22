const mongoose = require('mongoose');

const PatientSchema = mongoose.Schema({
    patientId: {type: String,required: true},
    name: {type: String, required: true},
    age:{type: Number, required: true, min:0,max:100},
    department: {type:String, required:true, enum:['General','Surgery','Pediatrics']},
    fee: {type:Number, required:true, min:0},
    pendingAmount: {type:Number, default:0, min:0},
    isAdmitted: {type:Boolean, default:true}
})

module.exports = mongoose.model('Patient',PatientSchema,'patients');