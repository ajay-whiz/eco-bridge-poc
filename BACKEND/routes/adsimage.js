var express = require('express');
var router = express.Router();
const { AdsImage } = require('../controllers/adsimage');

//List all routes of campaigns

router.get("/", AdsImage.listAddManagenet)
router.get("/list-Ads", AdsImage.listAds);
router.get('/ads-list', AdsImage.renderads);
router.get('/ads-csv', AdsImage.exportAdsCsv);

router.get("/csv", (req, res, next) => {
    return res.render("export/index");
  });
  
router.get("/remove", AdsImage.remove);

module.exports = router;