const mongoose = require('mongoose');

// כתובת, משותפת למשתמש ולאירוע
const addressSchema = new mongoose.Schema({
  city: { type: String, trim: true },
  street_Name: { type: String, trim: true },
  street_Num: { type: String },
  appartment_Num: { type: String },
  appartment_Floor: { type: String }
}, { _id: false });

const userSchema = new mongoose.Schema({
  user_id: { type: String, required: true, trim: true },          // תעודת זהות, כמו בטופס ההרשמה
  user_firstName: { type: String, required: true, trim: true },
  user_lastName: { type: String, required: true, trim: true },
  user_email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  user_password: { type: String, required: true, select: false }, // לא חוזרת בשאילתות רגילות
  user_birthdate: { type: Date, required: true },
  user_phoneNumber: { type: String, required: true },
  user_image: { type: String },
  user_address: addressSchema,
  user_allergies: { type: String },
  user_kosher: { type: String },
  user_about: { type: String }
}, { timestamps: true });

// אף פעם לא מחזירים סיסמה ללקוח
userSchema.set('toJSON', {
  transform: (doc, ret) => { delete ret.user_password; delete ret.__v; return ret; }
});

module.exports = mongoose.model('User', userSchema);
module.exports.addressSchema = addressSchema;
