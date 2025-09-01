/*
Controller for all type of users/members
*/
const async = require('async')
const commonConfig = require('../config/common')
const { User, Provider, Staff } = require('../models/User')
const { Image } = require('../models/Image')
var { IndConfigModel } = require('../models/Industry')
const {
  BusinessModel,
  BusinessLocationsModel,
  BusinessNamesModel,
  BusinessCategoriesModel,
  BusinessSubCategoriesModel,
  BusinessTypesModel,
  BusinessServiceGroupsModel,
  BusinessServicesModel,
  BusinessConditionsTreatedModel,
} = require('../models/Business')
const { InsuranceCompany } = require('../models/InsuranceCompany')
const { Zips } = require('../models/Zip')
const { Plan } = require('../models/Plan')
const { ReviewModel, RequestModel } = require('../models/Review')
const { QuestionModel } = require('../models/Question')
const { MediabookModel,MediabookItemModel } = require('../models/Mediabook')
const {AddimgeModel}=require("../models/Addimage");
const { MailingModel } = require('../models/Mailing')
const { CredentialsModel } = require('../models/Credentials')
const mongoose = require('mongoose')
const Random = require('random-js')
const _ = require('lodash')
const ImageCtrl = require('./images')
var request = require('request')
const { SchemaTypeOptions } = require('mongoose')

function listProviders(req, res, next) {
  var condition = {
    role: { $in: ['pro-basic', 'pro-premium'] },
    is_deleted: false,
    business: { $exists: true },
  }
  Provider.find(condition, {
    password: 0,
    login_token: 0,
    login_type: 0,
    reset_token: 0,
    reset_token_expire: 0,
  })
    .populate({
      path: 'business',
      model: 'Business',
      populate: [
        {
          path: 'name',
          model: 'BusinessNames',
          select: '_id, name',
        },
        {
          path: 'category',
          model: 'BusinessCategories',
          select: '_id name subcategories',
        },
        {
          path: 'locations.location',
          model: 'BusinessLocations',
        },
      ],
    })
    .then(function (userData) {
      return res.json({ status: 'success', data: userData })
    })
    .catch(function (err) {
      console.log('Error: List pros ', err)
      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json({ status: 'error', message: 'Something went wrong.' })
    })
}

function getZipcode(req, res, next) {
  let condition = {}
  let city = req.query.city
  let state = req.query.state
  let zip = req.query.zip
  if (zip && zip.length === 5) {
    zip = zip.replace(/^0+/, '');
  }
  if (zip) {
    condition = {
      zip: zip,
    }
  } else {
    condition = {
      city: { $regex: new RegExp(`^${city}$`), $options: 'i' },
      state: { $regex: new RegExp(`^${state}$`), $options: 'i' },
    }
  }

  Zips.find(condition)
    .select('city state st country zip -_id')
    .then(function (userData) {

      var zip_status="invalid";
           
      if(userData.length>0){
        const names = ['Lakeland North','Auburn','Federal Way','Bellevue','Black Diamond','Bothell','Mill Creek','Carnation','Duvall','Edmonds','Enumclaw','Fall City','Issaquah','Kenmore','Kent','East Hill-Meridian','Kirkland','Lynnwood','Maple Valley','Medina','Mercer Island','Covington','Mountlake Terrace','North Bend','Pacific','Preston','Ravensdale','Redmond','Union Hill-Novelty Hill','Renton','Fairwood','Snoqualmie','Vashon','Woodinville','Sammamish','Cottage Lake','North Lynnwood','Seattle','White Center','Burien','Shoreline','Tukwila','Bryn Mawr-Skyway','SeaTac','Univ Of Washington','Des Moines','Everett','Lake Stevens','Arlington','Baring','Darrington','Gold Bar','Granite Falls','Index','Marysville','Monroe','Mukilteo','Skykomish','Stanwood','Sultan','Silver Firs','Anderson Island','Ashford','Buckley','Carbonado','DuPont','Eatonville','Wauna','Elbe','Maplewood','Fox Island','Artondale','Graham','Longbranch','Milton','Orting','Puyallup','South Hill','South Prairie','Spanaway','Steilacoom','Sumner','Bonney Lake','Key Center','Wilkeson','Tacoma','Fife','Fort Lewis','McChord AFB','Waller','Parkland','Frederickson','Parkland','University Place','Lakewood','McKenna','Roy'];

      const containsMarcus = names.includes(userData[0].city);
      if(!containsMarcus)
      {
       // userData=[];
       if(userData[0].state==null){
        userData[0].state=userData[0].st;
       }
       userData[0].zip=req.query.zip;
        zip_status="valid";
  
      }
      else
      {
          zip_status="valid";
      }
        
      }


      return res.json({ status: 'success',zip_status:zip_status, data: userData })
    })
    .catch(function (err) {
      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json({ status: 'error', message: 'Something went wrong.' })
    })
}

function getProvider(req, res, next) {
  var condition = { _id: req.params.id }
  Provider.findOne(
    condition,
    '-password -login_token -login_type -reset_token -reset_token_expire',
  )
    .populate({
      path: 'business',
      model: 'Business',
      populate: [
        {
          path: 'name',
          model: 'BusinessNames',
          select: '_id, name',
        },
        {
          path: 'category',
          model: 'BusinessCategories',
          //select: "_id name",
          populate: [
            {
              path: 'industry',
              model: 'industries',
              select: '_id, name',
            },
          ],
        },
        {
          path: 'subcategory',
          model: 'BusinessSubCategories',
          select: '_id name',
        },
        {
          path: 'locations.location',
          model: 'BusinessLocations',
          populate: [
            {
              path: 'services.service',
              model: 'BusinessServices',
              select: '_id name commaValue',
            },
            {
              path: 'conditions_treated.solution',
              model: 'BusinessConditionsTreated',
              select: '_id name commaValue', 
            },
          ],
        },
      ],
    })
    .then(function (userData) {
      return res.json({ status: 'success', data: userData })
    })
    .catch(function (err) {
      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json({ status: 'error', message: 'Something went wrong.' })
    })
}

function addProvider(req, res, next) {
  var isRegister = req.originalUrl.toString().includes('/register')
  var fields = req.body,
    errors = []
  if (fields.password !== fields.confirm_password) {
    errors.push(DM.PASSWORD_MISMATCH)
  }
  if (!errors.length) {
    var localData = {}
    async.waterfall(
      [
        function (cb) {
          var emailParts = fields.email.split('@')
          FUNC.generateUsername(emailParts[0], cb)
        },
        function (username, cb) {
          uniqueUsername(username, cb)
        },
      ],
      function (err, username) {
        if (!err) localData.username = username
        localData.name = 'Provider'
        localData.email = fields.email
        localData.email_verify = !isRegister
        localData.status = isRegister ? true : fields.status
        localData.password = fields.password
        localData.role = 'pro-basic' //fields.role;
        var provider = new Provider(localData)
        provider.save(function (err, userData) {
          if (err) {
            var errMsg = []
            if (err.name === 'ValidationError') {
              for (field in err.errors) {
                errMsg.push({
                  name: field,
                  message: err.errors[field].message,
                })
              }
              return res.json({
                status: 'error',
                messages: errMsg,
                fmessage: '',
              })
            } else if (err.name === 'MongoError') {
              var ferrMsg =
                'Unable to add Provider. Use different email id or contact no.'
              return res.json({
                status: 'error',
                fmessage: ferrMsg,
                messages: errMsg,
              })
            } else {
              var ferrMsg = 'Unable to add Provider.'
              return res.json({
                status: 'error',
                fmessage: ferrMsg,
                messages: errMsg,
              })
            }
          } else {
            const user_id = userData._id
            var formData1 = {
              user_id: user_id.toString(),
              email: localData.email,
              password: localData.password,
              username: localData.username,
              // phone_number: localData.mobile,
              // gender: fields.gender,
              // city: fields.city,
              // state: fields.state,
              country: localData.country,
              first_name: '',
              last_name: '',
              image: '',
              role: localData.role,
            }
            request.post(
              {
                url: WP_API_URL + '/wp-apis.php?type=register',
                form: formData1,
              },
              function (err, httpResponse, body) {},
            )
            localData.picture = userData.picture_url
            localData.user_id = user_id.toString()
            // createDefaultBusinessProfile(localData, function (err, businessData) {
            // 	if (err) {
            // 		console.log("Error in createDefaultBusinessProfile", err);
            // 	}
            // 	else {
            // 		Provider.update({_id: user_id}, {$addToSet:{businesses: {business: businessData._id, is_default: true}}}, function (err, upadtedUser) {
            // 			if (err) {
            // 				console.log("Error in saving business profile id", err);
            // 			}
            // 		});
            // 	}
            // });
            createDefaultMediabooks(localData, function (err) {
              if (err) {
                console.log('Error in createDefaultMediabooks', err)
              }
              addNodeBBUser(localData)
              sendEmailForEmailVerification(localData.email)
              return res.json({
                status: 'success',
                message:
                  'Account confirmation email has been sent successfully.',
                user: { email: formData1.email },
              })
            })
          }
        })
      },
    )
  } else {
    return res
      .status(HttpStatus.INTERNAL_SERVER_ERROR)
      .json({ status: 'error', messages: [], errors: errors.join('\n') })
  }
}

// ------------------------------------------------------------
// Helper methods for importing provider CSV data file.

var importAgeGroups = function (ageGroups) {
  // 1. Infants (0 to 2)
  // 2. Children (2 to 9):
  // 3. Teens (10 to 19):
  // 4. Young Adults (20-29):
  // 5. Adults (30 to 39):
  // 6. Middle age (40 to 59)
  // 7. Early elder (60 to 80)
  // 8. Late elder (over 80)
  return ageGroups.split(/[\n]/).map((ageGroup) => ageGroup.toUpperCase())

  // ageGroup = [];
  // _.forEach(ageList, function (age) {
  //   if (_.inRange(age, 0, 3)) {
  //     ageGroup.push('INFANTS');
  //   }
  //   else if (_.inRange(age, 3, 10)) {
  //     ageGroup.push('CHILDREN');
  //   }
  //   else if (_.inRange(age, 10, 20)) {
  //     ageGroup.push('TEENS');
  //   }
  //   else if (_.inRange(age, 20, 30)) {
  //     ageGroup.push('YOUNG_ADULTS');
  //   }
  //   else if (_.inRange(age, 30, 40)) {
  //     ageGroup.push('ADULTS');
  //   }
  //   else if (_.inRange(age, 40, 60)) {
  //     ageGroup.push('MIDDLE_AGE');
  //   }
  //   else if (_.inRange(age, 60, 81)) {
  //     ageGroup.push('EARLY_ELDER');
  //   }
  //   else if (age > 80) {
  //     ageGroup.push('LATE_ELDER');
  //   }
  // });
  // return _.uniq(ageGroup);
}

var addBusinessLocationServices = function (
  services,
  categoryId,
  subcategoryId,
  cb,
) {
  var businessLocationServicesData = []
  async.waterfall(
    [
      function (next) {
        // Delete removed services
        var serviceList = _.map(services, 'service')
        BusinessServicesModel.deleteMany(
          {
            name: { $nin: serviceList },
            category: categoryId,
            subcategory: subcategoryId
          },
          next,
        )
      },
      function (status, next) {
        async.eachSeries(
          services,
          (serviceVal, nextService) => {
            BusinessServicesModel.findOne(
              {
                name: serviceVal.service,
                category: categoryId,
                subcategory: subcategoryId,
              },
              (err, serviceData) => {
                if (err) {
                  console.log('Error: While fetching service data', err)
                  nextService()
                } else {
                  if (serviceData) {
                    businessLocationServicesData.push({
                      service: serviceData._id,
                      header: serviceVal.header,
                      row: serviceVal.row,
                      col: serviceVal.col,
                    })
                    nextService()
                  } else {
                    var newService = new BusinessServicesModel({
                      name: serviceVal.service,
                      category: categoryId,
                      subcategory: subcategoryId,
                      status: true,
                      commaValue:false,
                    })
                    newService.save((err, serviceData) => {
                      if (err) {
                        console.log('Error: While saving service data', err)
                        nextService()
                      } else {
                        businessLocationServicesData.push({
                          service: serviceData._id,
                          header: serviceVal.header,
                          row: serviceVal.row,
                          col: serviceVal.col,
                        })
                        nextService()
                      }
                    })
                  }
                }
              },
            )
          },
          function (err) {
            if (err) {
              console.log('Add business location service error: ', err)
              next(err)
            }
            next(null, businessLocationServicesData)
          },
        )
      },
    ],
    cb,
  )
}


var addBusinessLocationServicesComma = function (
  services,
  categoryId,
  subcategoryId,
  cb,
) {
  var businessLocationServicesData = []
  async.waterfall(
    [
      function (next) {
        // Delete removed services
        var serviceList =  services.split(",");
        BusinessServicesModel.deleteMany(
          {
            name: { $nin: serviceList },
            category: categoryId,
            subcategory: subcategoryId
          },
          next,
        )
      },
      function (status, next) {
        var serviceList =  services.split(",");
        async.each(
          serviceList,
          (serviceVal, nextService) => {
            BusinessServicesModel.findOne(
              {
                name: serviceVal,
                category: categoryId,
                subcategory: subcategoryId,
              },
              (err, serviceData) => {
                if (err) {
                  console.log('Error: While fetching service data', err)
                  nextService()
                } else {
                  if (serviceData) {
                    businessLocationServicesData.push({
                      service: serviceData._id,
                      header: false,
                      row: 0,
                      col: 0,
                    })
                    nextService()
                  } else {
                    var newService = new BusinessServicesModel({
                      name: serviceVal,
                      category: categoryId,
                      subcategory: subcategoryId,
                      status: true,
                      commaValue:true,
                    })
                    newService.save((err, serviceData) => {
                      if (err) {
                        console.log('Error: While saving service data', err)
                        nextService()
                      } else {
                        businessLocationServicesData.push({
                          service: serviceData._id,
                          header: false,
                          row: 0,
                          col: 0,
                        })
                        nextService()
                      }
                    })
                  }
                }
              },
            )
          },
          function (err) {
            if (err) {
              console.log('Add business location service error: ', err)
              next(err)
            }
            next(null, businessLocationServicesData)
          },
        )
      },
    ],
    cb,
  )
}
var addServiceGroup = function (serviceGroup, industryId, cb) {
  serviceGroup = serviceGroup.trim()
  if (!serviceGroup) {
    return cb()
  }
  var regEx = new RegExp(
    '^\\s?' + serviceGroup.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '\\s?$',
    'i',
  )
  BusinessServiceGroupsModel.findOneAndUpdate(
    { name: regEx, industry: industryId },
    {
      name: serviceGroup,
      industry: industryId,
      status: true,
    },
    { upsert: true, new: true },
    cb,
  )
}

var importServices = function (
  services,
  categoryId,
  subcategoryId,
  serviceGroupId,
  cb,
) {
  var serviceIds = []
  var services = services
    .split(/[\n]/)
    .map((service) => service.trim())
    .filter((service) => service != '')
  async.eachSeries(
    services,
    (service, nextService) => {
      addService(service, categoryId, subcategoryId, serviceGroupId, function (
        err,
        serviceData,
      ) {
        if (err) {
          console.log('Error: Add Service - ', err)
          nextService()
        } else {
          serviceIds.push(serviceData._id)
          nextService()
        }
      })
      // BusinessServicesModel.findOne({ name: service }, (err, serviceData) => {
      //   if (err) {
      //     console.log("Error: While fetching service data", err);
      //     nextService();
      //   }
      //   else {
      //     if (serviceData) {
      //       serviceIds.push(serviceData._id);
      //       nextService();
      //     }
      //     else {
      //       var newService = new BusinessServicesModel({ name: service });
      //       newService.save((err, serviceData) => {
      //         if (err) {
      //           console.log("Error: While saving service data", err);
      //           nextService();
      //         }
      //         else {
      //           serviceIds.push(serviceData._id);
      //           nextService();
      //         }
      //       });
      //     }
      //   }
      // });
    },
    (err) => {
      if (err) {
        console.log('Import Services Error: ', err)
        cb(err)
      }
      cb(null, serviceIds)
    },
  )
}

var addBusinessLocationSolutions = function (
  solutions,
  categoryId,
  subcategoryId,
  cb,
) {
  var businessLocationSolutionsData = []
  async.waterfall(
    [
      function (next) {
        // Delete removed solutions
        var solutionist = _.map(solutions, 'solution')
        BusinessConditionsTreatedModel.deleteMany(
          {
            name: { $nin: solutionist },
            category: categoryId,
            subcategory: subcategoryId
          },
          next,
        )
      },
      function (status, next) {
        async.eachSeries(
          solutions,
          (solutionVal, nextSolution) => {
            BusinessConditionsTreatedModel.findOne(
              {
                name: solutionVal.solution,
                category: categoryId,
                subcategory: subcategoryId,
              },
              (err, solutionData) => {
                if (err) {
                  console.log('Error: While fetching service data', err)
                  nextSolution()
                } else {
                  if (solutionData) {
                    businessLocationSolutionsData.push({
                      solution: solutionData._id,
                      header: solutionVal.header,
                      row: solutionVal.row,
                      col: solutionVal.col,
                    })
                    nextSolution()
                  } else {
                    var newSolution = new BusinessConditionsTreatedModel({
                      name: solutionVal.solution,
                      category: categoryId,
                      subcategory: subcategoryId,
                      status: true,
                      commaValue:false 
                    })
                    newSolution.save((err, solutionData) => {
                      if (err) {
                        console.log(
                          'Error: While saving conditions treated data',
                          err,
                        )
                        nextSolution()
                      } else {
                        businessLocationSolutionsData.push({
                          solution: solutionData._id,
                          header: solutionVal.header,
                          row: solutionVal.row,
                          col: solutionVal.col,
                        })
                        nextSolution()
                      }
                    })
                  }
                }
              },
            )
          },
          function (err) {
            if (err) {
              console.log(
                'Add business location conditions treated error: ',
                err,
              )
              next(err)
            }
            next(null, businessLocationSolutionsData)
          },
        )
      },
    ],
    cb,
  )
}


var addBusinessLocationSolutionsComma = function (
  solutions,
  categoryId,
  subcategoryId,
  cb,
) {
  var businessLocationSolutionsData = []
  async.waterfall(
    [
      function (next) {
        // Delete removed solutions
        var solutionist = solutions.split(",");
        BusinessConditionsTreatedModel.deleteMany(
          {
            name: { $nin: solutionist },
            category: categoryId,
            subcategory: subcategoryId
          },
          next,
        )
      },
      function (status, next) {
        var solutionist =  solutions.split(",");
        async.each(
          solutionist,
          (solutionVal, nextSolution) => {
            BusinessConditionsTreatedModel.findOne(
              {
                name: solutionVal,
                category: categoryId,
                subcategory: subcategoryId,
              },
              (err, solutionData) => {
                if (err) {
                  console.log('Error: While fetching service data', err)
                  nextSolution()
                } else {
                  if (solutionData) {
                    businessLocationSolutionsData.push({
                      solution: solutionData._id,
                      header: false,
                      row: 0,
                      col: 0,
                    })
                    nextSolution()
                  } else {
                    var newSolution = new BusinessConditionsTreatedModel({
                      name: solutionVal,
                      category: categoryId,
                      subcategory: subcategoryId,
                      status: true,
                      commaValue:true,
                    })
                    newSolution.save((err, solutionData) => {
                      if (err) {
                        console.log(
                          'Error: While saving conditions treated data',
                          err,
                        )
                        nextSolution()
                      } else {
                        businessLocationSolutionsData.push({
                          solution: solutionData._id,
                          header: false,
                          row: 0,
                          col: 0,
                        })
                        nextSolution()
                      }
                    })
                  }
                }
              },
            )
          },
          function (err) {
            if (err) {
              console.log(
                'Add business location conditions treated error: ',
                err,
              )
              next(err)
            }
            next(null, businessLocationSolutionsData)
          },
        )
      },
    ],
    cb,
  )
}


var importConditionsTreated = function (
  conditions,
  categoryId,
  subcategoryId,
  cb,
) {
  var condtionsTreatedIds = []
  var conditions = conditions
    .split(/[\n]/)
    .map((solution) => solution.trim())
    .filter((solution) => solution != '')
  async.eachSeries(
    conditions,
    (solution, nextSolution) => {
      addConditionTreated(solution, categoryId, subcategoryId, function (
        err,
        solutionData,
      ) {
        if (err) {
          console.log('Error: Add Solution - ', err)
          nextSolution()
        } else {
          condtionsTreatedIds.push(solutionData._id)
          nextSolution()
        }
      })
    },
    (err) => {
      if (err) {
        console.log('Import Condition-Treated Error: ', err)
        cb(err)
      }
      cb(null, condtionsTreatedIds)
    },
  )
}

var getGender = function (genderChar) {
  return {
    F: 'Female',
    M: 'Male',
    O: 'Other',
  }[genderChar]
}

var importLocation = function (location, businessId, callback) {
  async.waterfall(
    [
      function (cb) {
        BusinessLocationsModel.find({ business: businessId }, cb)
      },
      function (locations, cb) {
        // Check the provider's location exists already or not
        var isDuplicate = _.some(locations, {
          address: location.address,
          address2: location.address2,
          city: location.city,
          state: location.state,
          country: location.country,
          zip: location.zip,
        })
        if (isDuplicate) {
          console.log('This business location already exists')
          return callback(null)
        }

        location.services = location.services.map((serviceId, index) => {
          return {
            service: serviceId,
            header: index === 0,
            row: index,
            col: 0,
          }
        })
        location.conditions_treated = location.conditions_treated.map(
          (ctId, index) => {
            return {
              solution: ctId,
              header: index === 0,
              row: index,
              col: 0,
            }
          },
        )
        location.show_services_title = true
        location.show_conditions_treated_title = true
        location['phone.cnt_code'] = '+' + location.location_id
        location['phone.num'] = location.phone
        location.name = location.city
        location.is_published = true
        location.provider_gender = location.provider_gender.split(/[\n]/)
        location.cust_gender = location.customer_gender.split(/[\n]/)
        location.diff_services = location.difference
        location.age_groups = importAgeGroups(location.patient_age)
        location.price_range = {
          from: location.min_price,
          to: location.max_price,
        }
        location.ratings = parseFloat(location.pro_rating)
        location.languages = location.preferred_languages.split(/[\n]/)
        // location.zips = location.zips.split(/[\n]/);
        location.business = businessId
        var businessLocation = new BusinessLocationsModel(location)
        businessLocation.save(function (err, newBusinessLocation) {
          if (err) {
            cb(err)
          }
          cb(null, newBusinessLocation._id)
        })
      },
      function (newLocationId, cb) {
        BusinessModel.findOneAndUpdate(
          { _id: businessId },
          {
            $addToSet: {
              locations: {
                location: newLocationId,
                is_default: location.is_default,
              },
            },
          },
          { new: true },
          cb,
        )
      },
    ],
    callback,
  )
}

var importBusinessName = function (name, cb) {
  BusinessNamesModel.findOne({ name: name }).exec(function (err, data) {
    if (err) {
      cb(err)
    } else {
      if (data) {
        cb(null, data)
      } else {
        var businessName = new BusinessNamesModel({
          name: name,
        })
        businessName.save(cb)
      }
    }
  })
}

var importBusinessCategory = function (category, cb) {
  BusinessCategoriesModel.findOne({ name: category }).exec(function (
    err,
    data,
  ) {
    if (err) {
      cb(err)
    } else {
      if (data) {
        cb(null, data)
      } else {
        var businessCategory = new BusinessCategoriesModel({
          name: category,
        })
        businessCategory.save(cb)
      }
    }
  })
}

var importBusinessSubCategory = function (category, subcategory, callback) {
  async.waterfall(
    [
      function (cb) {
        BusinessCategoriesModel.findOne({ name: category }).exec(function (
          err,
          businessCategory,
        ) {
          if (err) {
            cb(err)
          } else {
            if (businessCategory) {
              cb(null, businessCategory)
            } else {
              console.log('No Business category found')
              cb('NO_BUSINESS_CATEGORY_FOUND')
            }
          }
        })
      },
      function (businessCategory, cb) {
        var matchedSubCategory = _.find(businessCategory.subcategories, {
          name: subcategory,
        })
        if (matchedSubCategory) {
          cb(null, matchedSubCategory)
        } else {
          BusinessCategoriesModel.findOneAndUpdate(
            { name: category },
            { $push: { subcategories: { name: subcategory } } },
            { new: true },
            function (err, data) {
              if (err) {
                cb(err)
              }
              matchedSubCategory = _.find(data.subcategories, {
                name: subcategory,
              })
              cb(null, matchedSubCategory)
            },
          )
        }
      },
    ],
    callback,
  )
}

var importInsurance = function (insurances, state, cb) {
  var insuranceIds = []
  var insurances = insurances
    .split(/[\n]/)
    .map((insurance) => insurance.trim())
    .filter((insurance) => insurance != '')
  async.eachSeries(
    insurances,
    (insurance, nextInsurance) => {
      InsuranceCompany.findOne(
        { name: insurance, state: state },
        (err, insuranceData) => {
          if (err) {
            nextInsurance(err)
          } else {
            if (insuranceData) {
              // mongoose.Types.ObjectId
              insuranceIds.push(insuranceData)
              nextInsurance()
            } else {
              var newInsurance = new InsuranceCompany({
                name: insurance,
                state: state,
              })
              newInsurance.save((err, insuranceData) => {
                if (err) {
                  nextInsurance(err)
                } else {
                  insuranceIds.push(insuranceData)
                  nextInsurance()
                }
              })
            }
          }
        },
      )
    },
    (err) => {
      if (err) {
        console.log('Import insurance Error: ', err)
        cb(err)
      }
      cb(null, insuranceIds)
    },
  )
}

