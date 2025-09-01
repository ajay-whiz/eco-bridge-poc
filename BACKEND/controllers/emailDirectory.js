const mongoose = require('mongoose')
const { EmailDirectory } = require('../models/emailDirectory')

const addEmailAddress = async (req, res) => {
  try {
    if (!req?.body?.email) {
      return res.status(400).json({ error: 'Email address required' })
    }
    await EmailDirectory.updateOne(
      {
        userId: req?.user?._id,
      },
      {
        $addToSet: { emailAddresses: req?.body?.email },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    )
    return res
      .status(200)
      .json({ message: 'Email Address added successfully in email directory.' })
  } catch (error) {
    return res
      .status(500)
      .json({ error: error.message || 'Something went wrong!!!' })
  }
}

const deleteEmailAddress = async (req, res) => { 
  try {
    if (!req?.params?.email) {
      return res.status(400).json({ error: 'Email address required' })
    }
    await EmailDirectory.updateOne(
      {
        userId: req?.user?._id,
      },
      {
        $pull: {"emailAddresses":req?.params?.email}
      }
    )
    return res
      .status(200)
      .json({ message: 'Email Address deleted successfully in email directory.' })
  } catch (error) {
    return res
      .status(500)
      .json({ error: error.message || 'Something went wrong!!!' })
  }
}

const getEmailAddressList = async (req, res) => {
  try {
    let data = await EmailDirectory.aggregate([
      {
        $match: {
          userId: req?.user?._id,
          isDeleted: false,
        },
      },
      {
        $project: {
          emailAddresses: 1,
        },
      },
      {
        $unwind: {
          path: '$emailAddresses',
        },
      },
      {
        $lookup: {
          from: 'users',
          let: {
            userEmails: '$emailAddresses',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    {
                      $eq: ['$email', '$$userEmails'],
                    },
                    {
                      $ne: ['$is_deleted', true],
                    },
                  ],
                },
              },
            },
            {
              $project: {
                _id: 1,
                picture: 1,
                email: 1,
              },
            },
          ],
          as: 'userDetails',
        },
      },
      {
        $unwind: {
          path: '$userDetails',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $group: {
          _id: '$emailAddresses',
          picture: {
            $first: '$userDetails.picture',
          },
        },
      },
      {
        $project: {
          _id: 0,
          email: '$_id',
          picture: 1,
        },
      },
    ])
    if (req.query.search) {
      data = data.filter((item) => { 
        return item?.email?.toLowerCase().includes(req.query.search.toLowerCase())
      })
    }
    return res.status(200).json({ message: 'Success', data })
  } catch (error) {
    return res
      .status(500)
      .json({ error: error.message || 'Something went wrong!!!' })
  }
}
module.exports = { addEmailAddress, getEmailAddressList, deleteEmailAddress }
