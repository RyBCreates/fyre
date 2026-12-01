const router = require("express").Router();

const { getHealth } = require("../controllers/health");

router.get("/", getHealth);

module.exports = router;