var importBusiness = function (business, callback) {
  async.waterfall(
    [
      function (cb) {
        var newBusiness = new BusinessModel(business)
        newBusiness.save(cb)
      },
      function (business, cb) {
        Provider.findOneAndUpdate(
          { _id: business.user },
          { business: business._id },
          { new: true },
          cb,
        )
      },
    ],
    callback,
  )
}

var importProvider = function (provider, callback) {
  var condition = { email: provider.email, is_deleted: false }
  if (provider.business) {
    condition = { business: provider.business, is_deleted: false }
  }
  async.waterfall(
    [
      function (cb) {
        Provider.findOne(
          condition,
          {
            email: 1,
            email_verify: 1,
            name: 1,
            reset_token_expire: 1,
            role: 1,
            business: 1,
            username: 1,
          },
          cb,
        )
      },
      function (user, cb) {
        if (user && user._id) {
          _.merge(user, provider)
          user.save(function (err, res) {
            res.isNewUser = false
            cb(null, res)
          })
        } else {
          var emailParts = provider.email.split('@')
          uniqueUsername(emailParts[0], function (err, username) {
            provider.username = username
            var newProvider = new Provider(provider)
            newProvider.save(function (err, res) {
              res.isNewUser = true
              cb(null, res)
            })
          })
        }
      },
      function (user, cb) {
        const user_id = user._id.toString()
        if (user.isNewUser) {
          var formData = ({
            first_name,
            last_name,
            business_name,
            email,
            username,
            password,
            role,
            country,
          } = provider)
          formData.user_id = user_id
          request.post(
            {
              url: WP_API_URL + '/wp-apis.php?type=register',
              form: formData,
            },
            function (err, httpResponse, body) {},
          )
          provider.user_id = user_id
          addNodeBBUser(provider)
          cb(null, user)
        } else {
          cb(null, user)
        }
      },
    ],
    callback,
  )
}

// ---------------------------------------------------

function deleteProAccounts(businessNames, callback) {
  var businessNameIds = []
  var businessIds = []
  var locationIds = []
  var userIds = []
  var mediabookIds = []
  async.waterfall(
    [
      function (cb) {
        BusinessNamesModel.find(
          { name: { $in: businessNames } },
          { _id: 1 },
          cb,
        )
      },
      function (results, cb) {
        businessNameIds = _.map(results, '_id')
        BusinessModel.find(
          { name: { $in: businessNameIds } },
          { _id: 1, user: 1, locations: 1 },
          cb,
        )
      },
      function (businesses, cb) {
        businessIds = _.map(businesses, '_id')
        userIds = _.map(businesses, 'user')
        locationIds = _.flatten(
          _.map(businesses, (b) => _.map(b.locations, 'location')),
        )
        MediabookModel.find({ created_by: { $in: userIds } }, { _id: 1 }, cb)
      },
      function (mediabooks, cb) {
        mediabookIds = _.map(mediabooks, '_id')
        async.parallel(
          {
            mediabooks: function (next) {
              MediabookModel.deleteMany({ _id: mediabookIds }, next)
            },
            users: function (next) {
              Provider.deleteMany({ _id: userIds }, next)
            },
            locations: function (next) {
              BusinessLocationsModel.deleteMany({ _id: locationIds }, next)
            },
            businesses: function (next) {
              BusinessModel.deleteMany({ _id: businessIds }, next)
            },
            businessNames: function (next) {
              BusinessNamesModel.deleteMany({ _id: businessNameIds }, next)
            },
          },
          cb,
        )
      },
    ],
    callback,
  )
}

function importProAccount(business, callback) {
  var localData = {},
    industryId = null,
    categoryId = null,
    subcategoryId = null
  serviceGroupId = null
  async.waterfall(
    [
      function (cb) {
        addIndustry(business.industry, cb)
      },
      function (industry, cb) {
        industryId = industry._id
        importBusinessName(business.business_name, cb)
      },
      function (businessName, cb) {
        BusinessModel.findOne({
          name: businessName._id,
          industry: industryId,
          is_deleted: false,
        }).exec(function (err, business) {
          if (err) {
            cb(err)
          } else {
            if (business) {
              cb(null, businessName._id, business._id)
            } else {
              cb(null, businessName._id, null)
            }
          }
        })
      },
      function (businessNameId, businessId, cb) {
        if (businessId) {
          return cb(null, businessNameId, businessId, null)
        }
        addCategory(business.category, industryId, function (err, category) {
          if (err) {
            console.log('Error: Add Category - ', err)
            cb(err)
          } else {
            categoryId = category._id
            cb(null, businessNameId, businessId, category._id)
          }
        })
      },
      function (businessNameId, businessId, businessCategoryId, cb) {
        if (!business.subcategory) {
          cb(null, businessNameId, businessId, businessCategoryId, null)
        } else {
          addSubCategory(business.subcategory, businessCategoryId, function (
            err,
            subcategory,
          ) {
            if (err) {
              console.log(err)
              cb(err)
            } else {
              subcategoryId = subcategory._id
              cb(
                null,
                businessNameId,
                businessId,
                businessCategoryId,
                subcategory._id,
              )
            }
          })
        }
      },
      function (
        businessNameId,
        businessId,
        businessCategoryId,
        businessSubCategoryId,
        cb,
      ) {
        if (businessId) {
          return cb(
            null,
            businessNameId,
            businessId,
            businessCategoryId,
            businessSubCategoryId,
            null,
          )
        }
        Plan.findOne({ is_default: true, status: true }, function (err, plan) {
          if (err) {
            console.log('Could not get default business plan', err)
            cb('Something went wrong while setting up a business plan.')
          } else {
            cb(
              null,
              businessNameId,
              businessId,
              businessCategoryId,
              businessSubCategoryId,
              plan ? plan._id : null,
            )
          }
        })
      },
      function (
        businessNameId,
        businessId,
        businessCategoryId,
        businessSubCategoryId,
        planId,
        cb,
      ) {
        localData.first_name = business.firstname
        localData.last_name = business.lastname
        localData.prefix = business.prefix
        localData.education = business.certifications
        localData.about_me = business.aboutme
        localData.email = business.email
        localData.email_verify = true
        localData.status = true
        localData.password = business.password
        localData.role = 'pro-' + business.pro_type.toLowerCase()
        localData.business_name = business.business_name
        localData.business = businessId
        localData.job_type = business.job_type
        if (localData.job_type === 'Owner') {
          localData.job_title = business.job_title
        }

        importProvider(localData, function (err, user) {
          if (err) {
            console.log('Add provider account failed.', err)
            cb(err)
          }
          localData.user_id = user._id.toString()
          cb(
            null,
            businessNameId,
            businessCategoryId,
            businessSubCategoryId,
            planId,
            user,
          )
        })
      },

      function (
        businessNameId,
        businessCategoryId,
        businessSubCategoryId,
        planId,
        user,
        cb,
      ) {
        if (!user.isNewUser) {
          return cb(
            null,
            businessNameId,
            businessCategoryId,
            businessSubCategoryId,
            planId,
            user,
          )
        }
        createDefaultMediabooks(localData, function (err) {
          if (err) {
            console.log('Error in createDefaultMediabooks', err)
          }
          cb(
            null,
            businessNameId,
            businessCategoryId,
            businessSubCategoryId,
            planId,
            user,
          )
        })
      },
      function (
        businessNameId,
        businessCategoryId,
        businessSubCategoryId,
        planId,
        user,
        cb,
      ) {
        if (user && user.business) {
          return cb(null, user, null)
        }
        var businessData = {}
        businessData.name = businessNameId
        businessData.industry = industryId
        businessData.category = businessCategoryId
        businessData.subcategory = businessSubCategoryId
        businessData.plan = planId
        businessData.user = localData.user_id || user._id
        businessData.link = business.website
        businessData.tagline = business.tagline
        businessData.office_type = business.office_type.trim()
        businessData.is_complete = true
        businessData.is_published = true
        if (business.launch_date) {
          businessData.launch = new Date(business.launch_date)
        }
        importBusiness(businessData, function (err, upadtedUser) {
          if (err) {
            console.log('Could not create default business profile', err)
            cb('Something went wrong while setting up a business.')
          }
          cb(null, upadtedUser, true)
        })
      },
      // Currently we stop allowing of import service-groups from data file.
      // It should be created from master data import.
      // function (user, isNewBusiness, cb) {
      //   if (!business.service_group) {
      //     cb(null, user, isNewBusiness);
      //   }
      //   else {
      //     addServiceGroup(business.service_group, industryId, function(err, serviceGroup){
      //       if (err) {
      //         console.log(err);
      //         cb(err);
      //       }
      //       else {
      //         serviceGroupId = serviceGroup._id;
      //         cb(null, user, isNewBusiness);
      //       }
      //     });
      //   }
      // },
      function (user, isNewBusiness, cb) {
        if (business.services) {
          importServices(
            business.services,
            categoryId,
            subcategoryId,
            serviceGroupId,
            (err, services) => {
              if (err) {
                cb(err)
              }
              business.services = services
              cb(null, user, isNewBusiness)
            },
          )
        } else {
          business.services = []
          cb(null, user, isNewBusiness)
        }
      },
      function (user, isNewBusiness, cb) {
        if (business.conditions) {
          importConditionsTreated(
            business.conditions,
            categoryId,
            subcategoryId,
            (err, conditions) => {
              if (err) {
                cb(err)
              }
              business.conditions_treated = conditions
              cb(null, user, isNewBusiness)
            },
          )
        } else {
          business.conditions_treated = []
          cb(null, user, isNewBusiness)
        }
      },
      function (user, isNewBusiness, cb) {
        if (business.insurance) {
          importInsurance(
            business.insurance,
            business.state,
            (err, insuranceIds) => {
              if (err) {
                console.log(err)
                cb(err)
              }
              business.insurance_accepted = insuranceIds
              cb(null, user, isNewBusiness)
            },
          )
        } else {
          business.insurance_accepted = []
          cb(null, user, isNewBusiness)
        }
      },
      function (user, isNewBusiness, cb) {
        const location = ({
          address,
          address2,
          city,
          state,
          state_code,
          country,
          zip,
          zips,
          location_id,
          phone,
          difference,
          patient_age,
          provider_gender,
          customer_gender,
          min_price,
          services,
          conditions_treated,
          about_services,
          about_conditions,
          max_price,
          pro_rating,
          preferred_languages,
        } = business)
        location.is_default = isNewBusiness
        location.description = business.business_description
        location.hours = business.business_hours
        location.history = business.business_history

        importLocation(location, user.business, function (err, result) {
          if (err) {
            console.log(err)
            cb(err)
          }
          cb(null)
        })
      },
    ],
    function (err) {
      return callback(null, {
        message: 'Account has been created successfully.',
        user: { email: localData.email },
      })
    },
  )
}

function createDefaultBusinessProfile(userData, cb) {
  if (userData && userData.user_id) {
    var business = new BusinessModel({
      user: userData.user_id,
      is_default: true,
    })
    business.save(function (err, businessData) {
      if (err) {
        console.log('Could not create default business profile', err)
      }
      cb(null, businessData)
    })
  } else {
    cb('Provider Id is missing ')
  }
}

function updateProServices(req, res, next) {
  var reqData = req.body
  if (reqData && (!reqData.location_id || !reqData.services)) {
    return res
      .status(HttpStatus.BAD_REQUEST)
      .json({ status: 'error', message: 'Invalid input received.' })
  }
 
  async.waterfall(
    [
      function (cb) {
        BusinessModel.findOne(
          { 'locations.location': reqData.location_id },
          { category: 1, subcategory: 1 },
          cb,
        )
      },
      function (business, cb) {
        addBusinessLocationServices(
          reqData.services,
          business.category,
          business.subcategory,
          cb,
        )
      },
      function (services, cb) {
 
       var  update = {show_services_title: reqData.show_title,csv_services:"",services: services}

        BusinessLocationsModel.findOneAndUpdate(
          { _id: reqData.location_id },
         update,
          cb,
        )
      },
    ],
    function (err, result) {
      if (err) {
        return res
          .status(HttpStatus.INTERNAL_SERVER_ERROR)
          .json({ status: 'error', message: err })
      } else {


        BusinessModel.findOne({ _id: result.business })
        .populate({
          path: 'name',
          model: 'BusinessNames',
        })
        .populate({
          path: 'category',
          model: 'BusinessCategories',
        })
        .populate({
          
            path: 'locations.location',
            model: 'BusinessLocations',
            populate: [
              {
                path: 'services.service',
                model: 'BusinessServices',
                select: '_id name commaValue',
              },
              {
                path: 'conditions_treated.solution',
                model: 'BusinessConditionsTreated',
                select: '_id name commaValue', 
              },
            ]
        })
        .lean()
        .exec(function (err, userData) {

          

          return res.json({
            status: 'success',
            message: 'Pro services updated successfully.',
            data: userData
          })

        })
        .catch(function (err) {
          return res
            .status(HttpStatus.INTERNAL_SERVER_ERROR)
            .json({ status: 'error', message: 'Something went wrong.' })
        })
   

 


       
      }
    },
  )
}

function updateProConditionsTreated(req, res, next) {
  var reqData = req.body
  if (reqData && (!reqData.location_id || !reqData.solutions)) {
    return res
      .status(HttpStatus.BAD_REQUEST)
      .json({ status: 'error', message: 'Invalid input received.' })
  }
  async.waterfall(
    [
      function (cb) {
        BusinessModel.findOne(
          { 'locations.location': reqData.location_id },
          { category: 1, subcategory: 1 },
          cb,
        )
      },
      function (business, cb) {
        addBusinessLocationSolutions(
          reqData.solutions,
          business.category,
          business.subcategory,
          cb,
        )
      },
      function (solutions, cb) {
        var  update = {show_conditions_treated_title: reqData.show_title,csv_conditions:"",conditions_treated: solutions}
        BusinessLocationsModel.findOneAndUpdate(
          { _id: reqData.location_id },
          update,
          cb,
        )
      },
    ],
    function (err, result) {
      if (err) {
        return res
          .status(HttpStatus.INTERNAL_SERVER_ERROR)
          .json({ status: 'error', message: err })
      } else {




        BusinessModel.findOne({ _id: result.business })
        .populate({
          path: 'name',
          model: 'BusinessNames',
        })
        .populate({
          path: 'category',
          model: 'BusinessCategories',
        })
        .populate({
          
            path: 'locations.location',
            model: 'BusinessLocations',
            populate: [
              {
                path: 'services.service',
                model: 'BusinessServices',
                select: '_id name commaValue',
              },
              {
                path: 'conditions_treated.solution',
                model: 'BusinessConditionsTreated',
                select: '_id name commaValue', 
              },
            ]
        })
        .lean()
        .exec(function (err, userData) {

          

          return res.json({
            status: 'success',
            message: 'Pro conditions-treated updated successfully.',
            data: userData
          })

        })
        .catch(function (err) {
          return res
            .status(HttpStatus.INTERNAL_SERVER_ERROR)
            .json({ status: 'error', message: 'Something went wrong.' })
        })
   




        
      }
    },
  )
}

