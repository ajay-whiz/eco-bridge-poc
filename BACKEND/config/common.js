/*
* common.js
*
* It will have common configurations around all environments. 
*
*/

module.exports = {
	issueType: ['block', 'unblock', 'spam', 'offensive', 'custom'],
	defaultMediabooks: ["Saved Items", "Uploaded Items"],
	defaultProMediabooks: ["Saved Items", "Uploaded Items", "Ad Images Manager","About Us"],
	defaultMediabooksAccess: ["access", "content_team"],
	listMediabooksPerPage: 20,
	searchMediabooksPerPage: 20,
	searchMediabookItemsPerPage: 20,
	listMediabookItemsPerPage: 40,
	MediabookObjectTypes: {
		'IMG': "Photo",
		'XP': "Experience",
		'ST': "Story",
		'CON': "Conversation",
		'PRO': "Provider"
	},
	mediabookUploadQuota: {
		provider: {
			limit: 50,
			// dailyLimit: 20,
			// uploadLimit: 5
		},
		user: {
			limit: 500,
			// dailyLimit: 20,
			// uploadLimit: 5
		}
	},
	UserDefaultFields: 'first_name last_name email picture status is_deleted role email_verify username',
	jobTypes: {
		PROFILE_PHOTO_WP_NODEBB_UPDATE: 'PROFILE_PHOTO_WP_NODEBB_UPDATE'
	},
	reviewKeywordsScores: {
		RKEY0: {
			score: 0.95,
			label: "Meaningful communication"
		},
		RKEY1: {
			score: 0.95,
			label: "Care & compassion"
		},
		RKEY2: {
			score: 0.95,
			label: "Establishes trust"
		},
		RKEY3: {
			score: 0.95,
			label: "Punctual, minimal waits"
		},
		RKEY4: {
			score: 0.95,
			label: "Knowledgeable"
		},
		RKEY5: {
			score: 0.95,
			label: "Followup care, attention"
		},
		RKEY6: {
			score: 0.95,
			label: "Explains service options"
		},
		RKEY7: {
			score: 0.95,
			label: "Office, staff & environment"
		},
		RKEY8: {
			score: 0.95,
			label: "Personal attention"
		},
		RKEY9: {
			score: 0.95,
			label: "General satisfaction"
		},
	}
}

module.exports.generateRoomId = (senderId, receiverId) => {
	if (mongoose.Types.ObjectId(senderId) >
		mongoose.Types.ObjectId(receiverId)) {
		return `chat_${senderId}_${receiverId}`;
	} else {
		return `chat_${receiverId}_${senderId}`;
	}
}
module.exports.staticObj = {}
