var async = require("async");
var {Plan} = require("../models/Plan");

var plansData = [{
	name: "Basic",
	is_default: true,
	details: "Free plan with basic features",
	features: ['Feature 1', 'Feature 2', 'Feature 3', 'Feature 4', 'Feature 5', 'Feature 6'],
	price: 0,
	annualPrice: 0
}, {
	name: "Starter",
	details: "Starter plan with basic features and some add-ons",
	features: ['All basic plan features', 'Feature 11', 'Feature 12', 'Feature 13'],
	price: 49,
	annualPrice: 499
}, {
	name: "Silver",
	details: "Plan with specific features",
	features: ['All Starter plan features','Feature 21', 'Feature 22', 'Feature 23', 'Feature 24', 'Feature 25'],
	price: 99,
	annualPrice: 999
}, {
	name: "Gold",
	details: "Plan with all features and no limits",
	features: ['All Silver plan features', 'Feature 31', 'Feature 32', 'Feature 33', 'Feature 34', 'Feature 35', 'Feature 36'],
	price: 199,
	annualPrice: 1999
}]

function importPlans() {
	Plan.insertMany(plansData, function (err, plans) {
		if (err) {
			console.log("plans not imported", err);
		}
		else
			console.log("All plans imported");
	});
}

module.exports = function () {
	setTimeout(importPlans, 1000);
}