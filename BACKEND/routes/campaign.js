var express = require('express');
var router = express.Router();
const { Campaign } = require('../controllers/campaign');

//List all routes of campaigns
router.get('/', FUNC.Auth, Campaign.renderCampaigns);
router.get('/add', FUNC.Auth, Campaign.addCampaignPage);
router.post('/add', FUNC.Auth, Campaign.addCampaign);
router.get('/edit/:id', FUNC.Auth, Campaign.editCampaignPage);
router.put('/edit/:id', FUNC.Auth, Campaign.editCampaign);
router.get('/ajax', FUNC.Auth, Campaign.loadCampaigns);
router.post('/ajax', FUNC.Auth, Campaign.loadCampaigns);
router.put('/ajax', FUNC.Auth, Campaign.loadCampaigns);


router.get('/:fltr', /*passport.authenticate('jwt', {session: false}),*/ Campaign.listCampaigns);
router.post('/', /*passport.authenticate('jwt', {session: false}),*/ Campaign.createCampaign);
router.put('/:id/status', /*passport.authenticate('jwt', {session: false}),*/ Campaign.updateCampaignStatus);
router.get('/:id/activity', /*passport.authenticate('jwt', {session: false}),*/ Campaign.listCampaignActivity);
router.post('/:id/activity', /*passport.authenticate('jwt', {session: false}),*/ Campaign.addCampaignActivity);
router.put('/activities', /*passport.authenticate('jwt', {session: false}),*/ Campaign.syncCampaignActivities);
router.put('/:id', /*passport.authenticate('jwt', {session: false}),*/ Campaign.updateCampaign);
router.get('/:id/report', /*passport.authenticate('jwt', {session: false}),*/ Campaign.downloadCampaignReport);

module.exports = router;