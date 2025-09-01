const async = require('async');
var formidable = require('formidable');
const commonConfig = require('../config/common');
const { CampaignModel, CampaignStatsModel } = require('../models/Campaign.js');
const { AddimgeModel } = require('../models/Addimage.js');
const { Gallery } = require('../models/Gallery.js');
var dummyCampaign = {
	status: 1,
	prem: false,
	name: "Simulated Gallery Campaign",
	clks: 50,
	views: 200,
	contents: [],
	st_dt: new Date().toISOString(),
	end_dt: new Date()
}

function renderads(req, res, next) {
	return res.render('adsimage/adimage');
}



function listAddManagenet(req, res, next) {
	console.log("this adding dummy data  ");

	const dummyData = [
		{
			user: '62b00d1e4633a22e92dfebf0',
			pros: '62b00d1e4633a22e92dfebf0',
			image: "5c3f05d7f3719d1d14ebef90",
			story: 'This is a great experience!',
			story_title: 'Amazing Adventure',
			slot: 1,
			user_name: 'John',
			pros_name: 'Alice',
			zip_code: '12345',
			views: 100,
			clicks: 10,
		},
		{
			user: '62b00d1c4633a22e92dfea6f',
			pros: '62b00d1c4633a22e92dfea6f',
			image: "5c3f05d7f3719d1d14ebef90",
			story: 'Unforgettable moments!',
			story_title: 'Incredible Journey',
			slot: 2,
			user_name: 'Mary',
			pros_name: 'Bob',
			zip_code: '67890',
			views: 50,
			clicks: 5,
		},
		// Add more dummy data objects here
	];

	// Insert the dummy data into the database
	AddimgeModel.insertMany(dummyData, function (err, data) {
		if (err) {
			console.log(err);
			return res.status(HttpStatus.NOT_FOUND).json({ status: 'error', message: "Something went wrong." })
		}
		// return res.render('campaigns/edit', { data: data });
		console.log('data: ', data);
		return res.status(200).json({ status: 'true', message: "data is inseted", data: data });
	})



}
function listAds(req, res, next) {
	
	var searchString = req.query.search.value;
	const username = req.query.username;
	const pros = req.query.pros;
	const story_title = req.query.story_title;
	const conditions = {};

	if (username && username !== "0") {
		conditions.user_name = username;
	}
	if (pros && pros !== "0") {
		conditions.pros_name = pros;
	}
	if (story_title && story_title !== "0") {
		conditions.story_title = story_title;
	}

	if (searchString != undefined && searchString != '') {
		searchString = searchString.replace('+', '')
		searchString = searchString.replace(/[()]/g, '')
	
		conditions['$or'] = [
			{
				user_name: {
				$regex: searchString,
				$options: 'i',
			  },
			},
			{
				pros_name: {
				$regex: searchString,
				$options: 'i',
			  },
			},
			{
				story_title: {
				$regex: searchString,
				$options: 'i',
			  },
			},
			{
				zip_code: {
				$regex: searchString,
				$options: 'i',
			  },
			},
			{
				story: {
				$regex: searchString,
				$options: 'i',
			  },
			},
		  ]
	
	 
	  }


	console.log('result: ', conditions);

	var total = 0;
	var response = {};
	response.draw = 0;
	if (req.draw !=undefined) {
		response.draw = parseInt(req.query.draw) + 1;
	}
	response.recordsTotal= total;
	response.recordsFiltered= total;
	response.pros= pros;
	response.story_title= story_title;
	response.username= username;
 	response.data	= new Array();
	
	var matchCond = {
		$match : conditions
	};

	var skip = parseInt(req.query.start)
	var limit = parseInt(limit) || 30
	var queryAggregate = [
		matchCond
	  ]

	async.waterfall([
		function (callback){
			AddimgeModel.aggregate(queryAggregate).cursor({}).exec()
			.on('data', record => {
				if(typeof record != "undefined" && record){
					total = record.length;
					response.recordsTotal += 1;
					response.recordsFiltered += 1;
				}
			})
			.on('end', () => callback(null, total));
		},
		function (totalCampigns, callback){
			let usernamesList =  AddimgeModel.find({}).distinct("user_name").then((ans) => {
 
				response.usernamesList=ans;
				callback(null, ans);
			})
			
		},
		function (totalCampigns, callback){
			let prosList =  AddimgeModel.find({}).distinct("pros_name").then((ans) => {
 
				response.prosList=ans;
				callback(null, ans);
			})
			
		},
		function (totalCampigns, callback){
			let storyList =  AddimgeModel.find({}).distinct("story_title").then((ans) => {
 
				response.storyList=ans;
				callback(null, ans);
			})
			
		},
		function (totalCampigns, callback){
		 

	AddimgeModel.find(conditions,{},{ limit: limit, skip: skip},function (err, data) {
		if (err) {
			console.log(err);
			return res.status(HttpStatus.NOT_FOUND).json({ status: 'error', message: "Something went wrong." })
		}
		delete data.user;
		delete data.pros;

		const transformedData = data.map(item => {
			return {
				created_at: FUNC.date_formate(item.updated),
				user_name: item.user_name,
				pros_name: item.pros_name,
				image: item.image,
				story: item.story,
				story_title: item.story_title,
				slot: item.slot,
				zip_code: item.zip_code,
				views: item.views,
				clicks: item.clicks,
			};
		});
		//console.log('transformedData: ', transformedData);

		response.data=transformedData;
		callback(null,response);
		// return res.render('campaigns/adimages', { data: data });
		
	})

	}
	], function(err,response) {
		//console.log(err);
		res.json(JSON.parse(JSON.stringify(response)))
 	})


}

