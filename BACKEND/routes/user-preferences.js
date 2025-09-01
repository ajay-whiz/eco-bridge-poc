//getCategoryMap

const express = require("express");
const router = express.Router();
const { getLocation, updateLocation, deleteLocation,updatePreference } = require("../controllers/user-preferences");

/* Get category map for a given search key */
router.post("/location", passport.authenticate('jwt', { session: false }), updateLocation);

router.delete("/location", passport.authenticate('jwt', { session: false }), deleteLocation);

router.get("/location", passport.authenticate('jwt', { session: false }), getLocation);

router.put("/preference", passport.authenticate('jwt', { session: false }), updatePreference);
module.exports = router;