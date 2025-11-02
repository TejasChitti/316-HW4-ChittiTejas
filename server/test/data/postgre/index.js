const dotenv = require("dotenv").config({ path: __dirname + "/../../../.env" });
const { Sequelize } = require("sequelize");

async function clearTable(model, tableName) {
  try {
    await model.destroy({ where: {}, truncate: true, cascade: true });
    console.log(tableName + " cleared");
  } catch (err) {
    console.log(err);
  }
}

async function fillTable(model, tableName, data) {
  for (let i = 0; i < data.length; i++) {
    await model.create(data[i]);
  }
  console.log(tableName + " filled");
}

async function resetPostgre() {
  // Import Sequelize models
  const { User, Playlist } = require("../../../models/sequelize-models");
  const testData = require("../example-db-data.json");

  console.log("Resetting the PostgreSQL DB");

  // Clear tables (order matters due to foreign keys)
  await clearTable(Playlist, "Playlist");
  await clearTable(User, "User");

  // Fill tables
  await fillTable(User, "User", testData.users);
  await fillTable(Playlist, "Playlist", testData.playlists);
}

// Initialize Sequelize connection
const sequelize = new Sequelize(
  process.env.POSTGRES_DB,
  process.env.POSTGRES_USER,
  process.env.POSTGRES_PASSWORD,
  {
    host: process.env.POSTGRES_HOST || "localhost",
    port: process.env.POSTGRES_PORT || 5432,
    dialect: "postgres",
    logging: false,
  }
);

// Test connection and reset
sequelize
  .authenticate()
  .then(() => {
    console.log("PostgreSQL connection established successfully.");
    return resetPostgre();
  })
  .then(() => {
    console.log("PostgreSQL reset completed successfully.");
    process.exit(0);
  })
  .catch((e) => {
    console.error("Connection error:", e.message);
    process.exit(1);
  });
