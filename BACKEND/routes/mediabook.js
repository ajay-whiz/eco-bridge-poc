var express = require('express');
var router = express.Router();
const { Mediabook, MediabookItem } = require('../controllers/mediabook');

var itemRoutes = express.Router({mergeParams: true});
router.use('/:mbid/item', itemRoutes);

//List all routes of mediabooks for logged in user
router.get('/item/image/list/:id', Mediabook.getImageList);
router.get('/upload-quota', passport.authenticate('jwt', {session: false}), Mediabook.getUploadQuota)
router.get('/links', passport.authenticate('jwt', {session: false}), Mediabook.listMediabookLinks);
router.get('/search/:searchString/:page?', passport.authenticate('jwt', {session: false}), Mediabook.searchMediabooks);
router.get('/:id?/:page?', passport.authenticate('jwt', {session: false}), Mediabook.listMediabooks);
router.post('/', passport.authenticate('jwt', {session: false}), Mediabook.createMediabook);
router.put('/:id', passport.authenticate('jwt', {session: false}), Mediabook.updateMediabook);
router.delete('/:id', passport.authenticate('jwt', {session: false}), Mediabook.deleteMediabook);
router.put('/:id/access', passport.authenticate('jwt', {session: false}), Mediabook.shareMediabook); 
router.put('/:id/unshare', passport.authenticate('jwt', {session: false}), Mediabook.unshareMediabook); 
router.put('/sharelist/:id', passport.authenticate('jwt', {session: false}), Mediabook.UpdateShareListMediabook);
router.put('/:id/share', passport.authenticate('jwt', {session: false}), Mediabook.emailShareMediabook);
router.put('/:id/social-share', passport.authenticate('jwt', {session: false}), Mediabook.socialShareMediabook);
router.put('/:id/cover', passport.authenticate('jwt', {session: false}), Mediabook.updateMediaBookCoverImage);
router.put('/:id/seq', passport.authenticate('jwt', {session: false}), Mediabook.updateSequence);
itemRoutes.get('/shared/:page?', /*FUNC.tokenAuth,*/ MediabookItem.listMediabookItems);
itemRoutes.get('/:id?/:page?', /*passport.authenticate('jwt', {session: false}),*/ MediabookItem.listMediabookItems);
itemRoutes.post('/', passport.authenticate('jwt', {session: false}), MediabookItem.createMediabookItem);
itemRoutes.put('/:id', passport.authenticate('jwt', {session: false}), MediabookItem.updateMediabookItem);
itemRoutes.delete('/:id', passport.authenticate('jwt', {session: false}), MediabookItem.deleteMediabookItem);
itemRoutes.post('/copy', passport.authenticate('jwt', {session: false}), MediabookItem.copyMediabookItem);
itemRoutes.put('/:id/share', passport.authenticate('jwt', {session: false}), MediabookItem.emailShareMediabookItems);
itemRoutes.put('/:id/link', passport.authenticate('jwt', {session: false}), MediabookItem.manageLinkToMediaBook);
itemRoutes.delete('/:id/link', passport.authenticate('jwt', {session: false}), MediabookItem.deleteMediaBookLink);

module.exports = router;