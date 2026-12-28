const mongoose = require('mongoose');

const APPLICATION_STATUSES = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];
const APPLICATION_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract'];
const WORK_MODES = ['Remote', 'Hybrid', 'Onsite'];
const PRIORITIES = ['Low', 'Medium', 'High'];

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const isValidOptionalEmail = (value) => !value || /^\S+@\S+\.\S+$/.test(value);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    role: {
      type: String,
      required: [true, 'Job title / role is required'],
      trim: true,
      maxlength: [150, 'Job title cannot exceed 150 characters'],
    },
    type: {
      type: String,
      enum: APPLICATION_TYPES,
      default: 'Internship',
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Applied',
      index: true,
    },
    priority: {
      type: String,
      enum: PRIORITIES,
      default: 'Medium',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
      default: '',
    },
    workMode: {
      type: String,
      enum: WORK_MODES,
      default: 'Remote',
    },
    compensation: {
      type: String,
      trim: true,
      maxlength: [80, 'Compensation text cannot exceed 80 characters'],
      default: '',
    },
    applicationUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Application URL cannot exceed 500 characters'],
      validate: [isValidHttpUrl, 'Application URL must start with http:// or https://'],
      default: '',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    deadlineDate: {
      type: Date,
      default: null,
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    interviewTime: {
      type: String,
      trim: true,
      maxlength: [40, 'Interview time cannot exceed 40 characters'],
      default: '',
    },
    interviewNotes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Interview notes cannot exceed 2000 characters'],
      default: '',
    },
    contactName: {
      type: String,
      trim: true,
      maxlength: [100, 'Contact name cannot exceed 100 characters'],
      default: '',
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [150, 'Contact email cannot exceed 150 characters'],
      validate: [isValidOptionalEmail, 'Contact email must be a valid email address'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [3000, 'Notes cannot exceed 3000 characters'],
      default: '',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

applicationSchema.index({ user: 1, status: 1, appliedDate: -1 });
applicationSchema.index({ user: 1, company: 'text', role: 'text', location: 'text' });

const Application = mongoose.model('Application', applicationSchema);

module.exports = {
  Application,
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  WORK_MODES,
  PRIORITIES,
};
