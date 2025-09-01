var async = require("async");
var {BusinessCategoriesModel, BusinessServicesModel, BusinessModel} = require("../models/Business");
var {User} = require("../models/User");

// var rawData = {
// 	"Antiaging treatments": ["Sea C Spa Treatment", "Botinol", "Collagen 90-II", "Electro Ionization"],
// 	"Beauty & Anti-aging":[ "Sclerotherapy (veins)"],
// 	"Body sculpting": [ "Emsculpt"],
// 	"Body Shaping": [ "Fat reduction", "Face Shaping"],
// 	"Dental": [ "Teeth Whitening", "Fixes to tooth defects"],
// 	"Facial treatments": [ "Acne",  "Botox",  "Facials",  "Microdermabrasion",  "NuFace",  "Peels",  "Hydrafacials",  "Cryotherapy",  "Laser Facials",  "24k Gold Whitening ",  "Milk Peel",  "Micro-Dermabrasion",  "Derma Roller",  "Freckle Bleaching",  "Lip Plumping",  "Laser Facial",  "Hydrafacial",  "Kybella"],
// 	"Hair care": [ "Blowouts", "Braids", "Color & Highlights", "Haircuts & Styling", "Perm & Straightening", "Conditioning", "Hair extensions", "Highlights, Lowlights", "Special occasion", "Hair treatments", "Updo", "Keratin", "Drybar", "Blowout", "Hair restoration"],
// 	"Hair removal": [ "Electrolysis", "Hair bleaching", "Laser hair removal", "Shaving", "Sugaring", "Threading", "Body Waxing", "Face Waxing", "Brazilian Bikini Wax", "Laser Hair Removal", "Sugaring"],
// 	"Makeup, lashes, brows": [ "Event Makeup", "Wedding Specials", "Eye Rejuvenating Treatment", "Eye and Lip Contour Treatment", "Eyelash Perm", "Eyelash Extension", "Eyebrow and Lash Tint", "Eyebrow Shaping", "Makeup application", "Bridal", "Eyelash extensions", "Latisse", "Microblading", "Permanent makeup", "Semi-permanent makeup", "Threading", "Lashlifts", "Brow Lamination", "Eyebrow shaping", "Lash Tint", "Eyebrow Shaping", "Permanent Makeup", "Eyebrow Tattoo", "Lash Extension", "Eyebrow Dye / Tint", "Lash Lift"],
// 	"Massage": [ "Swedish Massage", "Chair Massage", "Foot Massage"],
// 	"Med spa": [ "Acne", "Body contouring", "Botox", "Jeuveau", "Chemical peel", "Dermabrasion", "Microdermabrasion", "Dermal fillers", "Dermaplaning", "Face lift", "Hair removal", "Hair replacement", "Juvederm", "Laser hair removal", "Light therapy", "Liposuction", "Microblading", "NuFace", "Permanent makeup", "Rejuvenation", "Scar removal", "Skin tightening", "Sclerotherapy", "Sugaring", "Coolsculpting", "Fillers"],
// 	"Nails": [ "Gel", "Pedicure", "Manicure", "Acrylic Nail", "Paraffin Dip for Hands and Feet", "Nail Art"],
// 	"Sexual": [ "Vaginal Steaming"],
// 	"Skin Care":[ "Body Scrub/Body Wraps", "Tanning Bed", "Microdermabrasion", "Spray Tan", "Chemical Peel", "Tattoo Removal", "Dermaplaning", "Ultherapy", "Collagen", "Microneedling"],
// 	"Tanning": [ "Organic", "Spray tan", "Sunless bed", "Tattoo / piercing", "Body", "Body art", "Consultation", "Ear", "Henna", "Removal"],
// 	"Plastic surgery": [ "Breast Augmentation", "Liposuction Services", "Abdominoplasty", "Eye-Lid Surgery", "Rhinoplasty", "Botulinum toxin", "Forehead lift", "Otoplasty", "Hair transplantation", "Belt lipectomy", "Breast surgery", "Brachioplasty", "Labiaplasty", "Dermabrasion", "Microsurgery", "Tissue expansion", "Jaw reduction", "Vaginoplasty"],
// 	"Body treatments": [ "Body wraps", "Cellulite", "Detox", "Exfoliation", "Mud", "Scrubs"],
// 	"Nutritionist": [ "Allergens", "Digestive health", "Gain muscle", "Healthy eating", "Prenatal", "Sports", "Weight loss", "Nutrition counseling", "Planning food programs", "Planning nutrition programs", "Promoting healthy eating habits", "Large-scale meal planning", "Performing nutrition screenings", "Allergy services"],
// 	"DNA & Genetic Test Kit Companies": [ "DNA reports to guide nutrition and fitness"],
// 	"Weight Loss Pros": [ "Fitness", "Nutrition", "Diet plans"],
// 	"Interval training": [ "AMRAP (As many reps as possible)", "Bodyweight", "Drumming", "HIIT (High-intensity interval training)", "Kettlebell", "Lower body", "Plyometrics", "Tabata", "TRX (Total Resistance eXercise)", "Upper body"],
// 	"Martial arts": [ "Grappling", "Judo", "Jiu jitsu", "Karate", "Kids", "Krav Maga", "Kung fu", "MMA (Mixed Martial Arts)", "Self defense", "Tai chi", "Tricking", "Wrestling"],
// 	"Outdoor": [ "Boot camp", "Circuit training", "Interval training", "Prenatal", "Rock climbing", "Running", "Tai chi", "Yoga"],
// 	"Personal training": [ "Bodybuilding", "Developmental", "Holistic", "Nutrition", "Prenatal", "Small Group"],
// 	"Pilates": [ "Contemporary Pilates", "Equipment", "Lagree", "Mat", "Piyo", "Prenatal", "Reformer", "Yogalates"],
// 	"Pole fitness":[],
// 	"Rock climbing": [ "Fundamentals", "Hangboarding", "Kids", "Outdoor", "General"],
// 	"Sports": [ "Archery", "Conditioning", "Fencing", "Kids", "Performance training", "Rowing", "Running", "Swim", "Tennis", "Wrestling"],
// 	"Weight training": [ "Arms", "Bodybuilding", "Butt / legs", "Chest / back / shoulders", "Competition", "Core", "Full body", "Power lifting"],
// 	"Aerial": [ "Acrobatics", "Hammock", "Lycra", "Silks", "Yoga"],
// 	"Bootcamp": [ "AMRAP (As many reps as possible)", "Bodyweight", "Equipment based", "HIIT (High-intensity interval training)", "Military style", "Outdoor", "TRX (Total body resistance exercise)"],
// 	"Boxing / kickboxing": [ "Boxing", "Fundamentals", "Kickboxing", "Power boxing", "Power kickboxing", "Sparring", "Wrestling"],
// 	"Circuit training": [ "Bodyweight", "Core", "Full body", "HIIT (High-intensity interval training)", "Kettlebell", "Lower body", "Plyometrics", "Prenatal", "TRX (Total body resistance exercise)", "Upper body"],
// 	"Crossfit": [ "Competition", "Fundamentals", "Olympic lifting", "Open gym", "WOD (Workout of the day)"],
// 	"Cycling": [ "Outdoor", "Rhythm cycling"],
// 	"Gymnastics": [ "Competitive", "Trampoline", "Tricking", "Tumbling"],
// 	"Gym classes": [ "Aquatics", "Barre", "Boot camp", "Cardio", "Circuit training", "Core", "Cycling / Spin", "Full body", "Hooping", "Interval training", "Lower body", "Open gym", "Pilates", "Step", "Upper body", "Weight training", "Yoga", "Zumba"],
// 	"Meditation": [ "Guided visualization", "HRM (Heart Rhythm Meditation)", "Kundalini", "Mindfulness", "Qigong", "Transcendental", "Yoga", "Zazen"],
// 	"Tai chi": [ "Chen", "Combination", "Hao", "Outdoor", "Wang", "Wu"],
// 	"Yoga": [ "Anusara", "Ashtanga", "Bikram", "Butti", "Hatha", "Heated", "Iyengar", "Jivamukti", "Kids", "Kundalini", "Piyo", "Power / Vinyasa", "Prenatal", "Restorative", "Triyoga", "Yin / Yang", "Yoga sculpt"],
// 	"Barre": [ "Barre yoga", "Cardio Barre", "Fundamentals", "Prenatal"],
// 	"Dance": [ "Ballet", "Ballroom", "Belly dance", "Contemporary", "Drumming", "Hip hop", "Hooping", "Hula", "Jazzercise", "Kids", "Line dancing", "Pole fitness", "Salsa", "Swing", "Tango", "Zumba"],
// 	"Alternative Medicine":[ "Acupuncture", "Homeopathy", "Ayurveda", "Native American healing practices", "Tibetan medicine", "Traditional Chinese medicine"],
// 	"Mind-body techniques":[ "Hypnotherapy", "Music therapy", "Art therapy", "Meditation", "Guided imagery", "Humor therapy", "Biofeedback", "Dance therapy", "Prayer therapy", "Yoga"],
// 	"Biologically based therapies":[ "Diet", "Dietary supplements", "Megavitamins", "Herbal products"],
// 	"Energy therapies":[ "Qi gong", "Reiki", "Prana", "Therapeutic touch"],
// 	"Manipulative and body-based therapies":[ "Acupressure", "Trager approach", "Chiropractic", "Osteopathy", "Alexander Technique", "Reflexology", "Therapeutic touch", "Feldenkrais Method", "Massage therapy", "Rolfing"],
// 	"Acupuncture":[ "Acupressure", "Cupping", "Electro", "Gua Sha", "Herbal", "Moxibustion", "Prenatal"],
// 	"Physical therapy":[ "Cardiovascular / pulmonary", "Geriatric", "Injury", "Neurological", "Orthopedic", "Pediatric", "Strength"],
// 	"Coaching / healing":[ "Colonic", "Electrotherapy", "Life", "Nutrition", "PRP (Platelet rich plasma therapy)", "Reiki", "Rejuvenation", "Holistic healing"],
// 	"Reflexology":[ "Ear", "Foot", "Hand", "Meridian", "Standard", "Vertical", "Zone"],
// 	"Chiropractor":[ "Adjustment", "Injury", "Kids", "Laser therapy", "Massage", "Prenatal", "Sports"],
// 	"Water therapy":[ "Colonic", "Hot spring", "Milk bath", "Mineral", "Mud bath", "Muscle relief soak", "Stress relief"],
// 	"Heat therapy":[ "Electrotherapy", "Infrared", "Moxibustion", "Sauna", "Steam", "Sweat / detoxification"],
// 	"Cryotherapy":[ "Cryotherapy"],
// 	"Massage":[ "Aromatherapy", "Couples", "Cranial sacral", "Deep tissue", "Hot stone", "Prenatal", "Reflexology", "Relaxation", "Shiatsu", "Sports", "Swedish", "Thai"],
// 	"Naturopathic medicine":[ "Acupressure", "Acupuncture", "Aromatherapy", "Ayurveda", "Homeopathy", "Mud therapy", "Nutrition", "Reflexology"]
// };

