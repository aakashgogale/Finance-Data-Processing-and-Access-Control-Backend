const mongoose = require("mongoose")

async function connectToDB(){
    try {
        await mongoose.connect(process.env.MONGO_URI)
        .then(() => {
            console.log("Connected to DataBase")
        })
    } catch (error) {
        console.error("Error connecting to DataBase:", error)
    }
}

module.exports = connectToDB