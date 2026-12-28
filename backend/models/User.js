const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    university: {
      type: String,
      trim: true,
      maxlength: [120, 'University name cannot exceed 120 characters'],
      default: '',
    },
    major: {
      type: String,
      trim: true,
      maxlength: [120, 'Major cannot exceed 120 characters'],
      default: '',
    },
    graduationYear: {
      type: Number,
      min: [2000, 'Enter a valid graduation year'],
      max: [2040, 'Enter a valid graduation year'],
      default: null,
    },
    targetRole: {
      type: String,
      trim: true,
      maxlength: [120, 'Target role cannot exceed 120 characters'],
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [30, 'Phone number cannot exceed 30 characters'],
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
      default: '',
    },
    portfolioUrl: {
      type: String,
      trim: true,
      maxlength: [300, 'URL cannot exceed 300 characters'],
      validate: [isValidHttpUrl, 'Portfolio URL must start with http:// or https://'],
      default: '',
    },
    linkedinUrl: {
      type: String,
      trim: true,
      maxlength: [300, 'URL cannot exceed 300 characters'],
      validate: [isValidHttpUrl, 'LinkedIn URL must start with http:// or https://'],
      default: '',
    },
    githubUrl: {
      type: String,
      trim: true,
      maxlength: [300, 'URL cannot exceed 300 characters'],
      validate: [isValidHttpUrl, 'GitHub URL must start with http:// or https://'],
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