function updateProvider(req, res, next) {
  var reqData = req.body,
    user_id = req.params.id,
    location_id = req.params.loc_id
  var allow_publish = true
  async.waterfall(
    [
      function (cb) {
        var condition = { _id: user_id }
        Provider.findOne(
          condition,
          '-password -login_token -login_type -reset_token -reset_token_expire',
        )
          .populate({
            path: 'business',
            model: 'Business',
            populate: [
              {
                path: 'name',
                model: 'BusinessNames',
              },
              {
                path: 'category',
                model: 'BusinessCategories',
              },
              {
                path: 'subcategory',
                model: 'BusinessSubCategories',
              },
              {
                path: 'locations.location',
                model: 'BusinessLocations',
              },
            ],
          })
          .lean()
          .exec(function (err, userData) {
            if (err) {
              console.log(
                'Error while fetching pro details for validation',
                err,
              )
              cb(
                'Something went wrong while getting business details.',
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              if (
                userData &&
                userData.business &&
                !userData.business.locations
              ) {
                cb(
                  'To update business details, business profile location details(Location Id) is required.',
                  HttpStatus.BAD_REQUEST,
                )
              } else {
                cb(null, userData)
              }
            }
          })
      },
      function (userData, cb) {
        var isMongoId = mongoose.Types.ObjectId.isValid(reqData.name);
        var newName = new RegExp('^' + reqData.name + '$', 'i');
              
        if(typeof reqData.name == 'undefined'){
               newName = new RegExp("^" + userData.business.name.name + "$", "i");
        }
        BusinessNamesModel.findOne({
          $or: [
            {
              _id: isMongoId ? mongoose.Types.ObjectId(reqData.name) : null,
            },
            { name: newName }, //update by Abid for case insensative search
          ],
        }).exec(function (err, data) {
          if (err) {
            cb(err, HttpStatus.UNPROCESSABLE_ENTITY)
          } else {
            if (!data || (data && !isMongoId && reqData.basic_form) && reqData.name != data?.name) {
              if (data && !isMongoId) {
                // Trying to add duplicate businessname
                allow_publish = false
              }
              var businessName = new BusinessNamesModel({ name: reqData.name })
              businessName.save(function (err, newBusinessName) {
                if (err) {
                  cb(err, HttpStatus.UNPROCESSABLE_ENTITY)
                } else {
                  reqData.name = newBusinessName._id
                  cb(null, userData, newBusinessName)
                }
              })
            } else {
              reqData.name = data._id
              cb(null, userData, data)
            }
          }
        })
      },
      function (userData, businessNameData, cb) {
        var category
        if (reqData.paused_step && reqData.paused_step == 2) {
          category = reqData.category
        } else {
          category =
            userData &&
            userData.business &&
            userData.business.category &&
            userData.business.category._id
              ? userData.business.category._id
              : reqData.category
          //new condition by abid
          if (reqData.category) {
            category = reqData.category
          }
        }
        BusinessCategoriesModel.findOne({
          $or: [
            {
              _id: mongoose.Types.ObjectId.isValid(category)
                ? mongoose.Types.ObjectId(category)
                : null,
            },
            { name: category },
          ],
        }).exec(function (err, data) {
          if (err) {
            cb(err, HttpStatus.UNPROCESSABLE_ENTITY)
          } else {
            if (data) {
              reqData.category = data._id
              cb(null, userData, businessNameData)
            } else {
              var businessCategory = new BusinessCategoriesModel({
                name: reqData.category,
              })
              businessCategory.save(function (err, newBusinessCategory) {
                if (err) {
                  cb(err, HttpStatus.UNPROCESSABLE_ENTITY)
                } else {
                  reqData.category = newBusinessCategory._id
                  reqData.alert=true
                  reqData.alert_trigger="New category"
                   cb(null, userData, businessNameData)
                }
              })
            }
          }
        })
      },

      function (userData, businessNameData, cb) {
        var subcategory
        if (reqData.paused_step && reqData.paused_step == 2) {
          subcategory = reqData.subcategory
        } else {
          subcategory =
            userData &&
            userData.business &&
            userData.business.subcategory &&
            userData.business.subcategory._id
              ? userData.business.subcategory._id
              : reqData.subcategory
          //new condition by abid
          // ifreqData.subcategory){
          subcategory = reqData.subcategory
          //}
        }
        if (!subcategory) {
          cb(null, userData, businessNameData)
        }
	      if(subcategory==""){
          subcategory=null;
        }
        var condition = {
          category: reqData.category,
          $or: [
            {
              _id: mongoose.Types.ObjectId.isValid(subcategory)
                ? mongoose.Types.ObjectId(subcategory)
                : null,
            },
            { name: subcategory },
          ],
        }
        BusinessSubCategoriesModel.findOne(condition, function (
          err,
          subcategory,
        ) {
          if (err) {
            console.log(err)
            cb(err, HttpStatus.UNPROCESSABLE_ENTITY)
          } else {
            if (subcategory) {
              reqData.subcategory = subcategory._id
              cb(null, userData, businessNameData)
            } else {
              addSubCategory(reqData.subcategory, reqData.category, function (
                err,
                data,
              ) {
                if (err) {
                  cb(err, HttpStatus.UNPROCESSABLE_ENTITY)
                } else {
                  reqData.subcategory = data._id
                  cb(null, userData, businessNameData)
                }
              })
            }
          }
        })
      },

      function (userData, businessNameData, cb) {
        //validation
        var businessData = {},
          businessProfileData = {},
          errors = []
        if (reqData.basic_form) {
          businessData.name = reqData.name ? reqData.name : ''
      
          if (reqData.alert) {
            businessData.alert = reqData.alert
            businessData.alert_trigger = reqData.alert_trigger ? reqData.alert_trigger : ''
            }
          businessData.category = reqData.category ? reqData.category : ''
          businessData.subcategory = reqData.subcategory
          if(businessData.subcategory==""){
            businessData.subcategory=null;
          }
          businessData.types =
            reqData.types && reqData.types.length ? reqData.types : []
          businessData.office_type = reqData.office_type
            ? reqData.office_type
            : 'all'
          businessProfileData.zip = reqData.zip ? reqData.zip : ''
          businessProfileData.country = reqData.country ? reqData.country : ''
          businessProfileData.state = reqData.state ? reqData.state : ''
          businessProfileData.state_code = reqData.state_code
            ? reqData.state_code
            : ''
          businessProfileData.city = reqData.city ? reqData.city : ''
          if (businessProfileData.city && businessProfileData.state) {
            businessProfileData.name =
              businessProfileData.city + '-' + businessProfileData.state
          }
          businessProfileData.address = reqData.address ? reqData.address : ''
          businessProfileData.address2 = reqData.address2
            ? reqData.address2
            : ''
          if (reqData.hide_address !== undefined) {
            businessProfileData.hide_address = reqData.hide_address
          }
          businessProfileData['phone.cnt_code'] =
            reqData.phone && reqData.phone.cnt_code
              ? reqData.phone.cnt_code
              : '+1'
          businessProfileData['phone.num'] =
            reqData.phone && reqData.phone.num ? reqData.phone.num : ''
          businessData.link = reqData.link ? reqData.link : ''
        }
        if (reqData.profile_form) {
          businessData.tagline = reqData.tagline ? reqData.tagline : ''
          businessData.launch = reqData.launch ? reqData.launch : ''
          businessProfileData.license = reqData.license ? reqData.license : ''
         businessProfileData.license_state = reqData.license_state ? reqData.license_state : '' 
         businessProfileData.description = reqData.description
            ? reqData.description
            : ''
          businessProfileData.history = reqData.history ? reqData.history : ''
          businessProfileData.certificates = reqData.certificates ? reqData.certificates : ''
          businessProfileData.diff_services = reqData.diff_services
            ? reqData.diff_services
            : ''
          // businessProfileData.services = reqData.services
          //   ? reqData.services
          //   : "";
          // businessProfileData.solutions = reqData.solutions
          //   ? reqData.solutions
          //   : "";
          // businessProfileData.zips = reqData.zips ? reqData.zips.split(",").map(function (el) {
          //   return el.trim();
          // }) : [];
          businessProfileData['price_range.from'] =
            reqData.price_range && reqData.price_range.from
              ? reqData.price_range.from
              : ''
          businessProfileData['price_range.to'] =
            reqData.price_range && reqData.price_range.to
              ? reqData.price_range.to
              : ''
              businessProfileData['price_range.priceBasis'] =
              reqData.price_range && reqData.price_range.priceBasis
                ? reqData.price_range.priceBasis
                : 'visit'
          businessProfileData.hours = reqData.hours ? reqData.hours : ''
        }
        if (reqData.social_form) {
          businessProfileData.social_links = reqData.social_links
            ? reqData.social_links
            : []
        }
        //to update preferences
        if (reqData.gender != undefined) {
          businessProfileData.gender = reqData.gender
        }
        if (reqData.cust_gender && reqData.cust_gender.length >= 0) {
          businessProfileData.cust_gender = reqData.cust_gender
        }

        if (reqData.csv_services_option && reqData.csv_services_option!="") {
          businessProfileData.csv_services_option = reqData.csv_services_option;
        }
        if (reqData.csv_conditions_option && reqData.csv_conditions_option!="") {
          businessProfileData.csv_conditions_option = reqData.csv_conditions_option;
        }

        if (reqData.provider_gender && reqData.provider_gender.length >= 0) {
          businessProfileData.provider_gender = reqData.provider_gender
        }
        if (reqData.age_groups && reqData.age_groups.length >= 0) {
          businessProfileData.age_groups = reqData.age_groups
        }
        if (reqData.languages && reqData.languages.length >= 0) {
          businessProfileData.languages = reqData.languages
        }
        // is_complete
        if (reqData.is_complete != undefined) {
          businessData.is_complete = reqData.is_complete
        }
        // is_published
        if (reqData.is_published != undefined) {
          businessData.is_published = reqData.is_published
          businessProfileData.is_published = reqData.is_published
        }
        // is_paused
        if (reqData.is_paused != undefined) {
          businessData.is_paused = reqData.is_paused
        }
        // paused_at
        if (reqData.is_paused) {
          businessData.paused_at = new Date()
        }
        // paused_step
        if (reqData.paused_step) {
          businessData.paused_step = reqData.paused_step
        }
        if (reqData.csv_services != undefined) {
          businessProfileData.csv_services = reqData.csv_services;
        }
        if (reqData.csv_conditions != undefined) {
          businessProfileData.csv_conditions = reqData.csv_conditions;
        }
       
        
        if (errors.length) {
          cb(errors, HttpStatus.UNPROCESSABLE_ENTITY)
        } else {
          Zips.findOne({ state: businessProfileData.state }, function (
            err,
            data,
          ) {
            if (err) {
              console.log('Could not get stateCode for state name', err)
              cb(
                'Something went wrong while fetching a state code for state.',
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            }
            if (data && data.state && data.st) {
              businessProfileData.st = data.st
              if (businessProfileData.city) {
                businessProfileData.name =
                  businessProfileData.city + '-' + data.st
              }
            }
            cb(
              null,
              userData,
              businessNameData,
              businessData,
              businessProfileData,
            )
          })
        }
      },
      function (userData, businessNameData, businessData, profileData, cb) {
        if (userData && !userData.business) {
          //get the deafult plan to setup business
          Plan.findOne({ is_default: true, status: true }, function (
            err,
            plan,
          ) {
            if (err) {
              console.log('Could not get default business plan', err)
              cb(
                'Something went wrong while setting up a business plan.',
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              businessData.plan = plan._id
              cb(null, userData, businessNameData, businessData, profileData)
            }
          })
        } else {
          cb(null, userData, businessNameData, businessData, profileData)
        }
      },
      function (userData, businessNameData, businessData, profileData, cb) {
        // Save data
        if (userData && !userData.business) {
          businessData.user = userData._id
          businessData.allow_publish = allow_publish
          var business = new BusinessModel(businessData)
          business.save(function (err, newBusiness) {
            if (err) {
              console.log('Could not create default business profile', err)
              cb(
                'Something went wrong while setting up a business.',
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              cb(null, userData, businessNameData, newBusiness, profileData)
              // Provider.findOneAndUpdate({ _id: user_id }, {
              //   first_name: reqData.first_name || 'Hello',
              //   last_name: reqData.last_name,
              //   job_type: reqData.job_type,
              //   job_title: reqData.job_title,
              //   business: newBusiness._id,
              //   business_name: businessNameData.name
              // }, function (err, upadtedUser) {
              //   if (err) {
              //     console.log("Could not save business id of default business profile", err);
              //     cb("Something went wrong while setting up a business.", HttpStatus.INTERNAL_SERVER_ERROR);
              //   } else {
              //     cb(null, userData, newBusiness, profileData);
              //   }
              // });
              // console.log("userData::: ", userData);
              // console.log("businessNameData::: ", businessNameData);
              // updateWPUser(userData, businessNameData, function () { });
              // updateNodeBBUser(userData, businessNameData);
            }
          })
        } else {
          BusinessModel.findOneAndUpdate(
            { _id: userData.business._id },
            businessData,
            { new: true },
            function (err, business) {
              if (err) {
                console.log('Error in saving business details', err)
                cb(
                  'Something went wrong while saving business details.',
                  HttpStatus.INTERNAL_SERVER_ERROR,
                )
              } else {
                cb(null, userData, businessNameData, business, profileData)
              }
            },
          )
        }
      },
      function (userData, businessNameData, businessData, profileData, cb) {
        var proInfo = {
          business: businessData._id,
        }

        if (businessNameData.name) {
          proInfo.business_name = businessNameData.name
        }

        if (reqData.basic_form) {
          proInfo.first_name = reqData.first_name
          proInfo.last_name = reqData.last_name
          proInfo.job_type = reqData.job_type
          proInfo.job_title = reqData.job_title
        }

        if (_.isBoolean(reqData.email_opt_in)) {
          proInfo.email_opt_in = reqData.email_opt_in
        }

        Provider.findOneAndUpdate(
          { _id: user_id },
          proInfo,
          { new: true },
          function (err, upadtedUser) {
            if (err) {
              console.log(
                'Could not save business id of default business profile',
                err,
              )
              cb(
                'Something went wrong while setting up a business.',
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              updateWPUser(upadtedUser, businessNameData, function () {})
              updateNodeBBUser(userData, businessNameData)
              cb(null, userData, businessData, profileData)
            }
          },
        )
      },
      function (userData, businessData, profileData, cb) {
        // Save data
        if (userData && !userData.business && !location_id) {
          profileData.business = businessData._id
          var businessLocation = new BusinessLocationsModel(profileData)
          businessLocation.save(function (err, newBusinessLocation) {
            if (err) {
              console.log(
                'Could not create default business location profile',
                err,
              )
              cb(
                'Something went wrong while setting up a business.',
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              location_id = newBusinessLocation._id
              BusinessModel.findOneAndUpdate(
                { _id: businessData._id },
                {
                  $addToSet: {
                    locations: {
                      location: newBusinessLocation._id,
                      is_default: !userData.business,
                    },
                  },
                },
                { new: true },
                function (err, upadtedUser) {
                  if (err) {
                    console.log(
                      'Could not save business id of default business profile',
                      err,
                    )
                    cb(
                      'Something went wrong while setting up a business.',
                      HttpStatus.INTERNAL_SERVER_ERROR,
                    )
                  } else {
                    cb(null, businessData)
                  }
                },
              )
            }
          })
        } else {
          BusinessLocationsModel.findOneAndUpdate(
            { _id: location_id },
            profileData,
            { new: true },
            function (err, businessLocation) {
              if (err) {
                console.log('Error in saving business location details', err)
                cb(
                  'Something went wrong while saving business location details.',
                  HttpStatus.INTERNAL_SERVER_ERROR,
                )
              } else {
                cb(null, businessData)
              }
            },
          )
        }
      },
      function (businessData, cb) {
        if (location_id && reqData.about_services) {
          BusinessLocationsModel.findOneAndUpdate(
            { _id: location_id },
            { about_services: reqData.about_services },
            function (err, result) {
              if (err) {
                console.log('Error in saving business location details', err)
                cb(
                  'Something went wrong while saving pro service description.',
                  HttpStatus.INTERNAL_SERVER_ERROR,
                )
              } else {
                cb(null, businessData)
              }
            },
          )
        } else {
          cb(null, businessData)
        }
      },
        // code uncommmentd by abid to add new services 
        function (businessData, cb) {
        if (location_id && reqData.csv_services) {
          if (reqData.csv_services  && reqData.csv_services!=undefined && reqData.csv_services!="") {
            addBusinessLocationServicesComma(reqData.csv_services,businessData.category,businessData.subcategory, (err, results) => {
              if (err) {
                console.log(err);
                cb(err);
              }
             var update = { services: results } ;
              BusinessLocationsModel.findOneAndUpdate({ _id: location_id }, update, function (err, businessLocation) {
                if (err) {
                   console.log("Error in saving business location details", err);
                  cb("Something went wrong while saving business location details.", HttpStatus.INTERNAL_SERVER_ERROR);
                } else {
                  cb(null, businessData);
                }
              });
            });
          }
          else {
            cb(null, businessData);
          }
        }
        else {
          cb(null, businessData);
        }
      },
      function (businessData, cb) {
        if (location_id && reqData.about_solutions) {
          BusinessLocationsModel.findOneAndUpdate(
            { _id: location_id },
            { about_solutions: reqData.about_solutions },
            function (err, result) {
              if (err) {
                console.log('Error in saving business location details', err)
                cb(
                  'Something went wrong while saving pro solution description.',
                  HttpStatus.INTERNAL_SERVER_ERROR,
                )
              } else {
                cb(null, businessData)
              }
            },
          )
        } else {
          cb(null, businessData)
        }
      },
      function (businessData, cb) {
        if (location_id && reqData.csv_conditions) {
          if (reqData.csv_conditions && reqData.csv_conditions!=undefined && reqData.solutions!="") {
            addBusinessLocationSolutionsComma(reqData.csv_conditions,businessData.category,businessData.subcategory,(err, results) => {
              if (err) {
                console.log(err);
                cb(err);
              }
              var update = { conditions_treated: results } ;
              BusinessLocationsModel.findOneAndUpdate({ _id: location_id }, update, function (err, businessLocation) {
                if (err) {
                  console.log("Error in saving business location details", err);
                  cb("Something went wrong while saving business location details.", HttpStatus.INTERNAL_SERVER_ERROR);
                } else {
                  cb(null, businessData);
                }
              });
            });
          }
          else {
            cb(null, businessData);
          }
        }
        else {
          cb(null, businessData);
        }
      },
      //new code by Abid to update category /subcategory/condition/service viewview on publish 
      //businessData.is_published
      function (businessData, cb) {
        if (businessData.is_published) {
          if (businessData.category) {
            //update 
            BusinessCategoriesModel.findOneAndUpdate({_id: businessData.category}, {search_status: true}, {}, function (err, categoryData) {
              if (err) {
                console.log("Error: category update", err);
                return cb(err);
              }
              cb(null, businessData);
            });

          }
          else {
            cb(null, businessData);
          }
        }
        else {
          cb(null, businessData);
        }
      },
       //businessData.is_published
       function (businessData, cb) {
        if (businessData.is_published) {
          if (businessData.subcategory ) {
            //update 
            BusinessSubCategoriesModel.findOneAndUpdate({_id: businessData.subcategory}, {search_status: true}, {}, function (err, categoryData) {
              if (err) {
                console.log("Error: category update", err);
                return cb(err);
              }
              cb(null, businessData);
            });

          }
          else {
            cb(null, businessData);
          }
        }
        else {
          cb(null, businessData);
        }
      },
      function (businessData, cb) {
        if (businessData.is_published) {
          if (businessData.category ) {  
            //update 
            BusinessServicesModel.updateMany({category: businessData.category}, {search_status: true}, function (err, categoryData) {
              if (err) {
                console.log("Error: category update", err);
                return cb(err);
              }

              BusinessConditionsTreatedModel.updateMany({category: businessData.category}, {search_status: true}, function (err, categoryData) {
                if (err) {
                  console.log("Error: category update", err);
                  return cb(err);
                }
  
                cb(null, businessData);
              });


              
            });

          }
          else {
            cb(null, businessData);
          }
        }
        else {
          cb(null, businessData);
        }
      },
      function (businessData, cb) {
        BusinessModel.findOne({ user: user_id })
          .populate({
            path: 'name',
            model: 'BusinessNames',
          })
          .populate({
            path: 'category',
            model: 'BusinessCategories',
          })
          .populate({
            path: 'locations.location',
            model: 'BusinessLocations',
          })
          .lean()
          .exec(function (err, businessData) {
            if (err) {
              console.log(
                'Error while fetching pro details for validation',
                err,
              )
              cb(
                'Something went wrong while getting business details.',
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              cb(null, null, businessData)
            }
          })
      },
    ],
    function (err, statusCode, businessData) {
      if (err) {
        res.status(statusCode).json({ status: 'error', message: err })
      } else {
        res.json({ status: 'success', data: businessData })
      }
    },
  )
}

function checkBusinessName(req, res, next) {
  var reqData = req.body
  var user_id = req.body.id
  var name = new RegExp('^' + reqData.name + '$', 'i')
  BusinessNamesModel.find({ name: name }, function (err, name) {
    if (err) {
      return res
        .status(500)
        .send({ status: 'error', message: 'Error: Fetching names' })
    } else if (!name.length) {
      // case where typed name is already not in db
      return res.json({ status: 'success' })
    } else {
      // case when types name is found in db, then search if is allocated to any business
      BusinessModel.find({ name: name[0]['_id'] }, function (err, docs) {
        if (err) {
          return res
            .status(500)
            .send({ status: 'error', message: 'Error: Fetching businesses' })
        } else if (!docs.length) {
          // name allocated to no business
          return res.json({ status: 'success' })
        } else {
          // name is allocated to business
          if (docs[0]['user'] == user_id) {
            // name allocated to sign in user
            return res.json({ status: 'success' })
          } else {
            // name allocated to somebody else (show alert)
            return res
              .status(500)
              .send({ status: 'error', message: 'Error: Name already exist' })
          }
        }
      })
    }
  })
}
function sendReviewsRequests(req, res, next) {
  var { emails, message, tagline } = req.body,
    { id } = req.params,
    subject = 'Request for your review'
  async.waterfall(
    [
      function (cb) {
        // Get User Info
        var condition = { _id: id, is_deleted: false }
        Provider.findOne(condition, { username: 1, business: 1, picture: 1 })
          .populate({
            path: 'business',
            populate: [
              {
                path: 'name',
                model: 'BusinessNames',
                select: '_id, name',
              },
            ],
          })
          .lean()
          .exec(function (err, userData) {
            if (err) {
              console.log('find user Error:', err)
              return cb('No profile found', HttpStatus.NO_CONTENT)
            }
            if (userData) {
              cb(null, userData)
            } else {
              cb('No profile found', HttpStatus.NO_CONTENT)
            }
          })
      },
      function (userData, cb) {
        var mailingData = {
          sub: subject,
          tagline: tagline,
          message: message,
          sender: id,
          recps: emails.split(','),
          type: 'Reviews Request',
        }
        var mail = new MailingModel(mailingData)
        mail.save(function (err, mailing) {
          if (err) {
            console.log('Save mailing details Error:', err)
            return cb(
              'Error while saving Mailing details',
              HttpStatus.INTERNAL_SERVER_ERROR,
            )
          }
          cb(null, userData, mailing)
        })
      },
      function (userData, mailing, cb) {
        var emailIds = emails.split(',').map(function (e) {
            return e.trim()
          }),
          recipients = []
        async.eachSeries(
          emailIds,
          function (emailId, nextEmail) {
            var requestData = {
              user: id,
              business: userData.business._id,
              sub: subject,
              message: message,
              recipient: emailId,
              bounced: !FUNC.validateEmail(emailId),
            }
            if (FUNC.validateEmail(emailId)) {
              recipients.push(emailId)
            }
            var request = new RequestModel(requestData)
            request.save(function (err, reviewReq) {
              if (err) {
                console.log('Save request data Error:', err)
                return nextEmail('Error while saving request data')
              }
              nextEmail()
            })
          },
          function (err) {
            if (err) {
              return cb(err, HttpStatus.INTERNAL_SERVER_ERROR)
            }
            cb(null, userData, mailing, recipients)
          },
        )
      },
      function (userData, mailing, recipients, cb) {
        async.each(
          recipients,
          function (recipient, nextRecipient) {
            var emailData = {
              item_link: `${process.env.ANGULAR_URL}pro/user/${userData.username}/review`,
              picture_url: `${
                userData.picture
                  ? urljoin(process.env.IMAGE_THUMB_URL, userData.picture)
                  : ''
              }`,
              business_name: `${
                userData.business &&
                userData.business.name &&
                userData.business.name.name
                  ? userData.business.name.name
                  : ''
              }`,
              message: message,
              tagline: tagline,
              bgColor: '#3AA757',
            }
            FUNC.sendMail(
              'emails/request_reviews',
              `Request for review from ${emailData.business_name}`,
              recipient,
              emailData,
              function (err) {
                if (err) {
                  console.log('Error: Reviews Request email', err)
                  return nextRecipient(
                    "Some error occured. Couldn't send mail to " +
                      recipients.toString(),
                    HttpStatus.INTERNAL_SERVER_ERROR,
                  )
                }
                console.log('Mail: Sent.')
                nextRecipient()
              },
            )
          },
          function (err) {
            if (err) {
              return cb(err, HttpStatus.INTERNAL_SERVER_ERROR)
            }
            cb()
          },
        )
      },
    ],
    function (err, statusCode) {
      // Send response
      if (err) {
        return res.status(statusCode).json({ status: 'error', message: err })
      }
      res.json({
        status: 'success',
        message: 'Request review mail sent successfully.',
      })
    },
  )
}

function manageTestimonials(req, res, next) {
  var tstmnl = req.body,
    { id, tstmnlId } = req.params,
    tstmnls = [],
    update = {},
    condition = {}
  // if (Array.isArray(reqData) && !reqData.length) {
  // 	return res.status(HttpStatus.BAD_REQUEST).json({status: 'error', message: "Testimonials data is missing."});
  // }

  async.waterfall(
    [
      function (cb) {
        // if (!tstmnl.testimonial) {
        // 	return cb("Testimonial is missing", HttpStatus.BAD_REQUEST);
        // }
        if (tstmnlId) {
          condition['testimonials._id'] = tstmnlId
          update['testimonials.$.testimonial'] = tstmnl.testimonial
            ? tstmnl.testimonial
            : ''
          update['testimonials.$.provider'] = tstmnl.provider
            ? tstmnl.provider
            : ''
          update['testimonials.$.relationship'] = tstmnl.relationship
            ? tstmnl.relationship
            : ''
          update['testimonials.$.provided_at'] = tstmnl.provided_at
            ? tstmnl.provided_at
            : ''
        } else {
          condition = { _id: id }
          update = { $addToSet: { testimonials: tstmnl } }
        }
        BusinessModel.findOneAndUpdate(
          condition,
          update,
          { new: true },
          function (err, business) {
            if (err) {
              console.log('Error: Could not add/update testimonial: ' + err)
              return cb(
                'Error: Could not add/update testimonial',
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            }
            cb(null, null, business.testimonials)
          },
        )
      },
    ],
    function (err, stcode, testimonials) {
      if (err) {
        res.status(stcode).json({ status: 'error', message: err })
      } else {
        res.json({ status: 'success', data: testimonials })
      }
    },
  )
}

function manageRecognitions(req, res, next) {
  var recog = req.body,
    { id, recogId } = req.params,
    update = {},
    condition = {}
  // if (Array.isArray(reqData) && !reqData.length) {
  // 	return res.status(HttpStatus.BAD_REQUEST).json({status: 'error', message: "Recognitions data is missing."});
  // }

  async.waterfall(
    [
      function (cb) {
        if (recogId) {
          condition['recognitions._id'] = recogId
          update['recognitions.$.tagline'] = recog.tagline ? recog.tagline : ''
          update['recognitions.$.org'] = recog.org ? recog.org : ''
          update['recognitions.$.provided_at'] = recog.provided_at
            ? recog.provided_at
            : ''
        } else {
          condition = { _id: id }
          update = { $addToSet: { recognitions: recog } }
        }
        BusinessModel.findOneAndUpdate(
          condition,
          update,
          { new: true },
          function (err, business) {
            if (err) {
              console.log('Error: Could not add/update Recognition: ' + err)
              return cb(
                'Error: Could not add/update Recognition',
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            }
            cb(null, null, business.recognitions)
          },
        )
      },
    ],
    function (err, stcode, recognitions) {
      if (err) {
        res.status(stcode).json({ status: 'error', message: err })
      } else {
        res.json({ status: 'success', data: recognitions })
      }
    },
  )
}

function deleteTestimonial(req, res, next) {
  var { id, tstmnlId } = req.params
  BusinessModel.findOneAndUpdate(
    { _id: id },
    { $pull: { testimonials: { _id: tstmnlId } } },
    { multi: true },
    function (err, business) {
      if (err) {
        console.log('Error: Could not remove testimonial: ' + err)
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          status: 'error',
          message: 'Error: Could not remove testimonial',
        })
      }
      res.json({ status: 'success', data: business.testimonials })
    },
  )
}

function deleteRecognition(req, res, next) {
  var { id, recogId } = req.params
  BusinessModel.findOneAndUpdate(
    { _id: id },
    { $pull: { recognitions: { _id: recogId } } },
    { multi: true },
    function (err, business) {
      if (err) {
        console.log('Error: Could not remove Recognition: ' + err)
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          status: 'error',
          message: 'Error: Could not remove Recognition',
        })
      }
      res.json({ status: 'success', data: business.recognitions })
    },
  )
}

function reviewsInfo(req, res, next) {
  var { id, locId } = req.params
  ReviewModel.aggregate([
    {
      $match: {
        business: mongoose.Types.ObjectId(id),
        location: mongoose.Types.ObjectId(locId),
        is_deleted: false,
      },
    },
    // {$group: {
    // 	_id: null,
    // 	avgRatings : {$avg: "$ratings"},
    // 	total: {$sum: 1},
    // 	count1: {$sum: {$cond: [{$eq: ['$ratings', 1]}, 1, 0]}},
    // 	count2: {$sum: {$cond: [{$eq: ['$ratings', 2]}, 1, 0]}},
    // 	count3: {$sum: {$cond: [{$eq: ['$ratings', 3]}, 1, 0]}},
    // 	count4: {$sum: {$cond: [{$eq: ['$ratings', 4]}, 1, 0]}},
    // 	count5: {$sum: {$cond: [{$eq: ['$ratings', 5]}, 1, 0]}},
    // 	keyword1: {$sum: {$cond: [{$in: ["Knowledgeable", '$keywords']}, 1, 0]}},
    // 	keyword2: {$sum: {$cond: [{$in: ["Punctual", '$keywords']}, 1, 0]}},
    // 	keyword3: {$sum: {$cond: [{$in: ["Courteous & professional", '$keywords']}, 1, 0]}},
    // 	keyword4: {$sum: {$cond: [{$in: ["Office & staff", '$keywords']}, 1, 0]}}
    // }},
    // {$project:{
    // 	avgRatings: "$avgRatings",
    // 	total: "$total",
    // 	reviewCounts: {
    // 		1: "$count1",
    // 		2: "$count2",
    // 		3: "$count3",
    // 		4: "$count4",
    // 		5: "$count5"
    // 	},
    // 	reviewPercentage: {
    // 		1: {$multiply: [{$divide: ["$count1", "$total"]}, 100]},
    // 		2: {$multiply: [{$divide: ["$count2",  "$total"]}, 100]},
    // 		3: {$multiply: [{$divide: ["$count3", "$total"]}, 100]},
    // 		4: {$multiply: [{$divide: ["$count4", "$total"]}, 100]},
    // 		5: {$multiply: [{$divide: ["$count5", "$total"]}, 100]}
    // 	},
    // 	keywordCounts: {
    // 		Knowledgeable: "$keyword1",
    // 		Punctual: "$keyword2",
    // 		"Courteous & professional": "$keyword3",
    // 		"Office & staff": "$keyword4"
    // 	},
    // 	keywordPercentage: {
    // 		Knowledgeable: {$multiply: [{$divide: ["$keyword1", "$total"]}, 100]},
    // 		Punctual: {$multiply: [{$divide: ["$keyword2", "$total"]}, 100]},
    // 		"Courteous & professional": {$multiply: [{$divide: ["$keyword3", "$total"]}, 100]},
    // 		"Office & staff": {$multiply: [{$divide: ["$keyword4", "$total"]}, 100]}
    // 	}
    // }}
    { $unwind: '$keywords' },
    {
      $group: {
        _id: '$_id',
        ratings: { $first: '$ratings' },
        RKEY0Count: {
          $sum: { $cond: [{ $eq: ['$keywords.key', 'RKEY0'] }, 1, 0] },
        },
        RKEY0Sum: {
          $sum: {
            $cond: [{ $eq: ['$keywords.key', 'RKEY0'] }, '$keywords.rate', 0],
          },
        },
        RKEY1Count: {
          $sum: { $cond: [{ $eq: ['$keywords.key', 'RKEY1'] }, 1, 0] },
        },
        RKEY1Sum: {
          $sum: {
            $cond: [{ $eq: ['$keywords.key', 'RKEY1'] }, '$keywords.rate', 0],
          },
        },
        RKEY2Count: {
          $sum: { $cond: [{ $eq: ['$keywords.key', 'RKEY2'] }, 1, 0] },
        },
        RKEY2Sum: {
          $sum: {
            $cond: [{ $eq: ['$keywords.key', 'RKEY2'] }, '$keywords.rate', 0],
          },
        },
        RKEY3Count: {
          $sum: { $cond: [{ $eq: ['$keywords.key', 'RKEY3'] }, 1, 0] },
        },
        RKEY3Sum: {
          $sum: {
            $cond: [{ $eq: ['$keywords.key', 'RKEY3'] }, '$keywords.rate', 0],
          },
        },
        RKEY4Count: {
          $sum: { $cond: [{ $eq: ['$keywords.key', 'RKEY4'] }, 1, 0] },
        },
        RKEY4Sum: {
          $sum: {
            $cond: [{ $eq: ['$keywords.key', 'RKEY4'] }, '$keywords.rate', 0],
          },
        },
        RKEY5Count: {
          $sum: { $cond: [{ $eq: ['$keywords.key', 'RKEY5'] }, 1, 0] },
        },
        RKEY5Sum: {
          $sum: {
            $cond: [{ $eq: ['$keywords.key', 'RKEY5'] }, '$keywords.rate', 0],
          },
        },
        RKEY6Count: {
          $sum: { $cond: [{ $eq: ['$keywords.key', 'RKEY6'] }, 1, 0] },
        },
        RKEY6Sum: {
          $sum: {
            $cond: [{ $eq: ['$keywords.key', 'RKEY6'] }, '$keywords.rate', 0],
          },
        },
        RKEY7Count: {
          $sum: { $cond: [{ $eq: ['$keywords.key', 'RKEY7'] }, 1, 0] },
        },
        RKEY7Sum: {
          $sum: {
            $cond: [{ $eq: ['$keywords.key', 'RKEY7'] }, '$keywords.rate', 0],
          },
        },
        RKEY8Count: {
          $sum: { $cond: [{ $eq: ['$keywords.key', 'RKEY8'] }, 1, 0] },
        },
        RKEY8Sum: {
          $sum: {
            $cond: [{ $eq: ['$keywords.key', 'RKEY8'] }, '$keywords.rate', 0],
          },
        },
        RKEY9Count: {
          $sum: { $cond: [{ $eq: ['$keywords.key', 'RKEY9'] }, 1, 0] },
        },
        RKEY9Sum: {
          $sum: {
            $cond: [{ $eq: ['$keywords.key', 'RKEY9'] }, '$keywords.rate', 0],
          },
        },
      },
    },
    {
      $group: {
        _id: null,
        avgRatings: { $avg: '$ratings' },
        total: { $sum: 1 },
        //count1: { $sum: { $cond: [{ $eq: ['$ratings', 1] }, 1, 0] } },
        count1: { $sum: { $cond: [{ $and: [{ $gte: ['$ratings', 1] },{ $lt: ['$ratings', 2] } ]}, 1, 0] } },
        count2: { $sum: { $cond: [{ $and: [{ $gte: ['$ratings', 2] },{ $lt: ['$ratings', 3] } ]}, 1, 0] } },
        count3: { $sum: { $cond: [{ $and: [{ $gte: ['$ratings', 3] },{ $lt: ['$ratings', 4] } ]}, 1, 0] } },
        count4: { $sum: { $cond: [{ $and: [{ $gte: ['$ratings', 4] },{ $lt: ['$ratings', 5] } ]}, 1, 0] } },
        count5: { $sum: { $cond: [{ $and: [{ $gte: ['$ratings', 5] },{ $lt: ['$ratings', 6] } ]}, 1, 0] } },
        RKEY0Count: { $sum: '$RKEY0Count' },
        RKEY0Sum: { $sum: '$RKEY0Sum' },
        RKEY1Count: { $sum: '$RKEY1Count' },
        RKEY1Sum: { $sum: '$RKEY1Sum' },
        RKEY2Count: { $sum: '$RKEY2Count' },
        RKEY2Sum: { $sum: '$RKEY2Sum' },
        RKEY3Count: { $sum: '$RKEY3Count' },
        RKEY3Sum: { $sum: '$RKEY3Sum' },
        RKEY4Count: { $sum: '$RKEY4Count' },
        RKEY4Sum: { $sum: '$RKEY4Sum' },
        RKEY5Count: { $sum: '$RKEY5Count' },
        RKEY5Sum: { $sum: '$RKEY5Sum' },
        RKEY6Count: { $sum: '$RKEY6Count' },
        RKEY6Sum: { $sum: '$RKEY6Sum' },
        RKEY7Count: { $sum: '$RKEY7Count' },
        RKEY7Sum: { $sum: '$RKEY7Sum' },
        RKEY8Count: { $sum: '$RKEY8Count' },
        RKEY8Sum: { $sum: '$RKEY8Sum' },
        RKEY9Count: { $sum: '$RKEY9Count' },
        RKEY9Sum: { $sum: '$RKEY9Sum' },
      },
    },
    {
      $project: {
        avgRatings: '$avgRatings',
        total: '$total',
        reviewCounts: {
          1: '$count1',
          2: '$count2',
          3: '$count3',
          4: '$count4',
          5: '$count5',
        },
        reviewPercentage: {
          1: { $multiply: [{ $divide: ['$count1', '$total'] }, 100] },
          2: { $multiply: [{ $divide: ['$count2', '$total'] }, 100] },
          3: { $multiply: [{ $divide: ['$count3', '$total'] }, 100] },
          4: { $multiply: [{ $divide: ['$count4', '$total'] }, 100] },
          5: { $multiply: [{ $divide: ['$count5', '$total'] }, 100] },
        },
        keywords: {
          RKEY0: {
            $cond: [
              { $eq: ['$RKEY0Count', 0] },
              0,
              { $divide: ['$RKEY0Sum', '$RKEY0Count'] },
            ],
          },
          RKEY1: {
            $cond: [
              { $eq: ['$RKEY1Count', 0] },
              0,
              { $divide: ['$RKEY1Sum', '$RKEY1Count'] },
            ],
          },
          RKEY2: {
            $cond: [
              { $eq: ['$RKEY2Count', 0] },
              0,
              { $divide: ['$RKEY2Sum', '$RKEY2Count'] },
            ],
          },
          RKEY3: {
            $cond: [
              { $eq: ['$RKEY3Count', 0] },
              0,
              { $divide: ['$RKEY3Sum', '$RKEY3Count'] },
            ],
          },
          RKEY4: {
            $cond: [
              { $eq: ['$RKEY4Count', 0] },
              0,
              { $divide: ['$RKEY4Sum', '$RKEY4Count'] },
            ],
          },
          RKEY5: {
            $cond: [
              { $eq: ['$RKEY5Count', 0] },
              0,
              { $divide: ['$RKEY5Sum', '$RKEY5Count'] },
            ],
          },
          RKEY6: {
            $cond: [
              { $eq: ['$RKEY6Count', 0] },
              0,
              { $divide: ['$RKEY6Sum', '$RKEY6Count'] },
            ],
          },
          RKEY7: {
            $cond: [
              { $eq: ['$RKEY7Count', 0] },
              0,
              { $divide: ['$RKEY7Sum', '$RKEY7Count'] },
            ],
          },
          RKEY8: {
            $cond: [
              { $eq: ['$RKEY8Count', 0] },
              0,
              { $divide: ['$RKEY8Sum', '$RKEY8Count'] },
            ],
          },
          RKEY9: {
            $cond: [
              { $eq: ['$RKEY9Count', 0] },
              0,
              { $divide: ['$RKEY9Sum', '$RKEY9Count'] },
            ],
          },
        },
      },
    },
  ]).exec(function (err, reviews) {
    if (err) {
      console.log('Error: Unable to fetch Reviews: ' + err)
      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json({ status: 'error', message: 'Error: Could not fetch Reviews' })
    }
    res.json({ status: 'success', data: reviews })
  })
}

function listReviews(req, res, next) {
  var { id, locId } = req.params,
    condition = {
      business: id,
      location: locId,
      is_deleted: false,
     // is_flagged: false,
    },
    sort = { _id: -1 },
    skip = 0,
    limit = 10,
    { s, f, p, rw, r } = req.query //s= sort(1: Date - default, 2: Ratings) f = Search String, p =  Page Number, rw =  Reviewer Filter, r = Ratings filter
  if (s && s != 1) {
    sort = { ratings: -1 }
  }
  if (rw && rw != 1) {
    condition.verified = true
  }
  r = parseInt(r, 10)
  if (r && r >= 1) {
    condition.ratings = { $gte: r, $lt: r + 1 }
  }
  if (f) {
    condition['$or'] = [
      {
        title: {
          $regex: f,
          $options: 'i',
        },
      },
      {
        details: {
          $regex: f,
          $options: 'i',
        },
      },
    ]
  }
  if (p && p > 1) {
    skip = limit * (p - 1)
  }
  ReviewModel.find(condition, {
    user: 1,
    title: 1,
    commit: 1,
    verified: 1,
    details: 1,
    ratings: 1,
    keywords: 1,
    created: 1,
    is_flagged:1,
    total_like:1,
    review_like: 1,
    review_flag:1,
    comments: [{ $elemMatch: { is_flagged: false } }],
  })
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .populate({
      path: 'user',
      select:
        '-password -login_token -login_type -reset_token -reset_token_expire',
      populate: {
        path: 'business',
        populate: [
          {
            path: 'locations.location',
            model: 'BusinessLocations',
          },
        ],
      },
    })
    .populate(
      'comments.user',
      '-password -login_token -login_type -reset_token -reset_token_expire',
    )
    .then(function (reviews) {
      res.json({ status: 'success', data: reviews })
    })
    .catch(function (err) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        status: 'error',
        message: 'Error: Could not fetch Reviews',
      })
    })
}

function listReviewsDetails(req, res, next) {
  var { reviewId } = req.params,
    condition = {
      _id: reviewId,
      is_deleted: false,
      is_flagged: false,
    },
    sort = { _id: -1 },
    skip = 0,
    limit = 10,
    { s, f, p, rw, r } = req.query //s= sort(1: Date - default, 2: Ratings) f = Search String, p =  Page Number, rw =  Reviewer Filter, r = Ratings filter
  if (s && s != 1) {
   // sort = { ratings: -1 }
  }
  if (rw && rw != 1) {
   // condition.verified = true
  }
  r = parseInt(r, 10)
  if (r && r >= 1) {
   // condition.ratings = { $gte: r, $lt: r + 1 }
  }
  
  ReviewModel.find(condition, {
    user: 1,
    title: 1,
    commit: 1,
    verified: 1,
    details: 1,
    ratings: 1,
    keywords: 1,
    created: 1,
    comments: [{ $elemMatch: { is_flagged: false } }],
  })
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .populate({
      path: 'user',
      select:
        '-password -login_token -login_type -reset_token -reset_token_expire',
      populate: {
        path: 'business',
        populate: [
          {
            path: 'locations.location',
            model: 'BusinessLocations',
          },
        ],
      },
    })
    .populate(
      'comments.user',
      '-password -login_token -login_type -reset_token -reset_token_expire',
    )
    .then(function (reviews) {
      res.json({ status: 'success', data: reviews })
    })
    .catch(function (err) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        status: 'error',
        message: 'Error: Could not fetch Reviews',
      })
    })
}
function myReviews(req, res, next) {
  var condition = { user: req.user._id, is_deleted: false },
    sort = { created: -1 },
    skip = 0,
    limit = 10,
    { s, f, p } = req.query //s= sort(1: Date - default, 2: Ratings) f = Search String, p =  Page Number
  if (s && s != 1) {
    sort = { ratings: -1 }
  }
  if (f) {
    condition['$or'] = [
      {
        title: {
          $regex: f,
          $options: 'i',
        },
      },
      {
        details: {
          $regex: f,
          $options: 'i',
        },
      },
    ]
  }
  if (p && p > 1) {
    skip = limit * (p - 1)
  }
  ReviewModel.find(condition, {
    user: 1,
    business: 1,
    location: 1,
    title: 1,
    details: 1,
    ratings: 1,
    keywords: 1,
    created: 1,
    updated: 1,
    commit : 1,
    comments: [{ $elemMatch: { is_flagged: false } }],
  })
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .populate({
      path: 'user',
      select:
        '-password -login_token -login_type -reset_token -reset_token_expire',
    })
    .populate({
      path: 'business',
      select: 'name user',
      populate: [
        {
          path: 'name',
          model: 'BusinessNames',
        },
        {
          path: 'user',
          select:
            '-password -login_token -login_type -reset_token -reset_token_expire',
          model: 'User',
        },
      ],
    })
    .populate('location')
    .populate(
      'comments.user',
      '-password -login_token -login_type -reset_token -reset_token_expire',
    )
    .then(function (reviews) {
      res.json({ status: 'success', data: reviews })
    })
    .catch(function (err) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        status: 'error',
        message: 'Error: Could not fetch Reviews',
      })
    })
}

