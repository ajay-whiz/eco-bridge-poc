var express = require('express')
var router = express.Router()
var request = require('request')
const { MessagesEvent } = require('../models/messageEvent')
const mongoose = require('mongoose')
const { pipeline } = require('nodemailer/lib/xoauth2')

router.get('/', FUNC.Auth, async function (req, res, next) {
  try {
    const messageEventDetails = await MessagesEvent.aggregate([
      {
        $lookup: {
          from: 'users',
          let: {
            userId: '$senderId',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$_id', '$$userId'],
                },
              },
            },
            {
              $project: {
                business_name: {
                  $cond: [
                    {
                      $or: [
                        {
                          $eq: ['$role', 'pro-basic'],
                        },
                        {
                          $eq: ['$role', 'pro-premium'],
                        },
                      ],
                    },
                    '$business_name',
                    '',
                  ],
                },
                name: {
                  $concat: ['$first_name', ' ', '$last_name'],
                },
              },
            },
          ],
          as: 'senderId',
        },
      },
      {
        $lookup: {
          from: 'users',
          let: {
            userId: '$receiverId',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$_id', '$$userId'],
                },
              },
            },
            {
              $project: {
                name: {
                  $concat: ['$first_name', ' ', '$last_name'],
                },
                business_name: {
                  $cond: [
                    {
                      $or: [
                        {
                          $eq: ['$role', 'pro-basic'],
                        },
                        {
                          $eq: ['$role', 'pro-premium'],
                        },
                      ],
                    },
                    '$business_name',
                    '',
                  ],
                },
              },
            },
          ],
          as: 'receiverId',
        },
      },
      {
        $lookup: {
          from: 'messagesthreads',
          let: {
            messageId: '$messageId',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$_id', '$$messageId'],
                },
              },
            },
            {
              $project: {
                message: 1,
              },
            },
          ],
          as: 'messageId',
        },
      },
      {
        $unwind: {
          path: '$senderId',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: '$receiverId',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: '$messageId',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $sort: {
          dateAndTime: -1,
        },
      },
      {
        $project: {
          complainText: 1,
          issueType: 1,
          createdAt: {
            $dateToString: {
              format: '%Y-%m-%d %H:%M',
              date: '$createdAt',
            },
          },
          message: '$messageId.message',
          senderName: '$senderId.name',
          senderBusinessName: '$senderId.business_name',
          receiverBusinessName: '$receiverId.business_name',
          receiverName: '$receiverId.name',
          status: 1
        },
      },
    ])

    return res.render('messageEvent/messageEvent', {
      data: messageEventDetails,
    })
  } catch (error) {
    console.log('error :>> ', error)
    return res.render('messageEvent/messageEvent', {
      data: [],
    })
  }
})

module.exports = router
