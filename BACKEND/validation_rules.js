var rules = {};

// user registration from the registration form

rules.login = {
    mobileNo: 'required',
    password: 'required',
    deviceToken: 'required'
};

rules.signup = {
    mobileNo: 'required'
};
rules.createDriver = {
    full_name: 'required'
};

rules.verify_otp = {
    mobileNo: 'required',
    otp: 'required',
    userId: 'required'
};

rules.validate_account = {
    adharNumber: 'required',
    emiAmount: 'required',
    userId: 'required'
};

rules.add_password = {
    password: 'required',
    userId: 'required'
};

rules.resend_otp = {
    mobileNo: 'required'
};

rules.verify_change_password = {
    oldPassword: 'required',
    password: 'required'
};

rules.add_new_password = {
    password: "required"
};

rules.change_password = {
    password: "required"
};

rules.updateFCM = {
    deviceToken: 'required'
};

rules.edit_profile = {
    applicantFName: 'required',
    applicantMName: 'required',
    homeAddress: 'required'
};

rules.add_faq = {
    question_en: 'required',
    question_ar: 'required',
    answer_en: 'required',
    answer_en: 'required'
}


module.exports.rules = rules;