function addReview(req, res, next) {
  async.waterfall(
    [
      function (cb) {
        BusinessModel.findOne({ _id: req.body.business })
          .populate('user')
          .populate('name')
          .exec(function (err, business) {
            if (err) {
              console.log('Error: Failed to fetch PRO User details', err)
              cb(
                "Error: Something went wrong. Couldn't save your review.",
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              cb(null, business)
            }
          })
      },
      function (business, cb) {
        var emailData = {
          reviews_link: `${process.env.ANGULAR_URL}pro/user/${business.user.username}/review?locId=${req.body.location}`,
          name: `${business.name.name}`,
          bgColor: '#3AA757',
        }
        FUNC.sendMail(
          'emails/review_added',
          process.env.SITE_TITLE + ' You have received a new review.',
          business.user.email,
          emailData,
          function (err) {
            if (err) {
              console.log('Error: Failed to send email to PRO User ', err)
              cb(
                "Error: Something went wrong. Couldn't save your review.",
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            }
            cb(null)
          },
        )
      },
      function (cb) {
        var reqData = req.body,
          { reviewId } = req.params
        reqData.user = req.user._id
        if (reviewId) {
          reqData.parent = reviewId
          delete reqData.keywords
          delete reqData.ratings
        } else {
          reqData.keywords = Object.keys(reqData.keywords).reduce(function (
            ac,
            e,
          ) {
            if (reqData.keywords[e] !== '') {
              ac.push({ key: e, rate: reqData.keywords[e] })
            }
            return ac
          },
          [])
          var calcValues = reqData.keywords.reduce(
            function (ac, e, i) {
              if (e && e.rate) {
                ac.s += e.rate
                ac.c++
              }
              return ac
            },
            { s: 0, c: 0 },
          )
          reqData.ratings =
            Math.round((calcValues.s / calcValues.c) * 100) / 100 // RoundOff to 2 decimal digits
        }
        var review = new ReviewModel(reqData)
        review.save(function (err, reviewData) {
          if (err) {
            console.log('Error: While saving review: ' + err)
            cb(
              "Error: Something went wrong. Couldn't save your review.",
              HttpStatus.INTERNAL_SERVER_ERROR,
            )
          }
          cb(null, reviewData)
        })
      },
      function (reviewData, cb) {
        ReviewModel.find(
          { business: req.body.business },
          { ratings: 1 },
          function (err, reviews) {
            if (err) {
              console.log('Error: While fetching all reviews: ' + err)
              return cb(
                "Error: Something went wrong. Couldn't get review details.",
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            }
            if (reviews && reviews.length) {
              var sumRatings = reviews.reduce(function (ac, c) {
                return ac + c.ratings
              }, 0)
              var avgRatings = sumRatings / reviews.length
              BusinessLocationsModel.findOneAndUpdate(
                { _id: req.body.location },
                { ratings: avgRatings, review_count: reviews.length },
                function (err, businessData) {
                  if (err) {
                    console.log(
                      'Error: While updating ratings for reviews: ' + err,
                    )
                    return cb(
                      "Error: Something went wrong. Couldn't update ratings.",
                      HttpStatus.INTERNAL_SERVER_ERROR,
                    )
                  }
                  cb(null, null, reviewData)
                },
              )
            } else cb(null, null, reviewData)
          },
        )
      },
    ],
    function (err, statusCode, reviewData) {
      if (err) {
        res.status(statusCode).json({ status: 'error', message: err })
      } else {
        res.json({ status: 'success', data: reviewData })
      }
    },
  )
}

function editReview(req, res, next) {
  var { title, details, keywords, ratings, commit } = req.body,
    { reviewId } = req.params,
    update = {}
  if (title) {
    update['title'] = title
  }
  if (details) {
    update['details'] = details
  }
  if(commit) {
    update['commit'] = commit
  }
  if (keywords) {
    // Uncommented this calculation : Dhruvin
    keywords = Object.keys(keywords).reduce(function (ac, e) {
      if (keywords[e] !== '') {
        ac.push({ key: e, rate: keywords[e] })
      }
      return ac
    }, [])
    var calcValues = keywords.reduce(
      function (ac, e, i) {
        if (e && e.rate) {
          ac.s += e.rate
          ac.c++
        }
        return ac
      },
      { s: 0, c: 0 },
    )
    ratings = Math.round((calcValues.s / calcValues.c) * 100) / 100 // RoundOff to 2 decimal digits
    update['keywords'] = keywords
    update['ratings'] = ratings
  }
  async.waterfall(
    [
      function (cb) {
        ReviewModel.findOneAndUpdate(
          { _id: reviewId, user: req.user._id },
          update,
          { new: true },
          function (err, reviewData) {
            if (err) {
              console.log('Error: While updating review: ' + err)
              return cb(
                "Error: Something went wrong. Couldn't update your review.",
              )
            }
            cb(null, reviewData)
          },
        )
      },
      function (reviewData, cb) {
        ReviewModel.find(
          { business: req.body.business },
          { ratings: 1 },
          function (err, reviews) {
            if (err) {
              console.log('Error: While fetching all reviews: ' + err)
              return cb(
                "Error: Something went wrong. Couldn't get review details.",
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            }
            if (reviews && reviews.length) {
              var sumRatings = reviews.reduce(function (ac, c) {
                return ac + c.ratings
              }, 0)
              var avgRatings = sumRatings / reviews.length
              BusinessLocationsModel.findOneAndUpdate(
                { _id: req.body.location },
                { ratings: avgRatings, review_count: reviews.length },
                function (err, businessData) {
                  if (err) {
                    console.log(
                      'Error: While updating ratings for reviews: ' + err,
                    )
                    return cb(
                      "Error: Something went wrong. Couldn't update ratings.",
                      HttpStatus.INTERNAL_SERVER_ERROR,
                    )
                  }
                  cb(null, reviewData)
                },
              )
            } else cb(null, reviewData)
          },
        )
      },
    ],
    function (err, reviewData) {
      if (err) {
        res
          .status(HttpStatus.INTERNAL_SERVER_ERROR)
          .json({ status: 'error', message: err })
      } else {
        res.json({ status: 'success', data: reviewData })
      }
    },
  )
}

function deleteReview(req, res, next) {
  var { reviewId } = req.params,
    update = { is_deleted: true }
  ReviewModel.findOneAndUpdate(
    { _id: reviewId, user: req.user._id },
    update,
    { new: true },
    function (err, reviewData) {
      if (err) {
        console.log('Error: While removing review: ' + err)
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          status: 'error',
          message: "Error: Something went wrong. Couldn't remove your review.",
        })
      }
      res.json({
        status: 'success',
        message: 'Your Review has been removed successfully.',
      })
    },
  )
}

function addReviewComment(req, res, next) {
  var { comment,commentType,commentID } = req.body,
    { reviewId } = req.params,
    update = {
      user: req.user._id,
      comment: comment,
    }
  if (!comment) {
    return res.status(HttpStatus.BAD_REQUEST).json({
      status: 'error',
      message: 'Error: Comment Text is missing. Please add text first.',
    })
  }
  if(commentType=='edit'){
    update = { $set: { "comments.$": {user: req.user._id,comment: comment}}};
    var conditions={ _id: reviewId,"comments._id":commentID};
  }
  else{
    update = { $addToSet: { comments: {user: req.user._id,comment: comment}}};
    var conditions={ _id: reviewId };
  }
  ReviewModel.findOneAndUpdate(
    conditions,
    update,
    { new: true },
    function (err, reviewData) {
      if (err) {
        console.log('Error: While updating review: ' + err)
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          status: 'error',
          message: "Error: Something went wrong. Couldn't add comment.",
        })
      }
    },
  )
    .populate({
      path: 'user',
      select:
        '-password -login_token -login_type -reset_token -reset_token_expire',
      populate: {
        path: 'business',
        populate: [
          {
            path: 'locations.location',
            model: 'BusinessLocations',
          },
        ],
      },
    })
    .populate(
      'comments.user',
      '-password -login_token -login_type -reset_token -reset_token_expire',
    )
    .then(function (reviewData) {
      res.json({ status: 'success', data: reviewData })
    })
}


function flagReviewNew(req, res, next) {
  var { flag_rsn, flag_note,is_flagged } = req.body,
  { reviewId, commentId } = req.params,
  condition = { _id: reviewId },
  update = {}

  ReviewModel.update({
    _id: reviewId
},
{
    $pull: { review_flag: { user_id:req.body.user_id } }
},function(err, data) {
  
  if(req.body.is_flagged==true){
    ReviewModel.findOneAndUpdate({
          _id: reviewId
      },
      {
          $push: { review_like: { user_id:req.body.user_id,flag_rsn:flag_rsn, flag_note:flag_note } }
      },function(err, data) {
          return res.json({'status':true,"message":'Review flagged successfully.'});
      })
    }
    else
    {
      return res.json({'status':true,"message":'Review flagged successfully.'});
    }
})

/*
  var { flag_rsn, flag_note,is_flagged } = req.body,
    { reviewId, commentId } = req.params,
    condition = { _id: reviewId },
    update = {}
  if (commentId) {
    condition['comments._id'] = commentId
    update = {
      'comments.$.is_flagged': is_flagged,
      'comments.$.flag_rsn': flag_rsn,
    }
    if (flag_note) {
      update['comments.$.flag_note'] = flag_note
    }
  } else {
    update = {
      is_flagged: is_flagged,
      flag_rsn: flag_rsn,
    }
    if (flag_note) {
      update['flag_note'] = flag_note
    }
  }
  ReviewModel.findOneAndUpdate(condition, update, { new: true }, function (
    err,
    reviewData,
  ) {
    if (err) {
      console.log('Error: While updating review: ' + err)
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        status: 'error',
        message: "Error: Something went wrong. Couldn't update the review.",
      })
    }
    res.json({ status: 'success', data: reviewData })
  })*/
}

function flagReview(req, res, next) {

  var { flag_rsn, flag_note,is_flagged } = req.body,
  { reviewId, commentId } = req.params,
  update = {}
  
  ReviewModel.update({
    _id: reviewId,
    "comments._id":commentId
},
{
    $pull: { "comments.$.comment_flag": { user_id:req.body.user_id } }
},function(err, data) {
  
  if(req.body.is_flagged==true){
    ReviewModel.findOneAndUpdate({
          _id: reviewId,
          "comments._id":commentId
      },
      {
          $push: { "comments.$.comment_flag": { user_id:req.body.user_id,flag_rsn:flag_rsn, flag_note:flag_note } }
      },function(err, data) {
          return res.json({'status':true,"message":'Review flagged successfully.'});
      })
    }
    else
    {
      return res.json({'status':true,"message":'Review flagged successfully.'});
    }
})
  /*var { flag_rsn, flag_note,is_flagged } = req.body,
    { reviewId, commentId } = req.params,
    condition = { _id: reviewId },
    update = {}
  if (commentId) {
    condition['comments._id'] = commentId
    update = {
      'comments.$.is_flagged': is_flagged,
      'comments.$.flag_rsn': flag_rsn,
    }
    if (flag_note) {
      update['comments.$.flag_note'] = flag_note
    }
  } else {
    update = {
      is_flagged: is_flagged,
      flag_rsn: flag_rsn,
    }
    if (flag_note) {
      update['flag_note'] = flag_note
    }
  }
  ReviewModel.findOneAndUpdate(condition, update, { new: true }, function (
    err,
    reviewData,
  ) {
    if (err) {
      console.log('Error: While updating review: ' + err)
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        status: 'error',
        message: "Error: Something went wrong. Couldn't update the review.",
      })
    }
    res.json({ status: 'success', data: reviewData })
  })*/

}


