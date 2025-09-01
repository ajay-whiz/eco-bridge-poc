//getCategoryMap

const express = require("express");
const router = express.Router();
const { getCategoryMap, getAllProviders, getEWODictionary } = require("../controllers/search");

/* Get category map for a given search key */
router.get("/category-map", getCategoryMap);

router.get("/get-all-providers", getAllProviders);

router.get("/ewo/dictionary", getEWODictionary);


module.exports = router;