const getHealth = (req, res) => {
  return res.json({ status: "ok", app: "fyre" });
};

module.exports = { getHealth };