function listQuestions(req, res, next) {
  var { id, locId } = req.params,
    condition = {
      business: id,
      location: locId
     // is_flagged: false,
    },
    sort = { created: -1 },
    skip = 0,
    limit = 10,
    { s, f, p } = req.query //s= sort(1: Date - default, 2: Ratings) f = Search String, p =  Page Number, rw =  Reviewer Filter, r = Ratings filter
    if (s && s == 2) {
      sort = { updated: -1 }
        condition.answer={ "$nin": [ null, "" ]}
      }
      if (s && s == 3) {
        sort = { updated: -1 }
          condition.answer="";
        }
  
  
  if (f) {
    condition['$or'] = [
      {
        question: {
          $regex: f,
          $options: 'i',
        },
      },
      {
        answer: {
          $regex: f,
          $options: 'i',
        },
      },
    ]
  }
  if (p && p > 1) {
    skip = limit * (p - 1)
  }
  QuestionModel.find(condition, {
    user: 1,
    question: 1,
    answer: 1,
    created: 1,
    status:1,
  })
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .populate({
      path: 'user',
      select:
        '-password -login_token -login_type -reset_token -reset_token_expire',
      populate: {
        path: 'business',
        populate: [
          {
            path: 'locations.location',
            model: 'BusinessLocations',
          },
        ],
      },
    })
    .then(function (questions) {
      res.json({ status: 'success', data: questions })
    })
    .catch(function (err) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        status: 'error',
        message: 'Error: Could not fetch Questions',
      })
    })
}
function addQuestion(req, res, next) {
  async.waterfall(
    [
      function (cb) {
        BusinessModel.findOne({ _id: req.body.business })
          .populate('user')
          .exec(function (err, business) {
            if (err) {
              console.log('Error: Failed to fetch PRO User details', err)
              cb(
                "Error: Something went wrong. Couldn't save your review.",
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              cb(null, business)
            }
          })
      },
      function (business,cb) {
        var reqData = req.body
        reqData.user = req.user._id
        
        var question = new QuestionModel(reqData)
        question.save(function (err, questionData) {
          if (err) {
            console.log('Error: While saving question: ' + err)
            cb(
              "Error: Something went wrong. Couldn't save your question.",
              HttpStatus.INTERNAL_SERVER_ERROR,
            )
          }
          cb(null, null, questionData)
        })
      },
    ],
    function (err, statusCode, questionData) {
      if (err) {
        res.status(statusCode).json({ status: 'error', message: err })
      } else {
        res.json({ status: 'success', data: questionData })
      }
    },
  )
}

function editQuestion(req, res, next) {
  var { questionType, answer, question } = req.body,
    { questionId } = req.params,
    update = {}
  if (question) {
    update['question'] = question
  }
  if (answer) {
    update['answer'] = answer
  }
   
  async.waterfall(
    [
      function (cb) {
        QuestionModel.findOneAndUpdate(
          { _id: questionId },
          update,
          { new: true },
          function (err, questionData) {
            if (err) {
              console.log('Error: While updating question: ' + err)
              return cb(
                "Error: Something went wrong. Couldn't update your question.",
              )
            }
            cb(null, questionData)
          },
        )
      },
    ],
    function (err, questionData) {
      if (err) {
        res
          .status(HttpStatus.INTERNAL_SERVER_ERROR)
          .json({ status: 'error', message: err })
      } else {
        res.json({ status: 'success', data: questionData })
      }
    },
  )
}
function searchCategories(filters, next) {
  var { searchStr, page, limit } = filters

  var condition = { status: true,search_status:true }

  if (searchStr) {
    condition['name'] = new RegExp(searchStr.trim(), 'i')
  }

  page = (page && parseInt(page)) || 1
  limit = (limit && parseInt(limit)) || 10

  BusinessCategoriesModel.aggregate([
    { $match: condition },
    { $project: { name: 1, industry: 1,description:1 } },
    {
      $lookup: {
        from: 'industries',
        localField: 'industry',
        foreignField: '_id',
        as: 'industry',
      },
    },
    { $unwind: '$industry' },
    {
      $project: {
        name: 1,
        description:1,
        industry: '$industry.name',
        industry_id: '$industry._id',
      },
    },
    { $sort: { name: 1 } },
    { $skip: (page - 1) * limit },
    { $limit: limit },
  ]).exec(function (err, res) {
    if (err) {
      console.log('=======Search Category Error========', err, err.message)
    }
    next(err, res)
  })
}

function searchCategoriesReg(filters, next) {
  var { searchStr, stype } = filters

  var condition = { status: true }

  if (searchStr) {
    if (stype && stype === 'global') {
      condition['name'] = new RegExp('^'+searchStr.trim()+'$', 'i')
    } else {
      condition['name'] = new RegExp(searchStr.trim(), 'i')
    }
  }

  

  BusinessCategoriesModel.aggregate([
    { $match: condition },
    { $project: { name: 1 } },
    {
      $project: {
        name: 1,
         
      },
    },
    { $sort: { name: 1 } }
  ]).exec(function (err, res) {
    if (err) {
      console.log('=======Search Category Error========', err, err.message)
    }
    next(err, res)
  })
}
function searchSubcategoriesReg(filters, next) {
  var { searchStr, stype } = filters

  var condition = { status: true  }
  if (searchStr) {
    if (stype && stype === 'global') {
      condition['name'] = new RegExp('^'+searchStr.trim()+'$', 'i')
    } else {
      condition['name'] = new RegExp( searchStr.trim(), 'i')
    }
  }

  

  BusinessSubCategoriesModel.aggregate([
    { $match: condition },
    { $project: { name: 1, category: 1  } },
    {
      $lookup: {
        from: 'businesscategories',
        localField: 'category',
        foreignField: '_id',
        as: 'category',
      },
    },
    { $unwind: '$category' },
     
    {
      $project: {
        name: 1,
        category: '$category.name',
        category_id: '$category._id',
       
      },
    },
    { $sort: { name: 1 } },
     
  ]).exec(function (err, res) {
    if (err) {
      console.log('=======Search Sub Category Error========', err, err.message)
    }
    next(err, res)
  })
}
function searchSubcategories(filters, next) {
  var { searchStr, page, limit } = filters

  var condition = { status: true,search_status:true }
  if (searchStr) {
    condition['name'] = new RegExp(searchStr.trim(), 'i')
  }

  page = (page && parseInt(page)) || 1
  limit = (limit && parseInt(limit)) || 10

  BusinessSubCategoriesModel.aggregate([
    { $match: condition },
    { $project: { name: 1, category: 1, industry: 1,description:1 } },
    {
      $lookup: {
        from: 'businesscategories',
        localField: 'category',
        foreignField: '_id',
        as: 'category',
      },
    },
    { $unwind: '$category' },
    {
      $lookup: {
        from: 'industries',
        localField: 'category.industry',
        foreignField: '_id',
        as: 'industry',
      },
    },
    { $unwind: '$industry' },
    {
      $project: {
        name: 1,
        description:1,
        category: '$category.name',
        category_id: '$category._id',
        industry: '$industry.name',
        industry_id: '$industry._id',
      },
    },
    { $sort: { name: 1 } },
    { $skip: (page - 1) * limit },
    { $limit: limit },
  ]).exec(function (err, res) {
    if (err) {
      console.log('=======Search Sub Category Error========', err, err.message)
    }
    next(err, res)
  })
}

var searchServices = function (filters, next) {
  var { searchStr, page, limit } = filters
  var condition = { status: true,search_status:true }
  if (searchStr) {
    condition['name'] = new RegExp(searchStr.trim(), 'i')
    // condition['name'] = new RegExp('^' + searchStr.trim(), 'i')
  }

  page = (page && parseInt(page)) || 1
  limit = (limit && parseInt(limit)) || 10

  BusinessServicesModel.aggregate([
    { $match: condition },
    { $project: { name: 1, industry: 1, category: 1, subcategory: 1 } },
    {
      $lookup: {
        from: 'businesssubcategories',
        localField: 'subcategory',
        foreignField: '_id',
        as: 'subcategory',
      },
    },
    {
      $unwind: {
        path: '$subcategory',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: 'businesscategories',
        localField: 'category',
        foreignField: '_id',
        as: 'category',
      },
    },
    { $unwind: '$category' },
    {
      $lookup: {
        from: 'industries',
        localField: 'category.industry',
        foreignField: '_id',
        as: 'industry',
      },
    },
    { $unwind: {
      'path': '$industry', 
      'preserveNullAndEmptyArrays': true
    } },
    {
      $project: {
        name: 1,
        subcategory: '$subcategory.name',
        subcategory_id: '$subcategory._id',
        category: '$category.name',
        category_id: '$category._id',
        industry: '$industry.name',
        industry_id: '$industry._id',
      },
    },
    { $sort: { name: 1 } },
    { $skip: (page - 1) * limit },
    { $limit: limit },
  ]).exec(next)
}

var searchConditionsTreated = function (filters, next) {
  var { searchStr, page, limit } = filters
  var condition = { status: true,search_status:true }
  if (searchStr) {
    //abid updated this for find services and conditions 
    condition['name'] = new RegExp(searchStr.trim(), 'i')
    // condition['name'] = new RegExp('^' + searchStr.trim(), 'i')
  }

  page = (page && parseInt(page)) || 1
  limit = (limit && parseInt(limit)) || 10

  BusinessConditionsTreatedModel.aggregate([
    { $match: condition },
    { $project: { name: 1, industry: 1, category: 1, subcategory: 1 } },
    {
      $lookup: {
        from: 'businesssubcategories',
        localField: 'subcategory',
        foreignField: '_id',
        as: 'subcategory',
      },
    },
    {
      $unwind: {
        path: '$subcategory',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: 'businesscategories',
        localField: 'category',
        foreignField: '_id',
        as: 'category',
      },
    },
    { $unwind: '$category' },
    {
      $lookup: {
        from: 'industries',
        localField: 'category.industry',
        foreignField: '_id',
        as: 'industry',
      },
    },
    { $unwind: {
      'path': '$industry', 
      'preserveNullAndEmptyArrays': true
    } },
    {
      $project: {
        name: 1,
        subcategory: '$subcategory.name',
        subcategory_id: '$subcategory._id',
        category: '$category.name',
        category_id: '$category._id',
        industry: '$industry.name',
        industry_id: '$industry._id',
      },
    },
    { $sort: { name: 1 } },
    { $skip: (page - 1) * limit },
    { $limit: limit },
  ]).exec(next)
}

var getLocationByRadius = function (zip, radius, next) {
  var condition = { status: true, zip: zip }
  async.waterfall(
    [
      function (cb) {
        Zips.findOne(condition, { zip: 1, location: 1 }, function (
          err,
          zipInfo,
        ) {
          if (err) {
            console.log('Error: Fetching locations', err)
            cb(err)
          }
          cb(null, zipInfo)
        })
      },
      function (zipInfo, cb) {
        if (zipInfo) {
          Zips.find(
            {
              location: {
                $near: {
                  $geometry: zipInfo.location,
                  $maxDistance: parseInt(radius) * 1609, //miles to meters
                },
              },
            },
            function (err, zipcodes) {
              if (err) {
                console.log('Error: finding nera by zipcodes', err)
                cb(err)
              } else {
                var zips = zipcodes.reduce((ac, e, i) => {
                  ac.push(e.zip)
                  return ac
                }, [])
                cb(null, zips)
              }
            },
          )
        } else {
          cb(null, [])
        }
      },
    ],
    next,
  )
}

var searchProviders = function (filters, next) {
  var { searchStr, zip, radius, page, limit } = filters
  var condition = { is_deleted: false, is_complete: true, is_published: true }

  if (searchStr) {
    searchStr = new RegExp(searchStr.trim(), 'i')
  }

  page = (page && parseInt(page)) || 1
  limit = (limit && parseInt(limit)) || 10
limit=100;
  async.waterfall(
    [
      function (cb) {
        if (radius && zip) {
          getLocationByRadius(zip, radius, cb)
        } else {
          cb(null, zip ? [zip] : [])
        }
      },
      function (zips, cb) {
        var locationMatch = { 'location.status': true }
        if (zips.length > 0) {
          locationMatch['location.zip'] = { $in: zips }
        }
        BusinessModel.aggregate([
          { $match: condition },
          { $project: { name: 1, user: 1, category: 1, locations: 1 } },
          {
            $lookup: {
              from: 'businessnames',
              localField: 'name',
              foreignField: '_id',
              as: 'name',
            },
          },
            { $unwind: "$name" },
            { $match: { "name.name": searchStr, "name.status": true } },
            {
              $lookup: {
                from: "users",
                localField: "user",
                foreignField: "_id",
                as: "user",
              },
            },
          { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
          {
            $lookup: {
              from: 'businesscategories',
              localField: 'category',
              foreignField: '_id',
              as: 'category',
            },
          },
          {
            $unwind: {
              path: '$category',
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $lookup: {
              from: 'businesslocations',
              localField: 'locations.location',
              foreignField: '_id',
              as: 'location',
            },
          },
            { $unwind: { path: "$location", preserveNullAndEmptyArrays: true}},
            { $match: locationMatch },
            {
              $project: {
                name: "$name.name",
                category: "$category.name",
                "location._id": "$location._id",
                "location.zip": "$location.zip",
                "user.first_name": "$user.first_name",
                "user.last_name": "$user.last_name",
                "user.username": "$user.username",
                "user.email": "$user.email"
              },
            },
            { "$sort": { "name": 1 } },
            { "$skip": (page-1)*limit },
            { "$limit": limit }
          ]
        )
        .exec(cb);
      }
    ],
    next,
  )
}

var universalSearch = function (req, res, next) {
  var { searchStr, zip, radius, page, limit } = req.body
  searchStr = searchStr.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') // Replace it to Regex safe string.
  async.parallel(
    {
      categories: async.reflect(function (cb) {
        searchCategories({ searchStr, limit, page }, cb)
      }),

      subcategories: async.reflect(function (cb) {
        searchSubcategories({ searchStr, limit, page }, cb)
      }),

      services: async.reflect(function (cb) {
        searchServices({ searchStr, limit, page }, cb)
      }),

      conditionsTreated: async.reflect(function (cb) {
        searchConditionsTreated({ searchStr, limit, page }, cb)
      }),

      providers: async.reflect(function (cb) {
        searchProviders({ searchStr, zip, radius, limit, page }, cb)
      }),

      images: async.reflect(function (cb) {
        ImageCtrl.searchXPs(searchStr, cb)
      }),

      conversation: async.reflect(function (cb) {
        var url = `${BB_API_URL}/search?term=${searchStr}&searchOnly=1&in=titles`
        request(url, { json: true }, function (err, httpResponse, body) {
          if (err) {
            cb(err)
          } else if (httpResponse.statusCode !== 200) {
            cb({
              statusCode: httpResponse.statusCode,
              message: 'Server error',
            })
          } else {
            cb(null, body)
          }
        })
      }),

      magazine: async.reflect(function (cb) {
        var url = `${WP_API_URL}wp-apis.php?type=search&keywordsearch=${searchStr}`
        request(url, { json: true }, function (err, httpResponse, body) {
          if (err) {
            cb(err)
          } else if (httpResponse.statusCode !== 200) {
            cb({
              statusCode: httpResponse.statusCode,
              message: 'Server error',
            })
          } else {
            cb(null, body)
          }
        })
      }),

      help: async.reflect(function (cb) {
        var url = `${WP_API_URL}wp-apis.php?type=help&keywordsearch=${searchStr}`
        request(url, { json: true }, function (err, httpResponse, body) {
          if (err) {
            cb(err)
          } else if (httpResponse.statusCode !== 200) {
            cb({
              statusCode: httpResponse.statusCode,
              message: 'Server error',
            })
          } else {
            cb(null, body)
          }
        })
      }),
    },
    function (err, results) {
      if (err) {
        console.log('Error: Unable to fetch Pros: ' + err)
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          status: 'error',
          message: 'Error: Could not proceed universal search',
        })
      }
      let proCount = 0;
      let contentCount = 0;
      const { images, magazine, conversation, help, providers, categories, subcategories, services, conditionsTreated } = results;
      contentCount += (images?.value?.photos?.length || 0);
      contentCount += (magazine?.value?.search_result?.length || 0);
      contentCount += (conversation?.value?.posts?.length || 0);
      contentCount += (help?.value?.search_result?.length || 0);
      proCount += (providers?.value?.length || 0);
      proCount += (categories?.value?.length || 0);
      proCount += (subcategories?.value?.length || 0);
      proCount += (services?.value?.length || 0);
      proCount += (conditionsTreated?.value?.length || 0);

      res.json({
        status: 'success',
        results: {
          images: results.images.value || { error: results.images.error },
          providers: results.providers.value || {
            error: results.providers.error,
          },
          categories: results.categories.value || {
            error: results.categories.error,
          },
          subcategories: results.subcategories.value || {
            error: results.subcategories.error,
          },
          services: results.services.value || { error: results.services.error },
          conditionsTreated: results.conditionsTreated.value || {
            error: results.conditionsTreated.error,
          },
          conversation: results.conversation.value || {
            error: results.conversation.error,
          },
          magazine: results.magazine.value || { error: results.magazine.error },
          help: results.help.value || { error: results.help.error },
          contentCount,
          proCount
        },
      })
    },
  )
}



var updateadsdata = async function (req, res, next) {
  try {
    var {  imageID,proID,userID,story } = req.body;
    var condition={};
    condition['pros']=proID;
    condition['user']=userID;
    condition['image']=imageID;
    condition['story']=story;


      AddimgeModel.findOneAndUpdate(
        condition,
        {
          $inc: {clicks: 1}
        },
        { new: true },
        function (err, business) {
         
          return res.json({ status: "success", data: business });
        }
      )

	 
  } catch (error) { 
    console.log('error :>> ', error);
    return res.status(500).json({error:"Something went wrong"})
  }

    
   
};

var updatestoryadsdata = async function (req, res, next) {
  try {
    var {  imageID,userID,story,story_title,user_name,zip,api_type } = req.body;
    var condition={};
   
    


      //condition['pros']=adsData.user._id;
      condition['user']=userID;
      condition['image']=imageID;
      condition['story']=story;
      condition['ads_type']='story_inline';
       var views=0;
       var clicks=0;
    if(api_type=='views'){
      views=1;
      var update={views: 1};
    }
    else
    {
      clicks=1;
      var update={clicks: 1};
    }

      AddimgeModel.findOneAndUpdate(
        condition,
        {
          $inc: update,
          $setOnInsert: {
            user:userID,
           // pros:adsData.user._id,
            image:imageID,
            story:story,
            story_title:story_title,
            user_name:user_name,
            zip_code:zip,
          ////  clicks:clicks,
          //  views:views
            
          }
        },
        { upsert: true },
        function (err, business) {
          if(err)
          {
             return res.json({ status: "error", data: err });
          }
          return res.json({ status: "success", data: "updated success fully" });
        }
      )

	 
  } catch (error) { 
    console.log('error :>> ', error);
    return res.status(500).json({error:"Something went wrong"})
  }

    
   
};
var proadsSearch = async function (req, res, next) {
  try {
    var { searchStr, zip, user_name,radius, page, limit,story,story_title,userID } = req.body;
    searchStr = searchStr.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"); // Replace it to Regex safe string.
    var matchCond ;
    var matchInd;

    var sortOrder = 1;
 
    if(searchStr=='Beauty & Antiaging' || searchStr=='Beauty &amp; Antiaging' || searchStr=='Beauty & Appearance' || searchStr=='Beauty &amp; Appearance' || searchStr.indexOf("Antiaging") !== -1){
     matchCond={$match:{}}
      searchStr="Beauty & Antiaging";
     matchInd = {
      $match: { "industry.name": new RegExp(searchStr.trim(), "i") },
    };


    }
    else if(searchStr=='Mental Wellness'){
        matchCond={$match:{}}
         matchInd = {
         $match: { "industry.name": new RegExp(searchStr.trim(), "i") },
       };
   
   
        
    }
    else
    {  
      const categoriesIds=searchStr.split("#").map((c)=>{
        return { "category._id":ObjectId(c.trim()) }
      })
      //  matchCond = {
      //   $match: { "category.name": new RegExp(searchStr.trim(), "i") },
      // };
      matchCond = {
          $match: {
            $or:categoriesIds
          }
        };
      matchInd={$match:{}};


    }
    console.log(matchInd)
    console.log(matchCond)
    var sortCond = { $sort: { "name.name": sortOrder } }; //business name
    var condition = { is_deleted: false };
    const result = await BusinessModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "businessnames",
          localField: "name",
          foreignField: "_id",
          as: "name",
        },
      },
      { $unwind: "$name" },
      { $match: { "name.status": true } },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
     // { $match: { "user.email": { $in: ['pro-533@yopmail.com', 'pro-534@yopmail.com', 'pro-535@yopmail.com', 'pro-536@yopmail.com', 'pro-537@yopmail.com', 'pro-538@yopmail.com', 'pro-539@yopmail.com', 'pro-540@yopmail.com', 'pro-541@yopmail.com', 'pro-542@yopmail.com', 'pro-543@yopmail.com', 'pro-544@yopmail.com'] } } },
      {
        $lookup: {
          from: "businesscategories",
          localField: "category",
          foreignField: "_id",
          as: "category",
        },
      },
      {
        $unwind: {
          path: "$category",
          preserveNullAndEmptyArrays: true,                                                            
        },
      },
      matchCond,
      {
        $lookup: {
          from: 'industries',
          localField: 'industry',
          foreignField: '_id',
          as: 'industry',
        },
      },
      { $unwind: '$industry' },
      matchInd,
     // { $match: { "category.name": searchStr } },
      /* {
       $lookup: {
         from: "images",
         localField: "user._id",
         foreignField: "author_id",
         as: "images",
       },
     },
     { $unwind: '$images' },*/
      // { $sample: { size: 6 } },
      // { $skip: 0 },
     
      /* {
    /* {
     //  lookup: {
     //    from: "businesssubcategories",
     //    localField: "subcategory",
     //    foreignField: "_id",
     //    as: "subcategory",
       },
     },
     {
       $unwind:
         {
          // path: "$subcategory",
          // preserveNullAndEmptyArrays: true
         }
     } */
      {
        $lookup: {
          from: MediabookModel.collection.name,
          let: { userId: "$user._id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$created_by", "$$userId"] },
                    { $eq: ["$name", "Ad Images Manager"] },
                  ],
                },
              },
            },
            {
              $lookup: {
                from: MediabookItemModel.collection.name,
                let: { mediabook: "$_id" },
                pipeline: [
                  {
                    $match: {
                      $expr: {
                        $eq: ["$mediabook", "$$mediabook"],
                      },
                    },
                  },
                ],
                as: "mediabookItem",
              },
            },
          ],
          as: "mediabook",
        },
      },
      {
        $match: {
          "mediabook.mediabookItem": { $ne: [] },
          "mediabook": { $ne: [] } // Exclude parent records with no matching data
        }
      },
      {
        $unwind: {
          path: "$mediabook",
          preserveNullAndEmptyArrays: true,
        },
      },
      { $sort: { ads_seq: 1 } },
      { $limit: 6 },
    ]);

    console.log(result)
    if(result.length>0){
    await Promise.all(
      result?.map(async (data) => {
        return (async()=>{
        const ids = data?.mediabook?.mediabookItem?.map((item) => item.ref_id)||[];
        const imageDetail = await Image.findOneAndUpdate(
          { _id: ids,is_deleted : false },//,image_status : "Published"
          {
            $inc: {
              ads_seq: 1,
            },
          },
          {
            sort: { ads_seq: 1 },
          }
        );
        delete data.mediabook;
        data.image = imageDetail;
        return { ...data, image: imageDetail };
        })()
      })
    );


    const edit_ids = result.map((e) => e._id);
    await BusinessModel.updateMany(
      {
        _id: {
          $in: edit_ids,
        },
      },
      {
        $inc: {
          ads_seq: 1,
        },
      }
    );

    //abid
    //todo create a function to enter value in csv table.
    //use that function on click of sttories.
    //done function to update pro sorting for round robin.
    //dispaly admin data
     
    if(result.length>0){
      var condition= {};
      var updateData= {};
      
    async.eachOfSeries(result, function (adsData, key, nextData) {
      console.log(adsData)
      condition['pros']=adsData.user._id;
      condition['user']=userID;
      condition['image']=adsData.image._id;
      condition['story']=story;
      

      updateData['user']=userID;
      updateData['pros']=adsData.user._id;
      updateData['image']=adsData.image._id;
      updateData['story']=story;
      updateData['story_title']=story_title;
      updateData['slot']=key+1;
      updateData['user_name']=user_name;
      updateData['pros_name']=adsData.user.business_name;
      updateData['zip_code']=zip;
      updateData['views'] = {$inc: {views:1}}; 


      AddimgeModel.findOneAndUpdate(
        condition,
        {
          $inc: {views: 1},
          $setOnInsert: {
            user:userID,
            pros:adsData.user._id,
            image:adsData.image._id,
            story:story,
            story_title:story_title,
            slot:key+1,
            user_name:user_name,
            pros_name:adsData.user.business_name,
            zip_code:zip,
            clicks:0
            
          }
        },
        { upsert: true },
        function (err, business) {
           nextData(err);
        }
      )

		}, function (err) {
		  return res.json({ status: "success", data: result });
		})
  }

  }else{
    matchCond = {
      $match: {}
    };
    searchStr="Beauty & Antiaging";
    matchInd = {$match: { "industry.name": new RegExp(searchStr.trim(), "i") }}
    const result = await BusinessModel.aggregate([
      { $match: condition },
      {
        $lookup: {
          from: "businessnames",
          localField: "name",
          foreignField: "_id",
          as: "name",
        },
      },
      { $unwind: "$name" },
      { $match: { "name.status": true } },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
     // { $match: { "user.email": { $in: ['pro-533@yopmail.com', 'pro-534@yopmail.com', 'pro-535@yopmail.com', 'pro-536@yopmail.com', 'pro-537@yopmail.com', 'pro-538@yopmail.com', 'pro-539@yopmail.com', 'pro-540@yopmail.com', 'pro-541@yopmail.com', 'pro-542@yopmail.com', 'pro-543@yopmail.com', 'pro-544@yopmail.com'] } } },
      {
        $lookup: {
          from: "businesscategories",
          localField: "category",
          foreignField: "_id",
          as: "category",
        },
      },
      {
        $unwind: {
          path: "$category",
          preserveNullAndEmptyArrays: true,                                                            
        },
      },
      matchCond,
      {
        $lookup: {
          from: 'industries',
          localField: 'industry',
          foreignField: '_id',
          as: 'industry',
        },
      },
      { $unwind: '$industry' },
      matchInd,
      {
        $lookup: {
          from: MediabookModel.collection.name,
          let: { userId: "$user._id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$created_by", "$$userId"] },
                    { $eq: ["$name", "Ad Images Manager"] },
                  ],
                },
              },
            },
            {
              $lookup: {
                from: MediabookItemModel.collection.name,
                let: { mediabook: "$_id" },
                pipeline: [
                  {
                    $match: {
                      $expr: {
                        $eq: ["$mediabook", "$$mediabook"],
                      },
                    },
                  },
                ],
                as: "mediabookItem",
              },
            },
          ],
          as: "mediabook",
        },
      },
      {
        $match: {
          "mediabook.mediabookItem": { $ne: [] },
          "mediabook": { $ne: [] } // Exclude parent records with no matching data
        }
      },
      {
        $unwind: {
          path: "$mediabook",
          preserveNullAndEmptyArrays: true,
        },
      },
      { $sort: { ads_seq: 1 } },
      { $limit: 6 },
    ]);
    await Promise.all(
      result?.map(async (data) => {
        return (async()=>{
        const ids = data?.mediabook?.mediabookItem?.map((item) => item.ref_id)||[];
        const imageDetail = await Image.findOneAndUpdate(
          { _id: ids,is_deleted : false },//,image_status : "Published"
          {
            $inc: {
              ads_seq: 1,
            },
          },
          {
            sort: { ads_seq: 1 },
          }
        );
        delete data.mediabook;
        data.image = imageDetail;
        return { ...data, image: imageDetail };
        })()
      })
    );


    const edit_ids = result.map((e) => e._id);
    await BusinessModel.updateMany(
      {
        _id: {
          $in: edit_ids,
        },
      },
      {
        $inc: {
          ads_seq: 1,
        },
      }
    );

    //abid
    //todo create a function to enter value in csv table.
    //use that function on click of sttories.
    //done function to update pro sorting for round robin.
    //dispaly admin data
     
    if(result.length>0){
      var condition= {};
      var updateData= {};
      
    async.eachOfSeries(result, function (adsData, key, nextData) {
      console.log(adsData)
      condition['pros']=adsData.user._id;
      condition['user']=userID;
      condition['image']=adsData.image._id;
      condition['story']=story;
      

      updateData['user']=userID;
      updateData['pros']=adsData.user._id;
      updateData['image']=adsData.image._id;
      updateData['story']=story;
      updateData['story_title']=story_title;
      updateData['slot']=key+1;
      updateData['user_name']=user_name;
      updateData['pros_name']=adsData.user.business_name;
      updateData['zip_code']=zip;
      updateData['views'] = {$inc: {views:1}}; 


      AddimgeModel.findOneAndUpdate(
        condition,
        {
          $inc: {views: 1},
          $setOnInsert: {
            user:userID,
            pros:adsData.user._id,
            image:adsData.image._id,
            story:story,
            story_title:story_title,
            slot:key+1,
            user_name:user_name,
            pros_name:adsData.user.business_name,
            zip_code:zip,
            clicks:0
            
          }
        },
        { upsert: true },
        function (err, business) {
           nextData(err);
        }
      )

		}, function (err) {
		  return res.json({ status: "success", data: result });
		})
  }

    // return res.json({ status: "success", data: result });
  }

   // await AddimgeModel.create(result);

    //return res.json({ status: "success", data: result });
  } catch (error) {
    console.log('error :>> ', error);
    return res.status(500).json({error:"Something went wrong"})
  }
};
// function _showAssociativePros(prolist, filter, cb){
//   if(filter.subcategory){
//     var assoicativePros = _.remove(prolist, function(pro){
//       return pro.subcategory != filter.subcategory;
//     });
//     prolist = _.concat(prolist, assoicativePros);
//     _.each(prolist, function(o){console.log(o.name.name)});
//     return cb(null, prolist);
//   }
//   if(filter.service){
//     var matchingPros = _.remove(prolist, function(pro){
//       return _.some(pro.location.services, function(o){ return o.service == filter.service; });
//     });
//     prolist = _.concat(matchingPros, prolist);
//     _.each(prolist, function(o){console.log(o.name.name)});
//     return cb(null, prolist);
//   }
//   if(filter.conditions_treated){
//     var matchingPros = _.remove(prolist, function(pro){
//       return _.some(pro.location.conditions_treated, function(o){ return o.solution == filter.conditions_treated; });
//     });
//     prolist = _.concat(matchingPros, prolist);
//     _.each(prolist, function(o){console.log(o.name.name)});
//     return cb(null, prolist);
//   }
// }

