var express = require('express');
var router = express.Router();
const { Feedback } = require('../controllers/feedback');
//
const multer  = require('multer')
const storage = multer.diskStorage({
    destination: 'uploads/',
    filename: function(req, file, cb) {
      const ext = path.extname(file.originalname);
      cb(null, file.fieldname + '-' + Date.now() + ext); // Appending current timestamp and extension
    }
  });
const upload = multer({ storage: storage });

//List all routes of Feedbacks
router.get('/', FUNC.Auth, Feedback.renderFeedbacks);
router.get('/add' ,FUNC.Auth, Feedback.addFeedbackPage);
router.post('/add', passport.authenticate('jwt', { session: false }), Feedback.addFeedback);
router.get('/edit/:id', FUNC.Auth, Feedback.editFeedbackPage);
router.put('/edit/:id', FUNC.Auth, Feedback.editFeedback);
router.get('/ajax', FUNC.Auth, Feedback.loadFeedbacks);
router.post('/ajax', FUNC.Auth, Feedback.loadFeedbacks);
router.put('/ajax', FUNC.Auth, Feedback.loadFeedbacks);


router.get('/:fltr', /*passport.authenticate('jwt', {session: false}),*/ Feedback.listFeedbacks);
router.post('/', /*passport.authenticate('jwt', {session: false}),*/ Feedback.createFeedback);
router.put('/:id/status', /*passport.authenticate('jwt', {session: false}),*/ Feedback.updateFeedbackStatus);
router.get('/:id/activity', /*passport.authenticate('jwt', {session: false}),*/ Feedback.listFeedbackActivity);
router.post('/:id/activity', /*passport.authenticate('jwt', {session: false}),*/ Feedback.addFeedbackActivity);
router.put('/activities', /*passport.authenticate('jwt', {session: false}),*/ Feedback.syncFeedbackActivities);
router.put('/:id', /*passport.authenticate('jwt', {session: false}),*/ Feedback.updateFeedback);
router.get('/:id/report', /*passport.authenticate('jwt', {session: false}),*/ Feedback.downloadFeedbackReport);

module.exports = router;