function exportAdsCsv(req, res, next) {
	var searchString = req.query?.search?.value;
  
	const conditions = {};
  
	if (searchString != undefined && searchString != "") {
	  searchString = searchString.replace("+", "");
	  searchString = searchString.replace(/[()]/g, "");
  
	  conditions["$or"] = [
		{
		  user_name: {
			$regex: searchString,
			$options: "i",
		  },
		},
		{
		  pros_name: {
			$regex: searchString,
			$options: "i",
		  },
		},
		{
		  story_title: {
			$regex: searchString,
			$options: "i",
		  },
		},
		{
		  zip_code: {
			$regex: searchString,
			$options: "i",
		  },
		},
		{
		  story: {
			$regex: searchString,
			$options: "i",
		  },
		},
	  ];
	}
  
	var response = {};
	response.data = new Array();
  
	async.waterfall(
	  [
		function (callback) {
		  AddimgeModel.find(
			conditions,
			{},
			{
			  /**limit: limit, skip: skip */
			},
			function (err, data) {
			  if (err) {
				console.log(err);
				return res
				  .status(HttpStatus.NOT_FOUND)
				  .json({ status: "error", message: "Something went wrong." });
			  }
			  delete data.user;
			  delete data.pros;
  
			  const transformedData = data.map((item) => {
				return {
				  created_at: FUNC.date_formate(item.updated),
				  user_name: item.user_name,
				  pros_name: item.pros_name,
				  image: item.image,
				  story: item.story,
				  story_title: item.story_title,
				  slot: item.slot,
				  zip_code: item.zip_code,
				  views: item.views,
				  clicks: item.clicks,
				};
			  });
			  // console.log('transformedData: ', transformedData);
  
			  response.data = transformedData;
			  callback(null, response);
			  // return res.render('campaigns/adimages', { data: data });
			}
		  );
		},
	  ],
	  function (err, response) {
		//console.log(err);
		// res.json(JSON.parse(JSON.stringify(response)))
		const data = JSON.parse(JSON.stringify(response.data));
		console.log("data", data);
		const transformedData = [];
		transformedData.push([
		  "created_at",
		  "user_name",
		  "pros_name",
		  "image",
		  "story",
		  "story_title",
		  "slot",
		  "zip_code",
		  "views",
		  "clicks",
		]);
  
		data.forEach((item) => {
		  transformedData.push([
			FUNC.date_formate(item.updated),
			item.user_name,
			item.pros_name,
			item.image,
			item.story,
			item.story_title,
			item.slot,
			item.zip_code,
			item.views,
			item.clicks,
		  ]);
		});
		var fileName = "Ads_" + new Date().getTime() + ".csv";
		res.setHeader(
		  "Content-Disposition",
		  "attachment; filename=" + fileName + ""
		);
		res.setHeader("Content-Type", "text/csv");
  
		csv
		  .writeToStream(
			res,
			/** fs.createWriteStream(process.env.DOWNLOADS + fileName) */ transformedData,
			{ headers: true }
		  )
		  .on("finish", function () {
			//   var file = process.env.DOWNLOADS + fileName;
			//   res.download(file);
			console.log("CSV file sent successfully.");
		  })
		  .on("error", () => {
			console.error("Error writing CSV file to response:", err);
			res.status(500).send("Error generating CSV file.");
		  });
	  }
	);
  }

function remove(req, res, next) {
	AddimgeModel.deleteMany({}, function (err, data) {
		if (err) {
			console.log(err);
			return res.status(HttpStatus.NOT_FOUND).json({ status: 'error', message: "Something went wrong." })
		}
		// return res.render('campaigns/edit', { data: data });
		// console.log('data: ', data);
		return res.redirect('/adsimage/ads-list');
		 
		// return res.status(200).json({ status: 'true', message: "data is inseted", data: data });
	})


}


exports.AdsImage = {

	listAddManagenet: listAddManagenet,
	listAds: listAds,
	remove: remove,
	renderads: renderads,
	exportAdsCsv,exportAdsCsv,
}