var rawData = {
	"Addiction Therapists": {services: [], subcategories: []},
	"Aesthetician": {services: [], subcategories: []},
	"Allergist": {services: [], subcategories: []},
	"Alternative medical systems": {services: [], subcategories: []},
	"Anxiety Therapists": {services: [], subcategories: []},
	"Bariatric Physicians": {services: [], subcategories: []},
	"Bariatric surgeons": {services: [], subcategories: []},
	"Beauticians, Cosmetologists": {services: [], subcategories: []},
	"Beauty therapist": {services: [], subcategories: []},
	"Biologically-based therapies": {services: [], subcategories: []},
	"Boutique sports clubs": {services: [], subcategories: []},
	"Child Psychologist Therapists": {services: [], subcategories: []},
	"Clinical Social Work/Therapist": {services: [], subcategories: []},
	"Cosmetic Surgeon": {services: [], subcategories: []},
	"Counselors": {services: [], subcategories: []},
	// "Custom, low protein, high fat diets based on ketosis": {services: [], subcategories: []},
	"Depression Therapists": {services: [], subcategories: []},
	"Dermal clinician/therapist": {services: [], subcategories: []},
	"Diet plans, Weight loss plans": {services: [], subcategories: []},
	"Dietitian": {subcategories: [
		"Registered dietitians",
		"Clinical dietitians",
		"Community dietitians",
		"Management dietitians",
		"Consultant dietitians"
	], services: []},
	"DNA, Genetics toolkit companies": {services: [], subcategories: []},
	"DNA, Genetics, custom Diet plans": {services: [], subcategories: []},
	"Energy therapies": {services: [], subcategories: []},
	"Esthetician": {services: [], subcategories: []},
	"Family Counseling Therapists": {services: [], subcategories: []},
	"Fashion designer": {services: [], subcategories: []},
	"Grief counselors": {services: [], subcategories: []},
	"Grief Therapists": {services: [], subcategories: []},
	"Hair Loss specialist": {services: [], subcategories: []},
	"Hairdresser, Hair Stylist": {services: [], subcategories: []},
	"Health Coach": {services: [], subcategories: []},
	"Home fitness devices": {subcategories: ["Find categories for companies like Peloton, Mirror, etc."], services: []},
	"Image Consultant, Stylist": {services: [], subcategories: []},
	"Life coach": {services: [], subcategories: []},
	"Low carb diets and nutrition": {services: [], subcategories: []},
	"Makeup artist": {services: [], subcategories: []},
	"Manipulative and body-based therapies": {services: [], subcategories: []},
	"Manipulative therapists": {services: [], subcategories: []},
	"Marriage Counseling Therapists": {services: [], subcategories: []},
	"Medspas": {services: [], subcategories: []},
	"Mind-body techniques": {services: [], subcategories: []},
	"Modeling": {services: [], subcategories: []},
	"Naturopaths": {services: [], subcategories: []},
	"Nutritionist": {subcategories: [
		"Certified nutritionist",
		"Certified clinical nutritionist",
		"Holistic nutritionist",
		"Certified health coach",
		"Certified nutrition consultant",
		"Clinical nutritionist",
		"Public health nutritionist",
		"Management nutritionist",
		"Nutritional consultant",
		"Sports nutritionist",
		"Animal nutrition", 
		"Hospital Nutritionist",
		"Academic Nutritionist",
		"Independent Practice Nutritionist",
		"Staff Nutritionists (Corporations)",
		"Government Agency Nutritionist",
		"Nursing Home Nutritionist"
	], services: []},
	"Orthopedic Specialists": {services: [], subcategories: []},
	"Private Cosmetic Dentist": {services: [], subcategories: []},
	"Psychiatrists": {subcategories: ["Geriatric psychiatrists"], services: []},
	"Psychologists": {services: [], subcategories: []},
	"Salons, spas": {services: [], subcategories: []},
	"Skincare specialist": {services: [], subcategories: []},
	"Spas": {subcategories: ["Holistic healing"], services: []},
	"Sports Medicine Doctors": {services: [], subcategories: []},
	"Therapists": {services: [], subcategories: []},
	"Training, counseling services": {services: [], subcategories: []},
	"Trauma Therapists": {services: [], subcategories: []},
	"Wellness coach": {services: [], subcategories: []}
};

