const { body, param, query } = require('express-validator');
const {
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  WORK_MODES,
  PRIORITIES,
} = require('../models/Application');

const isOptionalUrl = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage(`${field} must be a valid http:// or https:// URL`);

const ALLOWED_SORT_VALUES = ['newest', 'oldest', 'company', 'deadline', 'interview', 'updated'];

const registerValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .toLowerCase(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6, max: 100 })
    .withMessage('Password must be at least 6 characters'),
];

const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .toLowerCase(),
  body('password').notEmpty().withMessage('Password is required'),
];

const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('university')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 120 })
    .withMessage('University name cannot exceed 120 characters'),
  body('major')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 120 })
    .withMessage('Major cannot exceed 120 characters'),
  body('graduationYear')
    .optional({ values: 'falsy' })
    .isInt({ min: 2000, max: 2040 })
    .withMessage('Graduation year must be between 2000 and 2040')
    .toInt(),
  body('targetRole')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 120 })
    .withMessage('Target role cannot exceed 120 characters'),
  body('phone')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 30 })
    .withMessage('Phone number cannot exceed 30 characters'),
  body('location')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 120 })
    .withMessage('Location cannot exceed 120 characters'),
  isOptionalUrl('portfolioUrl'),
  isOptionalUrl('linkedinUrl'),
  isOptionalUrl('githubUrl'),
];

const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 6, max: 100 })
    .withMessage('New password must be at least 6 characters'),
];

const applicationBodyRules = (isUpdate = false) => [
  isUpdate
    ? body('company')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Company name cannot be empty')
        .isLength({ max: 120 })
        .withMessage('Company name cannot exceed 120 characters')
    : body('company')
        .trim()
        .notEmpty()
        .withMessage('Company name is required')
        .isLength({ max: 120 })
        .withMessage('Company name cannot exceed 120 characters'),
  isUpdate
    ? body('role')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Job title / role cannot be empty')
        .isLength({ max: 150 })
        .withMessage('Job title cannot exceed 150 characters')
    : body('role')
        .trim()
        .notEmpty()
        .withMessage('Job title / role is required')
        .isLength({ max: 150 })
        .withMessage('Job title cannot exceed 150 characters'),
  body('type')
    .optional()
    .isIn(APPLICATION_TYPES)
    .withMessage(`Type must be one of: ${APPLICATION_TYPES.join(', ')}`),
  body('status')
    .optional()
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}`),
  body('priority')
    .optional()
    .isIn(PRIORITIES)
    .withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
  body('workMode')
    .optional()
    .isIn(WORK_MODES)
    .withMessage(`Work mode must be one of: ${WORK_MODES.join(', ')}`),
  body('location')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 120 })
    .withMessage('Location cannot exceed 120 characters'),
  body('compensation')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 80 })
    .withMessage('Compensation cannot exceed 80 characters'),
  isOptionalUrl('applicationUrl'),
  body('appliedDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Applied date must be a valid date'),
  body('deadlineDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Deadline date must be a valid date'),
  body('interviewDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Interview date must be a valid date'),
  body('interviewTime')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 40 })
    .withMessage('Interview time cannot exceed 40 characters'),
  body('interviewNotes')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Interview notes cannot exceed 2000 characters'),
  body('contactName')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Contact name cannot exceed 100 characters'),
  body('contactEmail')
    .optional({ values: 'falsy' })
    .trim()
    .isEmail()
    .withMessage('Contact email must be a valid email address'),
  body('notes')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 3000 })
    .withMessage('Notes cannot exceed 3000 characters'),
];

const mongoIdValidator = [
  param('id').isMongoId().withMessage('Invalid application ID'),
];

const listApplicationsValidator = [
  query('search')
    .optional()
    .isString()
    .withMessage('Search query must be a string')
    .isLength({ max: 120 })
    .withMessage('Search query cannot exceed 120 characters'),
  query('status')
    .optional({ values: 'falsy' })
    .isIn([...APPLICATION_STATUSES, 'All'])
    .withMessage(`Status filter must be one of: All, ${APPLICATION_STATUSES.join(', ')}`),
  query('type')
    .optional({ values: 'falsy' })
    .isIn([...APPLICATION_TYPES, 'All'])
    .withMessage(`Type filter must be one of: All, ${APPLICATION_TYPES.join(', ')}`),
  query('priority')
    .optional({ values: 'falsy' })
    .isIn([...PRIORITIES, 'All'])
    .withMessage(`Priority filter must be one of: All, ${PRIORITIES.join(', ')}`),
  query('sort')
    .optional({ values: 'falsy' })
    .isIn(ALLOWED_SORT_VALUES)
    .withMessage(`Sort must be one of: ${ALLOWED_SORT_VALUES.join(', ')}`),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
];

const statusNoteValidator = body('statusNote')
  .optional({ values: 'null' })
  .isString()
  .withMessage('Status note must be a string')
  .trim()
  .isLength({ max: 300 })
  .withMessage('Status note cannot exceed 300 characters');

module.exports = {
  registerValidator,
  loginValidator,
  updateProfileValidator,
  changePasswordValidator,
  createApplicationValidator: applicationBodyRules(false),
  updateApplicationValidator: [...mongoIdValidator, ...applicationBodyRules(true), statusNoteValidator],
  mongoIdValidator,
  listApplicationsValidator,
};
