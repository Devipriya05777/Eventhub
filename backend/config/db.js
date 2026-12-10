const mongoose = require("mongoose");

async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI, {
    dbName: "eventhub",
  });

  console.log("MongoDB connected");
  console.log("DATABASE:", mongoose.connection.name);
  console.log("HOST:", mongoose.connection.host);
}

module.exports = connectDB;
