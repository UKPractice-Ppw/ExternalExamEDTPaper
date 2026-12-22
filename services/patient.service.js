const Patient = require('../models/patient.model');
const {redis,SetCache,GetCache,ExpireCache,DeleteCache} = require('../config/redis')

const CACHE_KEY = 'patients:all';
const CACHE_TTL = 60;

function display(label,value)
{
    console.log(`\n${label}`);
    console.log(JSON.stringify(value,null,2));
}

async function fetchAllPatients()
{
    const cacheproducts = await GetCache(redis,CACHE_KEY);
    if(cacheproducts) return {source:'cache', patients: cacheproducts};

    const patients = await Patient.find({}).lean();
    await SetCache(redis,CACHE_KEY,patients);
    await ExpireCache(redis,CACHE_KEY,CACHE_TTL);
    return {source:'db', patients};
}

async function RunPaper()
{
    const invalid = new Patient({
        patientId: 'P_ER',
        name: 'Invalid Patient',
        age: 150,
        department:'General',
        fee: 20,
        pendingAmount: 30,
        isAdmitted: true
    });
    try
    {
        await invalid.validate();
    }
    catch(err)
    {
        console.log("Expected Error of Age: ",err.errors.age.message);
    }
    console.log("Does P_ER Exist? ",Boolean(await Patient.exists({patientId:'P_ER'})));

    const p1top3 =[
        {
            patientId: 'P01',
            name: 'Riya Shah',
            age: 34,
            department:'General',
            fee: 450,
            pendingAmount: 500,
            isAdmitted: true
        },
        {
            patientId: 'P02',
            name: 'Karan Patel',
            age: 52,
            department:'Surgery',
            fee: 650,
            pendingAmount: 0,
            isAdmitted: true
        },
        {
            patientId: 'P03',
            name: 'Meena Desai',
            age: 8,
            department:'Pediatrics',
            fee: 300,
            pendingAmount: 0,
            isAdmitted: false
        }
    ];
    await Patient.insertMany(p1top3);
    display("Inserted p01 to p03 using InsertMany", p1top3);

    const p4 = new Patient({
            patientId: 'P04',
            name: 'Arjun Nair',
            age: 45,
            department:'Surgery',
            fee: 550,
            pendingAmount: 200,
            isAdmitted: true        
    });
    await Patient.create(p4);
    const p5 = new Patient({
            patientId: 'P05',
            name: 'Sana Khan',
            age: 29,
            department:'General',
            fee: 250,
            pendingAmount: 0,
            isAdmitted: true
    });
    await Patient.create(p5);
    display("Added P04 and P05 using create: ", [p4,p5]);

    const displaynameandfee =await Patient.find({},{name:1,fee:1,_id:0});
    display("Name and Fee of all Patients are: ", displaynameandfee);

    const feegt400 =await Patient.find({fee:{$gt:400}}).sort({fee:-1});
    display("Patients with fee gt 400 sorted descending: ", feegt400);

    const admitedandPS =await Patient.find({$and:[{department:{$in:['Surgery','Pediatrics']}},{isAdmitted:true}]});
    display('Patients admitted in surgery or pediatrics: ',admitedandPS);

    const updatefee =await Patient.updateMany({department:'General'},{$inc:{fee:50}});
    display("Fees Updated by 50 for general patients: ",updatefee);

    const dischargep2 =await Patient.findOneAndUpdate({patientId:'P02'},{$set:{isAdmitted:false}},{returnDocument:'after',runValidators:true});
    display("Patient P02 discharged: ", dischargep2);

    const deletep3 =await Patient.deleteOne({patientId:'P03'});
    const count =await Patient.countDocuments();
    display("the number of patients remaining: ",count);

    await DeleteCache(redis,CACHE_KEY);
    display("First cache call: (return source:db): ", await fetchAllPatients());
    display("Second cache call: (return source:cache): ", await fetchAllPatients());

    await Patient.updateOne({patientId:'P05'},{$set:{fee:275}});
    await DeleteCache(redis,CACHE_KEY);
    display("Patients Updated Cache call from db: ", await fetchAllPatients());

}

module.exports = {RunPaper};