var findPros = function (req, res, next) {
  getPros(req, res, function (err, pros) {
    if (err) {
      console.log('Error: Unable to fetch Pros: ' + err)
      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json({ status: 'error', message: 'Error: Could not find Providers' })
    }
    res.json({ status: 'success', data: pros })
  })
}

function getPros(req, res, next) {
  /* ---------------------------- Search filters from request body -------------------------------------
  searchString        - <String>
  city                - <String>
  state               - <String>
  zip                 - <String>
  radius              - <Number>
  servicecondition
  category            - <String> - The primary key of category id
  subcategory         - <String> - The primary key of subcategory id
  service             - <String> - The primary key of service id
  conditions_treated  - <String> - The primary key of conditions_treated id
  service_group       - <String> - The primary key of service group id
  office_type
  ratings
  price_category    - <String> - Possible values are "$", "$$", "$$$" or "$$$$"
  customer_gender   - <Array> - Allowed values are "Male", "Female", "Other"
  provider_gender   - <Array> - Allowed values are "Male", "Female", "Other"
  age_groups        - <Array> - Allowed values are "CHILDREN", "TEENS", "YOUNG_ADULTS", 
                                "ADULTS", "MIDDLE_AGE", "EARLY_ELDER", "LATE_ELDER"
  languages         - <Array> - Array of strings containig capitalised language names. 
                                Eg. "English", "French", "Spanish", "German",  "Italian", "Polish", etc.
  show_only_matching_pros - <Boolen> -  true or false
  ----------------------------------------------------------------------------------------------------- */

  var {
      searchString,
      city,
      state,
      zipcode,
      radius,
      servicecondition,
      category,
      subcategory,
      service,
      conditions_treated,
      service_group,
      office_type,
      rating,
      price_category,
      page,
      page_limit,
      customer_gender,
      provider_gender,
      age_groups,
      languages,
      show_only_matching_pros,
    } = req.body,
    condition = { is_deleted: false, is_complete: true },
    matchfilter = {}

  var limit = page_limit || 10

  var servicesFilteredFromServiceGroup = []
  var matchingProsCondition = {}

  if (office_type) {
    office_type = office_type.toLowerCase()
    if (office_type == 'virtual') {
      condition['office_type'] = { $in: ['virtual', 'all'] }
    } else if (office_type == 'all') {
      condition['office_type'] = { $in: ['physical', 'virtual', 'all'] }
    } else {
      condition['office_type'] = office_type
    }
  }

  if (searchString) {
    matchfilter['$or'] = [
      {
        'name.name': { $regex: searchString, $options: 'i' },
      },
      // {
      //   'services.name': { $regex: searchString, $options: 'i' },
      // },
      // {
      //   'location.diff_services': { $regex: searchString, $options: 'i' },
      // },
      // {
      //   'conditions_treated.name': { $regex: searchString, $options: 'i' },
      // },
    ]
  }
  if (!page) {
    page = 1
  }
  // if (!radius) {
  //   radius = 50; // default search radius (50 miles)
  // }
  if (servicecondition) {
    matchfilter['$or'] = [
      {
        'services.name': { $regex: servicecondition, $options: 'i' },
      },
      {
        'location.diff_services': { $regex: servicecondition, $options: 'i' },
      },
      {
        'conditions_treated.name': { $regex: servicecondition, $options: 'i' },
      },
    ]
  }
  if (city) {
    matchfilter['location.city'] = city
  }
  if (state) {
    matchfilter['location.state'] = state
  }
  if (zipcode) {
    //matchfilter['location.zip'] = zipcode
  }
  if (rating) {
    matchfilter['location.ratings'] = { $gte: rating.value }
  }
  if (price_category) {
    matchfilter['location.price_category'] = price_category
  }
  if (customer_gender) {
    matchfilter['location.cust_gender'] = { $in: customer_gender }
  }
  if (provider_gender) {
    matchfilter['location.provider_gender'] = { $in: provider_gender }
  }
  if (age_groups) {
    matchfilter['location.age_groups'] = { $in: age_groups }
  }
  if (languages) {
    matchfilter['location.languages'] = { $in: languages }
  }
  if (service) {
    // filter by service
    matchfilter['location.services.service'] = mongoose.Types.ObjectId(service)
  }
  if (conditions_treated) {
    // filter by conditions treated
    matchfilter[
      'location.conditions_treated.solution'
    ] = mongoose.Types.ObjectId(conditions_treated)
  }
  if (category) {
    // filter by category
    condition['category'] = mongoose.Types.ObjectId(category)
  }
  if (subcategory) {
    // filter by subcategory
    condition['subcategory'] = mongoose.Types.ObjectId(subcategory)
  }

  async.waterfall(
    [
      function (cb) {
        // For
        if (show_only_matching_pros || category) {
          return cb()
        } else {
          if (subcategory) {
            BusinessSubCategoriesModel.findOne(
              { _id: mongoose.Types.ObjectId(subcategory) },
              function (err, result) {
                if (result) {
                  condition['category'] = mongoose.Types.ObjectId(
                    result.category,
                  )
                  condition = _.omit(condition, ['subcategory'])
                }
                return cb()
              },
            )
          } else if (service) {
            BusinessServicesModel.findOne(
              { _id: mongoose.Types.ObjectId(service) },
              function (err, result) {
                if (result) {
                  condition['category'] = mongoose.Types.ObjectId(
                    result.category,
                  )
                  matchfilter = _.omit(matchfilter, [
                    'location.services.service',
                  ])
                }
                return cb()
              },
            )
          } else if (conditions_treated) {
            BusinessConditionsTreatedModel.findOne(
              { _id: mongoose.Types.ObjectId(conditions_treated) },
              function (err, result) {
                if (result) {
                  condition['category'] = mongoose.Types.ObjectId(
                    result.category,
                  )
                  matchfilter = _.omit(matchfilter, [
                    'location.conditions_treated.solution',
                  ])
                }
                return cb()
              },
            )
          } else {
            return cb()
          }
        }
      },
      function (cb) {
        if (service_group && category) {
          BusinessServiceGroupsModel.findOne(
            { _id: mongoose.Types.ObjectId(service_group) },
            function (err, result) {
              if (result) {
                var servicelist = _.map(result.services, (service) =>
                  mongoose.Types.ObjectId(service),
                )
                BusinessServicesModel.find(
                  {
                    _id: { $in: servicelist },
                    category: mongoose.Types.ObjectId(category),
                  },
                  function (err, results) {
                    if (results) {
                      servicesFilteredFromServiceGroup = _.map(
                        results,
                        (service) => mongoose.Types.ObjectId(service._id),
                      )
                    }
                    return cb()
                  },
                )
              }
            },
          )
        } else if (service_group && subcategory) {
          BusinessServiceGroupsModel.findOne(
            { _id: mongoose.Types.ObjectId(service_group) },
            function (err, result) {
              if (result) {
                var servicelist = _.map(result.services, (service) =>
                  mongoose.Types.ObjectId(service),
                )
                BusinessServicesModel.find(
                  {
                    _id: { $in: servicelist },
                    subcategory: mongoose.Types.ObjectId(subcategory),
                  },
                  function (err, results) {
                    if (results) {
                      servicesFilteredFromServiceGroup = _.map(
                        results,
                        (service) => mongoose.Types.ObjectId(service._id),
                      )
                    }
                    return cb()
                  },
                )
              }
            },
          )
        } else {
          return cb()
        }
      },
      function (cb) {
        matchingProsCondition = { $or: [] }
        if (service_group) {
          _.each(servicesFilteredFromServiceGroup, (service) => {
            matchingProsCondition['$or'].push({
              $in: [
                mongoose.Types.ObjectId(service),
                {
                  $map: {
                    input: '$location.services',
                    as: 'obj',
                    in: '$$obj.service',
                  },
                },
              ],
            })
          })
        } else if (subcategory) {
          matchingProsCondition['$or'].push({
            $eq: [mongoose.Types.ObjectId(subcategory), '$subcategory'],
          })
        } else if (service) {
          matchingProsCondition['$or'].push({
            $in: [
              mongoose.Types.ObjectId(service),
              {
                $map: {
                  input: '$location.services',
                  as: 'obj',
                  in: '$$obj.service',
                },
              },
            ],
          })
        } else if (conditions_treated) {
          matchingProsCondition['$or'].push({
            $in: [
              mongoose.Types.ObjectId(conditions_treated),
              {
                $map: {
                  input: '$location.conditions_treated',
                  as: 'obj',
                  in: '$$obj.solution',
                },
              },
            ],
          })
        }
        return cb()
      },
      function (cb) {
        if (zipcode) {
          Zips.findOne({ zip: zipcode }, function (err, zipdetails) {
            if (err) {
              console.log('Error: While finding zip code details', err)
              cb(err)
            } else {
              const names = ['Lakeland North','Auburn','Federal Way','Bellevue','Black Diamond','Bothell','Mill Creek','Carnation','Duvall','Edmonds','Enumclaw','Fall City','Issaquah','Kenmore','Kent','East Hill-Meridian','Kirkland','Lynnwood','Maple Valley','Medina','Mercer Island','Covington','Mountlake Terrace','North Bend','Pacific','Preston','Ravensdale','Redmond','Union Hill-Novelty Hill','Renton','Fairwood','Snoqualmie','Vashon','Woodinville','Sammamish','Cottage Lake','North Lynnwood','Seattle','White Center','Burien','Shoreline','Tukwila','Bryn Mawr-Skyway','SeaTac','Univ Of Washington','Des Moines','Everett','Lake Stevens','Arlington','Baring','Darrington','Gold Bar','Granite Falls','Index','Marysville','Monroe','Mukilteo','Skykomish','Stanwood','Sultan','Silver Firs','Anderson Island','Ashford','Buckley','Carbonado','DuPont','Eatonville','Wauna','Elbe','Maplewood','Fox Island','Artondale','Graham','Longbranch','Milton','Orting','Puyallup','South Hill','South Prairie','Spanaway','Steilacoom','Sumner','Bonney Lake','Key Center','Wilkeson','Tacoma','Fife','Fort Lewis','McChord AFB','Waller','Parkland','Frederickson','Parkland','University Place','Lakewood','McKenna','Roy'];

              const containsCity = names.includes(zipdetails?.city || "");

              if(!containsCity){
                //result=[];
                // zip_status="outside";
               // cb(null, zipdetails)
                cb(null,null)
              } else{
                cb(null, zipdetails)
              }
            }
          })
        } else cb(null, null)
      },
      function (zipdetails, cb) {
        if (zipdetails && radius) {
          Zips.find(
            {
              location: {
                $near: {
                  $geometry: zipdetails.location,
                  $maxDistance: radius * 1609, //miles to meters
                },
              },
            },
            function (err, zipcodes) {
              if (err) {
                console.log('Error: finding nera by zipcodes', err)
                cb(err)
              } else {
                var zips = zipcodes.reduce((ac, e, i) => {
                  ac.push(e.zip)
                  return ac
                }, [])
                if (zips.length > 1) {


                  if(office_type!='physical'){
                    if(office_type=='all'){
                      matchfilter['$or'] = [
                        {
                            $and: [
                                { office_type:"physical" },
                                {'location.zip' : { $in: zips }}
                            ]
                        },
                        { office_type:"virtual" },
                        { office_type:"all" }
                    ];
            
                    }
          
                  }
                  else{
                    matchfilter['location.zip'] = { $in: zips }
                  }


                  
                }
                cb(null,"inside")//cb()
              }
            },
          )
        } else cb(null,"outside")
      },
      function (zip_status,cb) {
      
       
        if(zip_status!="outside" ){ // req.body.zip_code
      
        BusinessModel.aggregate([
          { $match: condition },
          {
            $lookup: {
              from: 'industries',
              localField: 'industry',
              foreignField: '_id',
              as: 'industry',
            },
          },
          { $unwind: '$industry' },
          {
            $lookup: {
              from: 'businessnames',
              localField: 'name',
              foreignField: '_id',
              as: 'name',
            },
          },
          { $unwind: '$name' },
          { $match: { 'name.name': { $ne: '' } } },
          {
            $lookup: {
              from: 'businesscategories',
              localField: 'category',
              foreignField: '_id',
              as: 'category',
            },
          },
          { $unwind: '$category' },
          { $unwind: '$locations' },
          {
            $lookup: {
              from: 'businesslocations',
              localField: 'locations.location',
              foreignField: '_id',
              as: 'location',
            },
          },
          { $unwind: '$location' },
          {
            $lookup: {
              from: 'businessservices',
              localField: 'location.services',
              foreignField: '_id',
              as: 'services',
            },
          },
          {
            $lookup: {
              from: 'businessconditionstreated',
              localField: 'location.conditions_treated',
              foreignField: '_id',
              as: 'conditions_treated',
            },
          },
          {
            $lookup: {
              from: 'users',
              localField: 'user',
              foreignField: '_id',
              as: 'user',
            },
          },
          { $unwind: '$user' },
          { $match: matchfilter },
          {
            $lookup: {
              from: 'mediabooks',
              let: { user: '$user._id' },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ['$created_by', '$$user'] },
                        { $eq: ['$default', true] },
                        { $eq: ['$seq', 2] },
                      ],
                    },
                  },
                },
                {
                  $lookup: {
                    from: 'mediabookitems',
                    let: { mediabookId: '$_id' },
                    pipeline: [
                      {
                        $match: {
                          $expr: { $eq: ['$mediabook', '$$mediabookId'] },
                        },
                      },
                    ],
                    as: 'mediabook_items',
                  },
                },
              ],
              as: 'mediabooks',
            },
          },
          { $unwind: '$mediabooks' },

          {
            $project: {
              name: 1,
              industry: 1,
              category: 1,
              subcategory: 1,
              type: 1,
              location: 1,
              user: 1,
              tagline: 1,
              office_type: 1,
              mediabooks: 1,
              testimonials: 1,
              is_matching_pro: matchingProsCondition,
            },
          },
          {
            $facet: {
              metadata: [{ $count: 'total' }, { $addFields: { page: page } }],
              data: [
                {
                  $sort: {
                    is_matching_pro: -1,
                    'location.ratings': -1,
                    'name.name': 1,
                  },
                },
                { $skip: (page - 1) * limit },
                { $limit: limit },
              ],
            },
          },
        ]).exec(function (err, pros) {
          if (err) {
            console.log('Error: Unable to fetch Pros: ' + err)
          }
          cb(err, pros)
        })
      }else {
        cb(null,[{metadata:[],data:[]}])
      }
      
      },
      // function(pros, cb){
      //   if(show_only_matching_pros || category){
      //     return cb(null, pros);
      //   }
      //   else {
      //     var filter = {
      //       subcategory: subcategory,
      //       service: service,
      //       conditions_treated

      //     };
      //     _showAssociativePros(pros[0].data, filter, function(err, result){
      //       pros[0].data = result;
      //       cb(err, pros);
      //     });
      //   }
      // }
    ],
    next,
  )
}

function prosCategorizedSearch(req, res, next) {
  // searchStr
  var { searchString } = req.params,
    condition = { is_deleted: false, is_complete: true },
    resultsData = []
  searchString = searchString.trim()
  var limit = 4

  async.parallel(
    [
      function (cb) {
        // find Pros
        BusinessModel.aggregate([
          { $match: condition },
          {
            $project: {
              name: 1,
              category: 1,
              type: 1,
              locations: 1,
              user: 1,
            },
          },
          {
            $lookup: {
              from: 'businessnames',
              localField: 'name',
              foreignField: '_id',
              as: 'name',
            },
          },
          { $unwind: '$name' },
          { $match: { 'name.name': { $regex: searchString, $options: 'i' } } },
          {
            $lookup: {
              from: 'users',
              localField: 'user',
              foreignField: '_id',
              as: 'user',
            },
          },
          { $unwind: '$user' },
          { $unwind: '$locations' },
          { $match: { 'locations.is_default': true } },
          {
            $project: {
              name: '$name.name',
              slug: '$user.username',
              param: '$locations.location',
            },
          },
          {
            $group: {
              _id: { name: '$name' },
              slug: { $first: '$slug' },
              param: { $first: '$param' },
            },
          },
          { $project: { _id: 0, name: '$_id.name', slug: 1, param: 1 } },
          { $limit: limit },
        ]).exec(function (err, businessNames) {
          if (err) {
            console.log('Error: Unable to fetch business names: ' + err)
            return cb(err, 'Unable to fetch business names')
          }
          resultsData.push({
            seq: 1,
            category: 'business',
            results: businessNames,
          })
          cb()
        })
      },
      function (cb) {
        // Categories
        BusinessModel.aggregate([
          { $match: condition },
          {
            $project: {
              name: 1,
              category: 1,
              type: 1,
              locations: 1,
              user: 1,
            },
          },
          {
            $lookup: {
              from: 'businesscategories',
              localField: 'category',
              foreignField: '_id',
              as: 'category',
            },
          },
          { $unwind: '$category' },
          {
            $match: {
              'category.name': { $regex: searchString, $options: 'i' },
            },
          },
          {
            $lookup: {
              from: 'users',
              localField: 'user',
              foreignField: '_id',
              as: 'user',
            },
          },
          { $unwind: '$user' },
          { $unwind: '$locations' },
          { $match: { 'locations.is_default': true } },
          {
            $project: {
              name: '$category.name',
              slug: '$category._id',
              param: '$category._id',
            },
          },
          {
            $group: {
              _id: { name: '$name' },
              slug: { $first: '$slug' },
              param: { $first: '$param' },
            },
          },
          { $project: { _id: 0, name: '$_id.name', slug: 1, param: 1 } },
          { $limit: limit },
        ]).exec(function (err, businessCategories) {
          if (err) {
            console.log('Error: Unable to fetch business categories: ' + err)
            return cb(err, 'Unable to fetch business categories')
          }
          resultsData.push({
            seq: 2,
            category: 'category',
            results: businessCategories,
          })
          cb()
        })

        // }, function (cb) {
        // 	// Images
        // 	Image.aggregate([
        // 		{ $match: {
        // 			$or: [
        // 				{ title: { $regex: searchString, $options: 'i' }},
        // 				{ subject: { $regex: searchString, $options: 'i' }},
        // 				{ promotion_title: { $regex: searchString, $options: 'i' }},
        // 				{ description: { $regex: searchString, $options: 'i' }},
        // 				{ tags: { $regex: searchString, $options: 'i' }},
        // 				{ tags_external: { $regex: searchString, $options: 'i' }},
        // 			],
        // 			is_deleted : false,
        // 			image_status : "Published" }
        // 		},
        // 		{$lookup: {
        // 			from: "users",
        // 			localField: "author_id",
        // 			foreignField: "_id",
        // 			as: "author"
        // 		}},
        // 		{$unwind: "$author"},
        // 		{$match: {$or:[{"author.role": 'pro-basic'}, {"author.role": 'pro-premium'}]}},
        // 		{$project: { subject: 1 }},
        // 		{$group: { _id: { subject : "$subject" }, slug: {$first: "$_id"} } },
        // 		{$project: {_id: 0, name: "$_id.subject", slug: 1}},
        // 		{ $limit: limit }
        // 	]).exec(function (err, images) {
        // 		if (err) {
        // 			console.log("Error: Unable to fetch business images: "+ err);
        // 			return cb(err, 'Unable to fetch business images');
        // 		}
        // 		resultsData.push({seq: 3, category: "image", results: images});
        // 		cb();
        // 	});
      },
      function (cb) {
        // Services
        BusinessModel.aggregate([
          { $match: condition },
          {
            $project: {
              name: 1,
              category: 1,
              type: 1,
              locations: 1,
              user: 1,
            },
          },
          { $unwind: '$locations' },
          {
            $lookup: {
              from: 'businesslocations',
              localField: 'locations.location',
              foreignField: '_id',
              as: 'location',
            },
          },
          { $unwind: '$location' },
          {
            $lookup: {
              from: 'businessservices',
              localField: 'location.services',
              foreignField: '_id',
              as: 'services',
            },
          },
          {
            $match: {
              $or: [
                {
                  'services.name': { $regex: searchString, $options: 'i' },
                },
                {
                  'location.diff_services': {
                    $regex: searchString,
                    $options: 'i',
                  },
                },
              ],
            },
          },
          {
            $lookup: {
              from: 'users',
              localField: 'user',
              foreignField: '_id',
              as: 'user',
            },
          },
          { $unwind: '$user' },
          {
            $project: {
              name: '$services.name',
              slug: '$user.username',
              param: '$location._id',
            },
          },
          {
            $group: {
              _id: { name: '$name' },
              slug: { $first: '$slug' },
              param: { $first: '$param' },
            },
          },
          { $project: { _id: 0, name: '$_id.name', slug: 1, param: 1 } },
          { $limit: limit },
        ]).exec(function (err, services) {
          if (err) {
            console.log('Error: Unable to fetch business services: ' + err)
            return cb(err, 'Unable to fetch business services')
          }
          resultsData.push({ seq: 4, category: 'service', results: services })
          cb()
        })
      },
      function (cb) {
        // condition treated
        BusinessModel.aggregate([
          { $match: condition },
          {
            $project: {
              name: 1,
              category: 1,
              type: 1,
              locations: 1,
              user: 1,
            },
          },
          { $unwind: '$locations' },
          {
            $lookup: {
              from: 'businesslocations',
              localField: 'locations.location',
              foreignField: '_id',
              as: 'location',
            },
          },
          { $unwind: '$location' },
          {
            $lookup: {
              from: 'businessconditionstreated',
              localField: 'location.conditions_treated',
              foreignField: '_id',
              as: 'conditions_treated',
            },
          },
          {
            $match: {
              'conditions_treated.name': {
                $regex: searchString,
                $options: 'i',
              },
            },
          },
          {
            $lookup: {
              from: 'users',
              localField: 'user',
              foreignField: '_id',
              as: 'user',
            },
          },
          { $unwind: '$user' },
          {
            $project: {
              name: '$conditions_treated.name',
              slug: '$user.username',
              param: '$location._id',
            },
          },
          {
            $group: {
              _id: { name: '$name' },
              slug: { $first: '$slug' },
              param: { $first: '$param' },
            },
          },
          { $project: { _id: 0, name: '$_id.name', slug: 1, param: 1 } },
          { $limit: limit },
        ]).exec(function (err, solutions) {
          if (err) {
            console.log('Error: Unable to fetch business solutions: ' + err)
            return cb(err, 'Unable to fetch business solutions')
          }
          resultsData.push({
            seq: 5,
            category: 'solution',
            results: solutions,
          })
          cb()
        })
      },
    ],
    function (err) {
      if (err) {
        console.log('Error: prosCategorizedSearch', err)
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          status: 'error',
          message: 'Error: Could not find Providers/details',
        })
      }
      res.json({ status: 'success', data: resultsData })
    },
  )
}

function addCredentials(req, res, next) {
  // staff_id - ObjectID of that staff
  // education - object array - not required - field,degree,institute,doa
  // prof-aff - object array - not required - organisation,memb_since, affiliation
  // awards - object array - not required - title,organisation,doa
  const staff_id = req.params.id
  var data = req.body
  data['staff_id'] = staff_id
  var credential = new CredentialsModel(data)
  credential.save(function (err, credentialData) {
    if (err) {
      res.status(500).json({ status: 'error', message: err })
    } else {
      res.json({ status: 'success', data: credentialData })
    }
  })
}

function getCredentials(req, res, next) {
  //query location
  const location = req.query.location
  const business = req.query.business

  async.waterfall(
    [
      function extractStaff(cb) {
        Staff.find({ location: location, business: business }, function (
          err,
          staffs,
        ) {
          if (err) {
            console.log(err)
            cb('Error: Finding Staffs', err)
          } else {
            cb(null, staffs)
          }
        })
      },
      function extractCredentials(staffs, cb) {
        var staffsData = []
        async.eachSeries(
          staffs,
          function (staff, cb) {
            var comStaff = {}
            CredentialsModel.findOne(
              { staff_id: staff._id, is_deleted: false },
              function (err, data) {
                Object.keys(staff['_doc']).forEach((field) => {
                  comStaff[field] = staff['_doc'][field]
                })
                comStaff['credentials'] = data
                staffsData.push(comStaff)
                cb()
              },
            )
          },
          function (e) {
            if (e) {
              console.log('Error', e)
              cb(e)
            } else {
              cb(null, staffsData)
            }
          },
        )
      },
    ],
    function (err, data) {
      if (err) {
        res.status(500).json({ status: 'error', message: err })
      } else {
        res.json({ status: 'success', data: data })
      }
    },
  )
}

