var express = require('express');
var router = express.Router();
const { Jobs } = require('../controllers/jobs');

//List all routes of crons
router.get('/processjobs', Jobs.processJobs);
router.get('/fiximageid', Jobs.fixImageId);
router.get('/price-normalize', Jobs.normalizeProviderPrincingRange);
router.get('/remind-provider-to-publish-proile', Jobs.sendEmailReminderProPublishProfile);

module.exports = router;