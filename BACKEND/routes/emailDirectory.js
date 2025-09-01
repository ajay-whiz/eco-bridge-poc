var express = require('express')
var router = express.Router()
var request = require('request')
const { MessagesEvent } = require('../models/messageEvent')
const mongoose = require('mongoose')
const { pipeline } = require('nodemailer/lib/xoauth2')
const { addEmailAddress, getEmailAddressList, deleteEmailAddress } = require('../controllers/emailDirectory')

router.post('/', passport.authenticate('jwt', { session: false }), addEmailAddress)
router.get('/', passport.authenticate('jwt', { session: false }), getEmailAddressList)
router.delete('/:email', passport.authenticate('jwt', { session: false }), deleteEmailAddress)

module.exports = router