function updateCredentials(req, res, next) {
  var cred = req.body
  var update = {}
  var emptyFields = 0
  var fields = ['education', 'prof_aff', 'awards']
  fields.forEach((field) => {
    if (!cred[field].length) {
      emptyFields++
    }
  })
  if (emptyFields === 3) {
    update = { is_deleted: true }
  } else {
    update = cred
  }
  cred['updated'] = new Date()
  CredentialsModel.updateOne({ _id: cred._id }, update, function (err, docs) {
    if (err) {
      res.status(500).json({ status: 'error', message: err })
    } else {
      res.json({ status: 'success', data: docs })
    }
  })
}

function addNewBusinessLocation(req, res, next) {
  var reqData = req.body,
    { businessId } = req.params
  async.waterfall(
    [
      function (cb) {
        // validate pro account
        Provider.findOne(
          { _id: req.user._id, is_deleted: false, email_verify: true },
          { role: 1, email: 1, business: 1 },
          function (err, pro) {
            if (err) {
              console.log('Error: In Authentication: ' + err)
              cb(
                "Error: Something went wrong. Couldn't Authenticate the request.",
                HttpStatus.UNAUTHORIZED,
              )
            } else {
              if (pro && pro.role == 'pro-premium') {
                cb()
              } else {
                cb('Need a premium pro account to use this feature')
              }
            }
          },
        )
      },
      function (cb) {
        // validate business
        BusinessModel.findOne(
          { _id: businessId, is_deleted: false },
          { name: 1, locations: 1 },
          function (err, business) {
            if (err) {
              console.log('Error: While fetching business details: ' + err)
              cb(
                "Error: Something went wrong. Couldn't get the business details.",
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              if (business) return cb(null, business.locations)
              cb('Business not found', HttpStatus.INTERNAL_SERVER_ERROR)
            }
          },
        )
      },
      function (locations, cb) {
        // get default location details
        var locationId = locations.reduce(function (ac, c) {
          if (c.is_default) {
            return c.location
          }
          return ac
        }, null)
        if (!locationId) {
          return cb(null, null)
        }
        BusinessLocationsModel.findOne(
          { _id: locationId, is_deleted: false },
          {
            _id: 0,
            business: 1,
            country: 1,
            state: 1,
            st: 1,
            city: 1,
            address: 1,
            hide_address: 1,
            phone: 1,
            license: 1,
            description: 1,
            history: 1,
            diff_services: 1,
            services: 1,
            solutions: 1,
            zips: 1,
            price_range: 1,
            hours: 1,
            fb: 1,
            twtr: 1,
            lnkdn: 1,
          },
        )
          .lean()
          .exec(function (err, locationData) {
            if (err) {
              console.log(
                'Error: While fetching default location details: ' + err,
              )
              cb(
                "Error: Something went wrong. Couldn't get the default business location details.",
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              if (locationData) return cb(null, locationData)
              cb('Location not found', HttpStatus.INTERNAL_SERVER_ERROR)
            }
          })
      },
      function (businessLocationData, cb) {
        // validate request data and save
        if (reqData.zip) {
          businessLocationData.zip = reqData.zip
        }
        if (reqData.country) {
          businessLocationData.country = reqData.country
        }
        if (reqData.state) {
          businessLocationData.state = reqData.state
        }
        if (reqData.city) {
          businessLocationData.city = reqData.city
        }

        if (businessLocationData.city && businessLocationData.state) {
          businessLocationData.name =
            businessLocationData.city + '-' + businessLocationData.state
          Zips.findOne({ state: businessLocationData.state }, function (
            err,
            data,
          ) {
            if (err) {
              console.log('Could not get stateCode for state name', err)
            }
            if (data && data.state && data.st) {
              businessLocationData.st = data.st
              if (businessLocationData.city) {
                businessLocationData.name =
                  businessLocationData.city + '-' + data.st
              }
            }
          })
        }

        if (reqData.address) {
          businessLocationData.address = reqData.address
        }
        if (reqData.address2) {
          businessLocationData.address2 = reqData.address2
        }
        if (reqData.hide_address !== undefined) {
          businessLocationData.hide_address = reqData.hide_address
        }

        if (reqData.phone) {
          businessLocationData['phone.cnt_code'] =
            reqData.phone && reqData.phone.cnt_code
              ? reqData.phone.cnt_code
              : '+1'
          if (reqData.phone.num)
            businessLocationData['phone.num'] =
              reqData.phone && reqData.phone.num
        }

        if (reqData.license) {
          businessLocationData.license = reqData.license
        }
        if (reqData.description) {
          businessLocationData.description = reqData.description
        }
        if (reqData.history) {
          businessLocationData.history = reqData.history
        }
        if (reqData.diff_services) {
          businessLocationData.diff_services = reqData.diff_services
        }
        if (reqData.services) {
          businessLocationData.services = reqData.services
        }
        if (reqData.solutions) {
          businessLocationData.solutions = reqData.solutions
        }
        // if (reqData.zips) {
        //   businessLocationData.zips = reqData.zips
        //     ? reqData.zips.split(",").map(function (el) {
        //       return el.trim();
        //     })
        //     : [];
        // }
        if (reqData.price_range) {
          if (reqData.price_range.from) {
            businessLocationData['price_range.from'] =
              reqData.price_range && reqData.price_range.from
          }
          if (reqData.price_range.to) {
            businessLocationData['price_range.to'] =
              reqData.price_range && reqData.price_range.to
          }
        }
        if (reqData.hours) {
          businessLocationData.hours = reqData.hours
        }
        // fb
        if (reqData.fb) {
          businessLocationData.fb = reqData.fb
        }
        // twtr
        if (reqData.twtr) {
          businessLocationData.twtr = reqData.twtr
        }
        // lnkdn
        if (reqData.lnkdn) {
          businessLocationData.lnkdn = reqData.lnkdn
        }
        if (!businessLocationData.business) {
          businessLocationData.business = businessId
        }
        var businesslocation = new BusinessLocationsModel(businessLocationData)
        businesslocation.save(function (err, newLocationData) {
          if (err) {
            console.log('Error: While saving location details: ' + err)
            cb(
              "Error: Something went wrong. Couldn't save new business location.",
              HttpStatus.INTERNAL_SERVER_ERROR,
            )
          } else {
            cb(null, newLocationData)
          }
        })
      },
      function (location, cb) {
        // update business with new location
        BusinessModel.findOneAndUpdate(
          { _id: businessId },
          { $addToSet: { locations: { location: location._id } } },
          { new: true },
          function (err, business) {
            if (err) {
              console.log(
                'Error: While saving location details in business: ' + err,
              )
              cb(
                "Error: Something went wrong. Couldn't update business with new location.",
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              cb(null, null, business, location)
            }
          },
        )
      },
    ],
    function (err, statusCode, business, location) {
      // send response with newly added location
      if (err) {
        return res.status(statusCode).json({ status: 'error', message: err })
      }
      res.json({ status: 'success', data: { business, location } })
    },
  )
}

function listBusinessLocations(req, res, next) {
  var { businessId } = req.params
  BusinessLocationsModel.find({ business: businessId }, function (
    err,
    locations,
  ) {
    if (err) {
      console.log('Error: while fetching business list', err)
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        status: 'error',
        message: "Couldn't fecth list of business locations",
      })
    }
    res.json({ status: 'success', data: locations })
  })
}

function degradeProvisions(businessId, plan, user, callback) {
  async.waterfall(
    [
      function (cb) {
        BusinessLocationsModel.update(
          { business: businessId, is_default: false },
          { status: false },
          { multi: true },
          function (err, locations) {
            if (err) {
              console.log(
                'Error: While updating location details for business degrade: ' +
                  err,
              )
              cb(
                "Error: Something went wrong. Couldn't update business locations with new plan.",
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              cb()
            }
          },
        )
      },
      function (cb) {
        Staff.update(
          { business: businessId, status: true, role: 'pro-staff' },
          { status: false },
          { multi: true },
          function (err, staffs) {
            if (err) {
              console.log(
                "Error: While updating staff's details for business degrade: " +
                  err,
              )
              cb(
                "Error: Something went wrong. Couldn't update business staff details with new plan.",
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              cb()
            }
          },
        )
      },
      function (cb) {
        Provider.findOneAndUpdate(
          { _id: user._id, role: 'pro-premium' },
          { role: 'pro-basic' },
          function (err, pro) {
            if (err) {
              console.log(
                'Error: While updating pro role details for business degrade: ' +
                  err,
              )
              cb(
                "Error: Something went wrong. Couldn't update business provider details with new plan.",
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              cb(null, plan)
            }
          },
        )
      },
    ],
    callback,
  )
}

function changePlan(req, res, next) {
  var { businessId } = req.params,
    { planId } = req.body
  async.waterfall(
    [
      function (cb) {
        // plan details
        Plan.findOne({ _id: planId, status: true }, function (err, plandata) {
          if (err || !plandata) {
            console.log('Error: Plan not fetched to update', err)
            cb(
              "Couldn't fecth plan details to update your business",
              HttpStatus.INTERNAL_SERVER_ERROR,
            )
          } else {
            cb(null, plandata)
          }
        })
      },
      function (plan, cb) {
        // if downgrade to free, check for provisions
        if (plan && plan.is_default) {
          degradeProvisions(businessId, plan, req.user, cb)
        } else {
          Provider.findOneAndUpdate(
            { _id: req.user._id, role: 'pro-basic' },
            { role: 'pro-premium' },
            { new: true },
            function (err, pro) {
              if (err) {
                console.log(
                  'Error: While updating pro role details for business degrade: ' +
                    err,
                )
                cb(
                  "Error: Something went wrong. Couldn't update business provider details with new plan.",
                  HttpStatus.INTERNAL_SERVER_ERROR,
                )
              } else {
                cb(null, plan)
              }
            },
          )
        }
      },
      function (plan, cb){

        MediabookModel.countDocuments({created_by: req.user._id, default: true, name:"Ad Images Manager"}, function (err, mediabooksCount) {
          if (err) {
             console.log("Error: While fetching mediabooks for user", user._id, err);
            cb(null,plan);
          }
          if (mediabooksCount == 0) {
            var defaultMediabooks = {
                name: "Ad Images Manager",
                desc:"Use this Mediabook to upload upto 20 images you want to use as targeted ads. You can check metrics after the images are a few days old via the Ad Metrics report in your Account Dashboard.",
                default: true,
                active: true,
                seq: 3,
                created_by: req.user._id,
                roles: commonConfig.defaultMediabooksAccess.concat([req.user.role])
              }
            

              
		var mediabook = new MediabookModel(defaultMediabooks);
		mediabook.save(function (err, mb) {
			if(err){
				console.log("Create Mediabook API Error:", err);
				return cb("Error while creating Mediabook");
			}
      cb(null,plan);

		})


          }
          else
          cb(null,plan);
        })

        
        cb(null,plan);
      },
      function (plan, cb) {
        // Update plan with business
        BusinessModel.findOneAndUpdate(
          { _id: businessId },
          {
            plan: plan._id,
            $addToSet: {
              plan_history: {
                plan: plan._id,
                changed_by: req.user._id,
                updatedAt: new Date(),
              },
            },
          },
          { new: true },
          function (err, updatedBusiness) {
            if (err) {
              console.log('Error: Plan not updated with business', err)
              cb(
                "Couldn't update the plan with your business",
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            } else {
              cb(null, updatedBusiness)
            }
          },
        )
      },
    ],
    function (err, statusCode, data) {
      if (err) {
        return res.status(statusCode).json({ status: 'error', message: err })
      }
      res.json({ status: 'success', data: data })
    },
  )
}

function manageBusinessStaff(req, res, next) {
  var { id, first_name, last_name, locationId } = req.body
  if (!locationId) {
    return res
      .status(HttpStatus.BAD_REQUEST)
      .json({ status: 'error', message: 'Business Location is missing' })
  }
  async.waterfall(
    [
      function (cb) {
        //Validate Business Id
        Provider.findOne(
          { _id: req.user._id, is_deleted: false, email_verify: true },
          { role: 1, email: 1, business: 1 },
          function (err, pro) {
            if (err) {
              console.log('Error: In Authentication: ' + err)
              cb(
                "Error: Something went wrong. Couldn't Authenticate the request.",
                HttpStatus.UNAUTHORIZED,
              )
            } else {
              if (pro && pro.business) {
                cb(null, pro.business)
              } else {
                cb('Need a business account to use this feature')
              }
            }
          },
        )
      },
      function (businessId, cb) {
        // add/update staff
        if (id) {
          Staff.findOneAndUpdate(
            { _id: id, business: businessId },
            {
              first_name: first_name,
              last_name: last_name,
              location: locationId,
            },
            { new: true },
            function (err, staff) {
              if (err) {
                console.log('Error: while updating business staff', err)
                return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
                  status: 'error',
                  message: "Couldn't update business staff",
                })
              }
              cb(null, staff)
            },
          )
        } else {
          var data = {
            first_name: first_name,
            last_name: last_name,
            location: locationId,
            business: businessId,
          }
          var staffData = new Staff(data)
          staffData.save(function (err, staff) {
            if (err) {
              console.log('Error: while saving business staff', err)
              return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
                status: 'error',
                message: "Couldn't save business staff",
              })
            }
            cb(null, staff)
          })
        }
      },
    ],
    function (err, result) {
      if (err) {
        return res
          .status(HttpStatus.INTERNAL_SERVER_ERROR)
          .json({ status: 'error', message: err })
      }
      res.json({ status: 'success', data: result })
    },
  )
}

function contactPro(req, res, next) {
  var { pro, message } = req.body,
    { user_id } = req.user._id,
    subject = 'Someone needs your help'
  async.waterfall(
    [
      function (cb) {
        // Get Pro Info
        var condition = { _id: pro, is_deleted: false }
        Provider.findOne(condition, {
          username: 1,
          business: 1,
          picture_url: 1,
          email: 1,
        })
          .populate({
            path: 'business',
            populate: [
              {
                path: 'name',
                model: 'BusinessNames',
                select: '_id, name',
              },
            ],
          })
          .lean()
          .exec(function (err, proData) {
            if (err) {
              console.log('find pro Error:', err)
              return cb('No profile found', HttpStatus.NO_CONTENT)
            }
            if (proData) {
              cb(null, proData)
            } else {
              cb('No profile found', HttpStatus.NO_CONTENT)
            }
          })
      },
      function (proData, cb) {
        // Get Sender/User Info
        var condition = { _id: user_id, is_deleted: false }
        Provider.findOne(condition, {
          name: 1,
          business_name: 1,
          username: 1,
          picture_url: 1,
          email: 1,
        })
          .lean()
          .exec(function (err, userData) {
            if (err) {
              console.log('find user Error:', err)
              return cb('No user profile found', HttpStatus.NO_CONTENT)
            }
            if (userData) {
              cb(null, proData, userData)
            } else {
              cb('No profile found', HttpStatus.NO_CONTENT)
            }
          })
      },
      function (proData, userData, cb) {
        var mailingData = {
          sub: subject,
          message: message,
          sender: user_id,
          recps: [proData.email],
          type: 'Pro Profile Contact',
        }
        var mail = new MailingModel(mailingData)
        mail.save(function (err, mailing) {
          if (err) {
            console.log('Save mailing details Error:', err)
            return cb(
              'Error while saving Mailing details',
              HttpStatus.INTERNAL_SERVER_ERROR,
            )
          }
          cb(null, proData, userData)
        })
      },
      function (proData, userData, cb) {
        var error = null,
          statusCode = null
        var emailData = {
          item_link: `${process.env.ANGULAR_URL}user/${userData.username}`,
          picture_url: `${userData.picture_url ? userData.picture_url : ''}`,
          name: userData.name,
          message: message,
        }
        FUNC.sendMail(
          'pro/provider_contact_email',
          process.env.SITE_TITLE + ' ' + subject,
          proData.email,
          emailData,
          function (err) {
            if (err) {
              console.log('Error: Provider Contact email', err)
              return cb(
                "Some error occured. Couldn't send mail to " + proData.email,
                HttpStatus.INTERNAL_SERVER_ERROR,
              )
            }
            console.log('Mail: Sent.')
            cb()
          },
        )
      },
    ],
    function (err, statusCode) {
      // Send response
      if (err) {
        return res.status(statusCode).json({ status: 'error', message: err })
      }
      res.json({
        status: 'success',
        message: 'Provider contact mail sent successfully.',
      })
    },
  )
}

function saveInsuranceAccpetedList(req, res, next) {
  var { companies } = req.body,
    { locationId } = req.params
  BusinessLocationsModel.findOneAndUpdate(
    { _id: locationId },
    { $addToSet: { insurance_accepted: { $each: companies } } },
    { new: true },
    function (err, businessLocation) {
      if (err) {
        console.log('Error in saving insurance accepted details', err)
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          status: 'error',
          message:
            'Something went wrong while saving insurance accepted details.',
        })
      }
      res.json({ status: 'success', data: businessLocation })
    },
  )
}

function removeFromInsuranceAccpeted(req, res, next) {
  var { insuranceCompanyId } = req.body,
    { locationId } = req.params
  BusinessLocationsModel.findOneAndUpdate(
    { _id: locationId },
    { $pull: { insurance_accepted: insuranceCompanyId } },
    { new: true },
    function (err, businessLocation) {
      if (err) {
        console.log('Error in updating insurance accepted details', err)
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          status: 'error',
          message:
            'Something went wrong while updating insurance accepted details.',
        })
      }
      res.json({ status: 'success', data: businessLocation })
    },
  )
}

exports.Provider = {
  listProviders: listProviders,
  getProvider: getProvider,
  addProvider: addProvider,
  importProAccount: importProAccount,
  deleteProAccounts: deleteProAccounts,
  updateProvider: updateProvider,
  updateProServices: updateProServices,
  updateProConditionsTreated: updateProConditionsTreated,
  addNewBusinessLocation: addNewBusinessLocation,
  listBusinessLocations: listBusinessLocations,
  updatePlan: changePlan,
  sendReviewsRequests: sendReviewsRequests,
  manageTestimonials: manageTestimonials,
  manageRecognitions: manageRecognitions,
  deleteTestimonial: deleteTestimonial,
  deleteRecognition: deleteRecognition,
  reviewsInfo: reviewsInfo,
  listReviews: listReviews,
  listReviewsDetails: listReviewsDetails,
  myReviews: myReviews,
  addReview: addReview,
  editReview: editReview,
  deleteReview: deleteReview,
  flagReview: flagReview,
  flagReviewNew:flagReviewNew,
  addReviewComment: addReviewComment,
  flagReviewComment: flagReview,
  listQuestions:listQuestions,
  addQuestion: addQuestion,
  editQuestion: editQuestion,
  findPros: findPros,
  getCredentials: getCredentials,
  addCredentials: addCredentials,
  updateCredentials: updateCredentials,
  checkBusinessName: checkBusinessName,
  manageBusinessStaff: manageBusinessStaff,
  contactPro: contactPro,
  prosCategorizedSearch: prosCategorizedSearch,
  saveInsuranceAccpetedList,
  removeFromInsuranceAccpeted,
  resendConfirmationEmail: sendEmailForEmailVerification,
  universalSearch: universalSearch,
  proadsSearch:proadsSearch,
  updateadsdata:updateadsdata,
  updatestoryadsdata:updatestoryadsdata
}

//Common Functions area
function uniqueUsername(generatedUsername, callback) {
  console.log('uniqueUsername: start', generatedUsername)
  var numTries = 0
  function go(username) {
    async.waterfall(
      [
        function (next) {
          console.log('uniqueUsername: checking db', username)
          Provider.findOne({ username }, next)
        },
        function (exists, next) {
          if (!exists) {
            console.log('uniqueUsername: exists false', username)
            return next(null, numTries ? username : generatedUsername)
          }
          username = generatedUsername + numTries.toString(32)
          numTries += 1
          go(username)
        },
      ],
      callback,
    )
  }
  go(generatedUsername)
}

function createDefaultMediabooks(user, done) {
  if (user && user.user_id && user.role) {
    var defaultMediabooks = commonConfig.defaultProMediabooks.map(function (
      mb,
      i,
    ) {
      return {
        name: mb,
        default: true,
        seq: i,
        created_by: user.user_id,
        roles: commonConfig.defaultMediabooksAccess.concat([user.role]),
      }
    })
    MediabookModel.insertMany(defaultMediabooks, function (err, docs) {
      if (err) {
        console.log(
          'Error: createDefaultMediabooks: While creating default Mediabooks for User',
          user.user_id,
          err,
        )
        return done()
      }
      console.log(
        'createDefaultMediabooks: default Mediabooks created for User',
        user.user_id,
      )
      done()
    })
  } else {
    console.log('createDefaultMediabooks: User data or user id is missing.')
    done()
  }
}

function updateWPUser(user, business, cb) {
  var paylaod = {
    user_id: user._id.toString(),
    username: user.username,
    first_name: user.first_name,
    last_name: user.last_name,
    business_name: user.business_name,
    email: user.email,
    image: user.picture,
  }
  // if (business && business.name) {
  //   paylaod["first_name"] = business.name;
  //   paylaod["last_name"] = " ";
  // }
  request.post(
    { url: WP_API_URL + '/wp-apis.php?type=user_update', form: paylaod },
    function (err, httpResponse, body) {
      if (err) {
        console.error('Update Business Name WP Error:', err)
        cb(err)
      } else {
        console.log('WP Response:', body)
        cb(null, business)
      }
    },
  )
}

function addNodeBBUser(data) {
  var fullname = data.first_name + ' ' + data.last_name
  var formData1 = {
    user_id: data.user_id,
    email: data.email,
    username: data.username,
    userrole: data.role,
    fullname: fullname,
    picture: data.picture,
  }
  if (data.password) {
    formData1.password = data.password
    formData1.password_confirm = data.password
  }

  var username = "abid";
  var password = "6=4sP!bRecRo";
  var auth = "Basic " + new Buffer(username + ":" + password).toString("base64");
   

  request.post(
    { url: BB_API_URL + '/registerepam',headers : {
      "Authorization" : auth
  }, form: formData1 },
    function (err, httpResponse, body) {},
  )
}

function updateNodeBBUser(user, business) {
  var bbPaylaod = {
    ewo_id: user._id,
    email: user.email,
    userrole: user.role,
    fullname: business.name,
    first_name: business.name,
    last_name: ' ',
    'cover:url': user.cover_picture,
  }

  var username = "abid";
  var password = "6=4sP!bRecRo";
  var auth = "Basic " + new Buffer(username + ":" + password).toString("base64");
   

  request.post(
    { url: BB_API_URL + '/updateepamuser',headers : {
      "Authorization" : auth
  }, form: bbPaylaod },
    function (err, httpResponse, body) {
      if (err) {
        console.error('Sync Business Name NodeBB Error:', err)
      } else {
        var resp = JSON.parse(body)
        console.log('NodeBB Response:', resp)
      }
    },
  )
}

function sendEmailForEmailVerification(email, cb) {
  cb = cb || function () {}
  Provider.findOne({ email: email }, function (err, user) {
    if (err) {
      console.log('error', DM.SOMETHING_WRONG)
      cb(err)
    } else {
      if (user) {
        const random = new Random.Random(Random.MersenneTwister19937.autoSeed())
        var random_number = FUNC.crypto(random.string(20), 'encrypt')
        var today = new Date()
        today.setHours(today.getHours() + 1)
        Provider.findOneAndUpdate(
          { email: user.email },
          { reset_token: random_number, reset_token_expire: today },
          { upsert: false },
          function (err, user) {
            /*EMAIL SEND CODE + RESPONSE*/
            var emailData = {
              verification_link: `${process.env.ANGULAR_URL}pro/verify-email?verifyToken=${random_number}&email=${email}`,
              name: user.business_name ? user.business_name : user.name,
              bgColor: '#3AA757',
            }
            FUNC.sendMail(
              'emails/pro_confirmation_mail',
              process.env.SITE_TITLE + ' Email Verification',
              user.email,
              emailData,
              function (err) {
                if (err) {
                  console.log('error', DM.INVALID_EMAIL)
                }
                cb(err)
              },
            )
          },
        )
      } else {
        console.log('error', DM.INVALID_EMAIL)
        cb(DM.INVALID_EMAIL)
      }
    }
  })
}

exports.UserCommonFeatures = {
  createDefaultMediabooks: createDefaultMediabooks,
  addNodeBBUser: addNodeBBUser,
}

// Business Configuration and Related Functions

function getBusinessNames(req, res, next) {
  var { searchStr } = req.params,
    condition = { status: true }
  if (searchStr) {
    condition['name'] = new RegExp('^' + searchStr.trim(), 'i')
  }
  async.waterfall(
    [
      function getNames(cb) {
        BusinessNamesModel.find(
          condition,
          { name: 1, locations: 1 },
          { limit: 10, sort: 'name' },
          function (err, businessNames) {
            if (err) {
              return cb('Error: Fetching names')
            }
            console.log('Fetching business names', businessNames)
            cb(null, businessNames)
          },
        )
      },
      function (namesArr, cb) {
        var namesId = namesArr.map((e) => e._id)
        var cond = { name: { $in: namesId }, is_deleted: false }
        BusinessModel.find(cond, { name: 1 }, function (err, names) {
          if (err) {
            return cb('Error: Fetching names')
          }
          var ids = namesId.map((e) => JSON.stringify(e))
          names.forEach((e) => {
            var id = JSON.stringify(e.name)
            var index = ids.indexOf(id)
            if (index > -1) {
              console.log('Used business name', id)
              ids.splice(index, 1)
              namesArr.splice(index, 1)
            }
          })
          cb(null, namesArr)
        })
      },
    ],
    function (err, businessNames) {
      if (err || !businessNames.length) {
        console.log('Error: Fetching business names', err)
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          status: 'error',
          message: 'Could not find any matching business name.',
        })
      }
      res.json({ status: 'success', data: businessNames })
    },
  )
}

