/*
    * @file: index.js
    * @author: Amarjit Singh
*/

const express = require('express');
var router = express.Router();

const { fetchChatListFn } = require('../../controllers/chatCtrl/fetchChatList');
const { fetchChatHistoryFn } = require('../../controllers/chatCtrl/fetchChatHistory');
const { fetchUsersListFn } = require('../../controllers/chatCtrl/fetchUsersList');
const { sendNewRequest, testFn } = require('../../controllers/chatCtrl/send-new-request');
const { fetchActivityFn, addNewActivityFn, updateNewActivityFn } = require('../../controllers/chatCtrl/activities');
const { getAnoutUsDetailsFn } = require('../../controllers/chatCtrl/aboutUs');
const { blockUserFn, blockAndReportUserChat } = require('../../controllers/chatCtrl/blockUser');
const users = require('../../controllers/chatCtrl/getUsersList');

// const { sendNewMessage } = require('../../controllers/chatCtrl/sendMessage');
// router.post('/sendNewMessage', passport.authenticate('jwt', { session: false }), sendNewMessage)

// router.post('/send-new-request', passport.authenticate('jwt', {session: false}), sendNewRequest); // send new req

router.post('/block-user-messages', passport.authenticate('jwt', { session: false }), blockAndReportUserChat)

router.get('/fetch-rooms-list', passport.authenticate('jwt', { session: false }), fetchChatListFn);  // fetch old chats
router.get('/fetch-users-list', passport.authenticate('jwt', { session: false }), fetchUsersListFn);
router.get('/activities-fetch', passport.authenticate('jwt', { session: false }), fetchActivityFn);
router.post('/activities-add', passport.authenticate('jwt', { session: false }), addNewActivityFn);
router.post('/activities-update', passport.authenticate('jwt', { session: false }), updateNewActivityFn);
router.post('/about-us', passport.authenticate('jwt', { session: false }), getAnoutUsDetailsFn);
router.post('/block-chat-user', passport.authenticate('jwt', { session: false }), blockUserFn);
router.get('/get-user-list', passport.authenticate('jwt', { session: false }), users.getUsersList);
router.put('/put-user-list', passport.authenticate('jwt', { session: false }), users.putUserListUnread);
router.get('/get-user-list-unread', passport.authenticate('jwt', { session: false }), users.getUsersListUnread);
router.put('/unread-notifications', passport.authenticate('jwt', { session: false }), users.unreadNotification);
router.put('/notification-status', passport.authenticate('jwt', { session: false }), users.updateNotificationTypeStatus);
router.put('/read-message', passport.authenticate('jwt', { session: false }), users.readMessage);
// router.get('/get-user-lists', passport.authenticate('jwt', {session: false}), users.getUsersList);
router.put('/put-online-status', passport.authenticate('jwt', { session: false }), users.putOnlineStatus);
router.get('/fetch-messages-history', passport.authenticate('jwt', { session: false }), users.getUserMessage); // fetch messages history
router.put('/block-user-by-Id', passport.authenticate('jwt', { session: false }), users.blockUserById); // fetch messages history
router.post('/get-socket-by-User-Id', passport.authenticate('jwt', { session: false }), users.getSocketIdByUserId); // fetch messages history
router.post('/get-online-block-user', passport.authenticate('jwt', { session: false }), users.getChatUserStatus); // fetch messages history
// router.post('/sendNewMessage', passport.authenticate('jwt', { session: false }), users.sendNewMessage)

router.get('/test', testFn);

module.exports = router;