//additional to mental health data import
rawData["Addiction"] = {services: [], subcategories: []}
rawData["Arts Therapy"] = {services: [], subcategories: []}
rawData["Family and marriage counselor"] = {services: [], subcategories: []}
rawData["Mental health counselor"] = {services: [], subcategories: ["Mindfulness", "Counseling", "Naturopathic Mental Health"]}
rawData["Psychiatric nurse"] = {services: [], subcategories: []}
rawData["Psychiatrist"] = {services: [], subcategories: []}
rawData["Psychoanalyst"] = {services: [], subcategories: []}
rawData["Psychologist"] = {services: [], subcategories: []}
rawData["Psychotherapist"] = {services: [], subcategories: []}
rawData["Psychotherapy"] = {services: [], subcategories: []}
rawData["Religious counselor"] = {services: [], subcategories: []}
rawData["Social worker"] = {services: [], subcategories: []}
rawData["Therapist"] = {services: [], subcategories: ["Marriage & Family Therapist"]}


module.exports = function () { 
	setTimeout(importProcessStart, 10000);
}
function importProcessStart() { 
	var updateCatBusinesses = true;
	var counts = {catTtl: 0, catNew:0, srvcTtl: 0, srvcNew: 0}; 
	var categoriesNames = Object.keys(rawData); 
	var categories = [];
	async.eachSeries(categoriesNames, function (category, nextCategory) {
		counts.catTtl++;
		async.waterfall([function (cb) {
			// get user details for reference
			User.findOne({is_deleted: false, role: "access"}, function (err, user) {
				if (err) {
					console.log("user id fetch error");
					return cb(err);
				}
				cb(null, user);
			});
		}, function (user, cb) {
			// insert all services under one category
			var services = rawData[category].services, serviceIds = [];
			async.eachSeries(services, function (service, nextService) {
				counts.srvcTtl++;
				BusinessServicesModel.findOne({name: service, status: true}, function (err, serviceData) {
					if (err) {
						console.log("Error: Service fetch", err);
						return nextService();
					}
					else if(serviceData) {
						serviceIds.push(serviceData._id);
						nextService();
					}
					else {
						var newService = new BusinessServicesModel({name: service, created_by: user._id});
						newService.save(function (err, serviceData) {
							if (err) {
								console.log("Error: Service add", err);
								return nextService();
							}
							counts.srvcNew++;
							serviceIds.push(serviceData._id);
							nextService();
						});
					}
				})
			}, function (err) {
				cb(null, user, serviceIds);
			});
		}, function (user, serviceIds, cb) {
			var subcategories = rawData[category].subcategories.map(function (x) {
				return {
					name: x,
					active: true
				}
			})
			// create/update category with services
			BusinessCategoriesModel.findOneAndUpdate({name: category, status: true}, {$addToSet: {services: {$each: serviceIds}, subcategories: {$each: subcategories}}, created_by: user._id}, {upsert: true, new: true}, function (err, categoryData) {
				if (err) {
					console.log("Error: category update", err);
					return cb(err);
				}
				categories.push(categoryData);
				counts.catNew++;
				cb();
			});
		}], function (err, results) {
			//call to next category
			nextCategory();
		});
	}, function (err) {
		console.log("Total categories count:", counts.catTtl, ", new categories:", counts.catNew, ", total services:", counts.srvcTtl, " and new services:", counts.srvcNew);
		if (!updateCatBusinesses) {
			console.log("Flag: not updating businesses", err);
			return;
		}
		BusinessModel.find(function (err, businesses) {
			if (err) {
				console.log("Error: fetch businesses", err);
				return;
			}
			var catIndex = 0;
			async.eachSeries(businesses, function (business, nextBusiness) {
				if (!categories[catIndex]) {
					catIndex = 0;
				}
				var categoryId = categories[catIndex]._id;
				BusinessModel.findOneAndUpdate({_id: business._id}, {category: categoryId}, function (err, bdata) {
					if (err) {
						console.log("Error: update business", err);
						return nextBusiness();
					}
					catIndex++;
					nextBusiness();
				})
			}, function (err) {
				console.log("All businesses are updated");
			});
		})
	});
}