function addBusinessName(req, res, next) {
  var { name } = req.body,
    businessNameData = { name: name }
  if (req.user && req.user._id) {
    businessNameData.created_by = req.user._id
  }
  var businessName = new BusinessNamesModel(businessNameData)
  businessName.save(function (err, newBusinessName) {
    if (err) {
      console.log('Error: adding new business name', err)
      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json({ status: 'error', message: 'Could not add business name.' })
    }
    res.json({ status: 'success', data: newBusinessName })
  })
}

function getCategories(searchStr, type, next) {
  var condition = { status: true }
  if (searchStr) {
    if (type && type === 'global') {
      condition['name'] = new RegExp(searchStr.trim(), 'i')
    } else {
      condition['name'] = new RegExp('^' + searchStr.trim(), 'i')
    }
  }

  BusinessCategoriesModel.aggregate([
    { $match: condition },
    {
      $lookup: {
        from: 'businesssubcategories',
        localField: '_id',
        foreignField: 'category',
        as: 'subcategories',
      },
    },
    {
      $project: {
        _id: 1,
        name: 1,
        'subcategories._id': 1,
        'subcategories.name': 1,
      },
    },

    // {
    //   $group: {
    //     _id: null,
    //     categories: { $addToSet: "$category._id" },
    //   },
    // },
  ]).exec(next)
}

function getBusinessCategories(req, res, next) {
  var { searchStr, type } = req.params
  getCategories(searchStr, type, function (err, businessCategories) {
    if (err) {
      console.log('Error: Fetching business category', err)
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        status: 'error',
        message: 'Could not find any matching business category.',
      })
    }
    res.json({ status: 'success', data: businessCategories })
  })
}
function getBusinessCatsubcategories(req,res,next){
    var { searchStr,stype } = req.params;
    

    async.parallel(
      {
        categories: async.reflect(function (cb) {
          searchCategoriesReg({ searchStr, stype }, cb)
        }),
  
        subcategories: async.reflect(function (cb) {
          searchSubcategoriesReg({ searchStr, stype }, cb)
        }),
      },
      function (err, results) {
        if (err) {
          console.log('Error: Unable to fetch cate: ' + err)
          return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            status: 'error',
            message: 'Error: Could not proceed universal search',
          })
        }
        let proCount = 0;
        let contentCount = 0;
        const {  categories, subcategories } = results;
        

        res.json({
          status: 'success',
          results: {
            
            categories: results.categories.value || {
              error: results.categories.error,
            },
            subcategories: results.subcategories.value || {
              error: results.subcategories.error,
            },
          },
        })
      },
    )
    /*
  if (searchStr) {
      condition['name'] = new RegExp(searchStr.trim(), 'i')
  }
  async.parallel(
    [
      function (cb) {
        BusinessCategoriesModel.aggregate([
          { $match: condition },
          {
            $project: {
              _id: 1,
              name: 1
            },
          },
        ]).exec(function (err, businessNames) {
          if (err) {
            console.log('Error: Unable to fetch business names: ' + err)
            return cb(err, 'Unable to fetch business names')
          }
          resultsData.push({
            categories: businessNames
          })
          cb()
        })
      },
      function (cb){

      }
    ],
    function (err) {
      if (err) {
        console.log('Error: error category search ', err)
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          status: 'error',
          message: 'Error: Could not find Providers/details',
        })
      }
      res.json({ status: 'success', data: resultsData })
    },
  )*/
}
function getBusinessSubCategories(req, res, next) {
  var { searchStr, type } = req.params
  var { category_id } = req.query,
    condition = { status: true }

  if (category_id) {
    condition['_id'] = mongoose.Types.ObjectId(category_id)
  }

  if (searchStr) {
    if (type && type === 'global') {
      condition['subcategories.name'] = new RegExp(searchStr.trim(), 'i')
    } else {
      condition['subcategories.name'] = new RegExp('^' + searchStr.trim(), 'i')
    }
  }

  BusinessCategoriesModel.aggregate([
    { $unwind: '$subcategories' },
    { $match: condition },
    {
      $project: {
        _id: 0,
        category: '$name',
        category_id: '$_id',
        subcategory: '$subcategories.name',
        subcategory_id: '$subcategories._id',
      },
    },
  ]).exec(function (err, subcategories) {
    if (err) {
      console.log('Error: Fetching business sub category', err)
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        status: 'error',
        message: 'Could not find any matching business sub category.',
      })
    }
    res.json({ status: 'success', data: subcategories })
  })
  // BusinessCategoriesModel.find(
  //   condition,
  //   { name: 1, subcategories: 1 },
  //   { limit: 10, sort: "name" },
  //   function (err, businessCategories) {
  //     if (err || !businessCategories.length) {
  //       console.log("Error: Fetching business sub category", err);
  //       return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
  //         status: "error",
  //         message: "Could not find any matching business sub category.",
  //       });
  //     }
  //     res.json({ status: "success", data: businessCategories });
  //   }
  // );
}

function addBusinessCategory(req, res, next) {
  var { name } = req.body,
    businessCatData = { name: name }
  if (req.user && req.user._id) {
    businessCatData.created_by = req.user._id
  }
  var businessCategory = new BusinessCategoriesModel(businessCatData)
  businessCategory.save(function (err, newBusinessCategory) {
    if (err) {
      console.log('Error: adding new business name', err)
      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json({ status: 'error', message: 'Could not add business category.' })
    }
    res.json({ status: 'success', data: newBusinessCategory })
  })
}

// Search Pro services (predictive search)
function getBusinessServices(req, res, next) {
  var { searchStr, type } = req.params
  var limit = parseInt(req.query.limit || 10),
    condition = { status: true }
  if (searchStr) {
    if (type && type === 'global') {
      condition['name'] = new RegExp(searchStr.trim(), 'i')
    } else {
      condition['name'] = new RegExp('^' + searchStr.trim(), 'i')
    }
  }
  BusinessServicesModel.find(
    condition,
    { name: 1, subcategories: 1 },
    { limit: limit, sort: 'name' },
    function (err, services) {
      if (err || !services.length) {
        console.log('Error: Fetching business services', err)
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          status: 'error',
          message: 'Could not find any matching business services.',
        })
      }
      res.json({ status: 'success', data: services })
    },
  )
}

// Search Pro conditions treated (predictive search)
function getBusinessConditionsTreated(req, res, next) {
  var { searchStr, type } = req.params
  var limit = parseInt(req.query.limit || 10),
    condition = { status: true }
  if (searchStr) {
    if (type && type === 'global') {
      condition['name'] = new RegExp(searchStr.trim(), 'i')
    } else {
      condition['name'] = new RegExp('^' + searchStr.trim(), 'i')
    }
  }
  BusinessConditionsTreatedModel.find(
    condition,
    { name: 1, subcategories: 1 },
    { limit: limit, sort: 'name' },
    function (err, solutions) {
      if (err || !solutions.length) {
        console.log('Error: Fetching business conditions treated', err)
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          status: 'error',
          message:
            'Could not find any matching business solutions/conditions treated.',
        })
      }
      res.json({ status: 'success', data: solutions })
    },
  )
}

function getBusinessTypes(req, res, next) {
  var { searchStr } = req.params,
    condition = { status: true }
  if (searchStr) {
    condition['name'] = new RegExp(searchStr.trim(), 'i')
  }
  BusinessTypesModel.find(
    condition,
    { name: 1 },
    { limit: 10, sort: 'name' },
    function (err, businessTypes) {
      if (err || !businessTypes.length) {
        console.log('Error: Fetching business types', err)
        return res
          .status(HttpStatus.INTERNAL_SERVER_ERROR)
          .json({ status: 'error', message: 'Could not find business types.' })
      }
      res.json({ status: 'success', data: businessTypes })
    },
  )
}

function getLocations(req, res, next) {
  var {
    searchStr,
    radius,
    sort_by,
    sort_order,
    group_by,
    limit,
    page,
  } = req.query
  var condition = { status: true }//,state:"Washington"

  page = parseInt(page) || 1
  limit = parseInt(limit) || 1000

  sort_by = sort_by || 'city'
  sort_order = sort_order == 'desc' ? -1 : 1
  group_by = group_by ? '$' + group_by : '$_id'

  if (searchStr) {
    var re = new RegExp('^' + searchStr, 'i')
    condition['$or'] = [
      {
        city: re,
      },
      {
        state: re,
      },
      {
        zip: { $regex: searchStr, $options: 'i' },
      },
    ]
  }
  else
  {
    condition["st"] = "WA";
  }
  // else {
  //   condition["trending"] = true;
  // }

  /* Search location without radius/boundry limit */
  if (!radius) {
    try {
      Zips.aggregate([
        { $match: condition },
        {
          $group: {
            _id: group_by,
            population: { $max: '$population' },
            city: { $first: '$city' },
            st: { $first: '$st' },
            state: { $first: '$state' },
            zip: { $first: '$zip' },
          },
        },
        // { $project: { _id: 0,  city:1, st: 1, state: 1, location: 1} },
        { $sort: { [sort_by]: sort_order } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
      ]).exec(function (err, result) {
        if (err) {
          console.log('Error: Fetching locations', err)
          return res
            .status(HttpStatus.INTERNAL_SERVER_ERROR)
            .json({ status: 'error', message: 'Could not find locations.' })
        } else {
          var zip_status="invalid";
           
          if(result.length>0){
            const names = ['Lakeland North','Auburn','Federal Way','Bellevue','Black Diamond','Bothell','Mill Creek','Carnation','Duvall','Edmonds','Enumclaw','Fall City','Issaquah','Kenmore','Kent','East Hill-Meridian','Kirkland','Lynnwood','Maple Valley','Medina','Mercer Island','Covington','Mountlake Terrace','North Bend','Pacific','Preston','Ravensdale','Redmond','Union Hill-Novelty Hill','Renton','Fairwood','Snoqualmie','Vashon','Woodinville','Sammamish','Cottage Lake','North Lynnwood','Seattle','White Center','Burien','Shoreline','Tukwila','Bryn Mawr-Skyway','SeaTac','Univ Of Washington','Des Moines','Everett','Lake Stevens','Arlington','Baring','Darrington','Gold Bar','Granite Falls','Index','Marysville','Monroe','Mukilteo','Skykomish','Stanwood','Sultan','Silver Firs','Anderson Island','Ashford','Buckley','Carbonado','DuPont','Eatonville','Wauna','Elbe','Maplewood','Fox Island','Artondale','Graham','Longbranch','Milton','Orting','Puyallup','South Hill','South Prairie','Spanaway','Steilacoom','Sumner','Bonney Lake','Key Center','Wilkeson','Tacoma','Fife','Fort Lewis','McChord AFB','Waller','Parkland','Frederickson','Parkland','University Place','Lakewood','McKenna','Roy'];

          const containsMarcus = names.includes(result[0].city);
          if(!containsMarcus)
          {
            //result=[];
            zip_status="outside";
          }
          else
          {
              zip_status="valid";
          }

          result.forEach((value,index) => {
            const containsMarcus = names.includes(value.city);
            if(!containsMarcus)
            {
              result[index].zip_status="outside";
             }
            else
            {
              result[index].zip_status="valid";
            }

          });
            
          }
          
          
          return res.json({
            status: 'success2',
            zip_status:zip_status,
            metadata: {
              count: result.length,
            },
            data: result,
          })
        }
      })

      // Zips.find(
      //   condition,
      //   { city: 1, state: 1, st: 1, zip: 1, country: 1, location: 1 },
      //   { sort: {[sort_by]: [sort_order]}, skip: limit*(page-1), limit: limit},
      //   function (err, result) {
      //     if(err) {
      //       console.log("Error: Fetching locations", err);
      //       return res
      //         .status(HttpStatus.INTERNAL_SERVER_ERROR)
      //         .json({ status: "error", message: "Could not find locations." });
      //     }
      //     else {
      //       return res.json({
      //         status: "success",
      //         metadata: {
      //           count: result.length
      //         },
      //         data: result,
      //       });
      //     }
      //   }
      // );
      return
    } catch (error) {
      console.log('Error: Fetching locations', error)
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        status: 'error',
        error: error.message,
        message: 'Could not find locations.',
      })
    }
  }

  // Search location with radius/boundry limit
  async.waterfall(
    [
      function (cb) {
      //  var condition = { status: true ,st:"WA"}
        Zips.find(condition, { zip: 1, location: 1 },{limit:1}, function (
          err,
          locations,
        ) {
          if (err) {
            console.log('Error: Fetching locations', err)
            cb(err)
          }
          cb(null, locations)
        })
      },
      function (locations, cb) {
        var zipcodes = []
        async.each(
          locations,
          function (item, callback) {
            Zips.find(
              {
                location: {
                  $near: {
                    $geometry: item.location,
                    $maxDistance: radius * 1609.34, //miles to meters
                  },
                },
              },
              { zip: 1 },
              function (err, result) {
                if (err) {
                  console.log('Error: finding near by zipcodes:', item)
                  console.log(err)
                  callback(null)
                } else {
                  zipcodes = zipcodes.concat(_.map(result, 'zip'))
                  callback(null)
                }
              },
            )
          },
          function (err) {
            cb(err, zipcodes)
          },
        )
      },
      function (zipcodes, cb) {
        Zips.find(
          { zip: { $in: zipcodes } },
          {
            city: 1,
            state: 1,
            st: 1,
            zip: 1,
            country: 1,
            location: 1,
            population: 1,
          },
          {
            sort: { [sort_by]: [sort_order] },
            skip: limit * (page - 1),
            limit: limit,
          }).lean().exec(
          function (err, locations) {
            if (err) {
              console.log('Error: Fetching locations', err)
              cb(err)
            }
            cb(null, locations)
          },
        )
      },
    ],
    function (err, result) {
      if (err) {
        console.log('Error: Fetching locations', err)
        return res
          .status(HttpStatus.INTERNAL_SERVER_ERROR)
          .json({ status: 'error', message: 'Could not find locations.' })
      } else {

        var zip_status="invalid";
           
        if(result.length>0){
          const names = ['Lakeland North','Auburn','Federal Way','Bellevue','Black Diamond','Bothell','Mill Creek','Carnation','Duvall','Edmonds','Enumclaw','Fall City','Issaquah','Kenmore','Kent','East Hill-Meridian','Kirkland','Lynnwood','Maple Valley','Medina','Mercer Island','Covington','Mountlake Terrace','North Bend','Pacific','Preston','Ravensdale','Redmond','Union Hill-Novelty Hill','Renton','Fairwood','Snoqualmie','Vashon','Woodinville','Sammamish','Cottage Lake','North Lynnwood','Seattle','White Center','Burien','Shoreline','Tukwila','Bryn Mawr-Skyway','SeaTac','Univ Of Washington','Des Moines','Everett','Lake Stevens','Arlington','Baring','Darrington','Gold Bar','Granite Falls','Index','Marysville','Monroe','Mukilteo','Skykomish','Stanwood','Sultan','Silver Firs','Anderson Island','Ashford','Buckley','Carbonado','DuPont','Eatonville','Wauna','Elbe','Maplewood','Fox Island','Artondale','Graham','Longbranch','Milton','Orting','Puyallup','South Hill','South Prairie','Spanaway','Steilacoom','Sumner','Bonney Lake','Key Center','Wilkeson','Tacoma','Fife','Fort Lewis','McChord AFB','Waller','Parkland','Frederickson','Parkland','University Place','Lakewood','McKenna','Roy'];

        const containsMarcus = names.includes(result[0].city);
        if(!containsMarcus)
        {
          //result=[];
          zip_status="outside";
        }
        else
        {
            zip_status="valid";
        }

        result.forEach((value,index) => {
          const containsMarcus = names.includes(value.city);
          if(!containsMarcus)
          {
            result[index].zip_status="outside";
           }
          else
          {
            result[index].zip_status="valid";
          }

        });
          
        }
        
        res.json({
          status: 'success',
          metadata: {
            count: result.length,
          },
          data: result,
        })
      }
    },
  )

  // Zips.find(
  //   condition,
  //   { city: 1, state: 1, st: 1, zip: 1, country: 1 },
  //   { limit: 20, sort: "city" },
  //   function (err, locations) {
  //     if (err || !locations.length) {
  //       console.log("Error: Fetching locations", err);
  //       return res
  //         .status(HttpStatus.INTERNAL_SERVER_ERROR)
  //         .json({ status: "error", message: "Could not find locations." });
  //     }
  //     res.json({ status: "success", data: locations });
  //   }
  // );
}

function getBusinessCategoriesByTerm(req, res, next) {
  var { term } = req.params,
    condition = { is_deleted: false, is_complete: true },
    matchfilter = {}
  var limit = 10
  if (term) {
    matchfilter['$or'] = [
      {
        'location.services': { $regex: term, $options: 'i' },
      },
      {
        'location.diff_services': { $regex: term, $options: 'i' },
      },
      {
        'location.solutions': { $regex: term, $options: 'i' },
      },
    ]
  }
  BusinessModel.aggregate([
    { $match: condition },
    {
      $project: {
        category: 1,
        type: 1,
        locations: 1,
      },
    },
    {
      $lookup: {
        from: 'businesscategories',
        localField: 'category',
        foreignField: '_id',
        as: 'category',
      },
    },
    { $unwind: '$category' },
    { $unwind: '$locations' },
    {
      $lookup: {
        from: 'businesslocations',
        localField: 'locations.location',
        foreignField: '_id',
        as: 'location',
      },
    },
    { $unwind: '$location' },
    { $match: matchfilter },
    {
      $group: {
        _id: null,
        categories: { $addToSet: '$category._id' },
      },
    },
  ]).exec(function (err, pros) {
    if (err) {
      console.log('Error: Unable to fetch Pro categories: ' + err)
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        status: 'error',
        message: 'Error: Could not find Pro categories',
      })
    }
    var catCnd = { status: true }
    if (
      pros &&
      pros.length > 0 &&
      pros[0].categories &&
      pros[0].categories.length > 0
    ) {
      catCnd['$or'] = [
        {
          _id: { $in: pros[0].categories },
        },
        {
          name: new RegExp('^' + term.trim(), 'i'),
        },
      ]
    } else {
      catCnd['name'] = new RegExp('^' + term.trim(), 'i')
    }
    BusinessCategoriesModel.find(
      catCnd,
      { name: 1, subcategories: 1 },
      { limit: 30 },
      function (err, businessCategories) {
        if (err || !businessCategories.length) {
          console.log('Error: Fetching business category', err)
          return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            status: 'error',
            message: 'Could not find any matching business category.',
          })
        }
        res.json({ status: 'success', data: businessCategories })
      },
    )
  })
}

exports.BusinessConfig = {
  getBusinessNames: getBusinessNames,
  addBusinessName: addBusinessName,
  getBusinessCategories: getBusinessCategories,
  getBusinessSubCategories: getBusinessSubCategories,
  getBusinessCatsubcategories:getBusinessCatsubcategories,
  getBusinessServices: getBusinessServices,
  getBusinessConditionsTreated: getBusinessConditionsTreated,
  addBusinessCategory: addBusinessCategory,
  getBusinessTypes: getBusinessTypes,
  getLocations: getLocations,
  getBusinessCategoriesByTerm: getBusinessCategoriesByTerm,
  getZipcode: getZipcode,
}

var addIndustry = function (industry, cb) {
  async.waterfall(
    [
      function (next) {
        industry = industry.trim()
        var regEx = new RegExp(
          '^\\s?' +
            industry.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') +
            '\\s?$',
          'i',
        )
        IndConfigModel.findOne({ name: regEx }, next)
      },
      function (industryData, next) {
        if (industryData) {
          next(null, industryData)
        } else {
          var newIndustry = new IndConfigModel({
            name: industry,
            status: true,
          })
          newIndustry.save(next)
        }
      },
    ],
    cb,
  )
}

var addCategory = function (category, industryId, cb) {
  category = category.trim()
  if (!category) {
    return cb()
  }
  var regEx = new RegExp(
    '^\\s?' + category.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '\\s?$',
    'i',
  )
  BusinessCategoriesModel.findOneAndUpdate(
    { name: regEx },
    {
      name: category,
      industry: industryId,
      status: true,
    },
    { upsert: true, new: true },
    cb,
  )
}

var addSubCategory = function (subcategory, categoryId, cb) {
  subcategory = subcategory.trim()
  if (!subcategory) {
    return cb()
  }
  var regEx = new RegExp(
    '^\\s?' + subcategory.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '\\s?$',
    'i',
  )
  BusinessSubCategoriesModel.findOneAndUpdate(
    { name: regEx, category: categoryId },
    {
      name: subcategory,
      category: categoryId,
      status: true,
    },
    { upsert: true, new: true },
    cb,
  )
  // async.waterfall(
  //   [
  //     function(cb){
  //       BusinessCategoriesModel.findOne({ _id: categoryId }, cb);
  //     },
  //     function(category, cb){
  //       if(!category) {
  //         return cb("Category Not Found");
  //       }
  //       var isDublicate = _.some(category.subcategories,
  //         function(subcat){
  //           var regEx = new RegExp("^\\s?" + subcategory + "\\s?$", "i");
  //           return regEx.test(subcat.name);
  //         }
  //       );
  //       if(isDublicate) {
  //         console.log("The subcategory ", subcategory, " is already exists");
  //         return next();
  //       }
  //       BusinessCategoriesModel.findOneAndUpdate(
  //         { _id: categoryId },
  //         { $push: { subcategories: { name: subcategory } } },
  //         { new: true },
  //         cb
  //       );
  //     }
  //   ],
  //   next
  // );
}

var addService = function (
  service,
  categoryId,
  subcategoryId,
  serviceGroupId,
  cb,
) {
  service = service.trim()
  if (!service) {
    return cb()
  }
  var regEx = new RegExp(
    '^\\s?' + service.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '\\s?$',
    'i',
  )
  BusinessServicesModel.findOneAndUpdate(
    { name: regEx, category: categoryId, subcategory: subcategoryId },
    {
      name: service,
      category: categoryId,
      subcategory: subcategoryId,
      service_group: serviceGroupId,
      status: true,
    },
    { upsert: true, new: true },
    cb,
  )
}

var mapServiceToServiceGroup = function (services, serviceGroupId, cb) {
  async.waterfall(
    [
      function (cb) {
        BusinessServicesModel.find({ name: { $in: services } }, { _id: 1 }, cb)
      },
      function (serviceList, cb) {
        let serviceIds = _.map(serviceList, '_id')
        BusinessServiceGroupsModel.updateOne(
          { _id: serviceGroupId },
          {
            $addToSet: { services: serviceIds },
          },
          cb,
        )
      },
    ],
    cb,
  )
}

// var mapServiceToServiceGroup = function (service, serviceGroupId, cb) {
//   service = service.trim();
//   if(!service){
//     return cb();
//   }
//   var regEx = new RegExp("^\\s?" + service.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + "\\s?$", "i");
//   BusinessServicesModel.updateOne(
//     {name: regEx},
//     {
//       service_group: serviceGroupId,
//     },
//     cb
//   );
// };

var addConditionTreated = function (
  conditionTreated,
  categoryId,
  subcategoryId,
  cb,
) {
  conditionTreated = conditionTreated.trim()
  if (!conditionTreated) {
    return cb()
  }
  var regEx = new RegExp(
    '^\\s?' +
    conditionTreated.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') +
    '\\s?$',
    'i',
  )
  BusinessConditionsTreatedModel.findOneAndUpdate(
    { name: regEx, category: categoryId, subcategory: subcategoryId },
    {
      name: conditionTreated,
      category: categoryId,
      subcategory: subcategoryId,
      status: true,
    },
    { upsert: true, new: true },
    cb,
  )
}

const FollowerFollowingUserList = async (req, res) => {
  try {
    const { userSlug } = req?.query
    const name = req.query?.name || 'followers'
    let userDetails = await new Promise((resolve, reject) => {
      request.get(
        {
          url: `${BB_API_URL}/api/user/${userSlug}/mutual-followers/?name=${name}`
        },
        (err, httpResponse, data) => {
          console.log('err :>> ', err);
          if (err) {
            return reject(err)
          }
          resolve(data)
        },
      )
    })
    userDetails = JSON.parse(userDetails)
    if (!userDetails?.users) {
      return res.status(500).json({ error: userDetails })
    }

    const emails = []
    userDetails?.users?.forEach((data) => {
      emails.push(data.email)
    })
    const userData = await Provider.find(
      { email: { $in: emails }, is_deleted: false },
      { _id: 1, email: 1, business_name: 1, name: 1 },
    )
    const data = userDetails?.users?.map((data) => {
      const record = userData?.find((details) => details.email === data.email)
      data._id = record?._id
      data.business_name = record?.business_name || record?.name
      return data
    })
    return res.status(200).json({ message: 'Success', data })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

exports.api = {
  addIndustry: addIndustry,
  addCategory: addCategory,
  addSubCategory: addSubCategory,
  addServiceGroup: addServiceGroup,
  addService: addService,
  addConditionTreated: addConditionTreated,
  mapServiceToServiceGroup: mapServiceToServiceGroup,
  FollowerFollowingUserList,
}
