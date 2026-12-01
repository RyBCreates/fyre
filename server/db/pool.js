const { Pool } = require("pg");

const pool = new Pool({
  database: "fyre_dev",
});
module.exports = pool;
