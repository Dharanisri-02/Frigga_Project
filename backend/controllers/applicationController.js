const mongoose = require('mongoose');
const { Application, APPLICATION_STATUSES } = require('../models/Application');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const ALLOWED_SORTS = {
  newest: { appliedDate: -1, createdAt: -1 },
  oldest: { appliedDate: 1, createdAt: 1 },
  company: { company: 1 },
  deadline: { deadlineDate: 1, appliedDate: -1 },
  interview: { interviewDate: 1, appliedDate: -1 },
  updated: { updatedAt: -1 },
};

// @desc    List applications with search, filtering, sorting & pagination
// @route   GET /api/applications
// @access  Private
const getApplications = asyncHandler(async (req, res) => {
  const {
    search = '',
    status,
    type,
    priority,
    sort = 'newest',
    page = 1,
    limit = 10,
  } = req.query;

  const filter = { user: req.user._id };

  if (status && status !== 'All') filter.status = status;
  if (type && type !== 'All') filter.type = type;
  if (priority && priority !== 'All') filter.priority = priority;

  const trimmedSearch = typeof search === 'string' ? search.trim() : '';
  if (trimmedSearch) {
    const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
    filter.$or = [{ company: regex }, { role: regex }, { location: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  let applications;
  let total;

  // Sort nullable dates with scheduled dates first and null dates last
  if (sort === 'deadline' || sort === 'interview') {
    const dateField = sort === 'deadline' ? 'deadlineDate' : 'interviewDate';
    const aggregateMatch = {
      ...filter,
      user: new mongoose.Types.ObjectId(req.user._id),
    };
    const [result] = await Application.aggregate([
      { $match: aggregateMatch },
      {
        $addFields: {
          hasSortDate: { $cond: [{ $ifNull: [`$${dateField}`, false] }, 0, 1] },
        },
      },
      { $sort: { hasSortDate: 1, [dateField]: 1, appliedDate: -1 } },
      {
        $facet: {
          data: [{ $skip: skip }, { $limit: limitNum }, { $project: { hasSortDate: 0, __v: 0 } }],
          meta: [{ $count: 'total' }],
        },
      },
    ]);
    applications = result?.data || [];
    total = result?.meta?.[0]?.total || 0;
  } else {
    const sortOrder = ALLOWED_SORTS[sort] || ALLOWED_SORTS.newest;
    [applications, total] = await Promise.all([
      Application.find(filter).sort(sortOrder).skip(skip).limit(limitNum).lean(),
      Application.countDocuments(filter),
    ]);
  }

  const totalPages = Math.max(1, Math.ceil(total / limitNum));

  res.status(200).json({
    success: true,
    data: applications,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  });
});

// @desc    Get single application by ID
// @route   GET /api/applications/:id
// @access  Private
const getApplicationById = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  res.status(200).json({
    success: true,
    data: application,
  });
});

// @desc    Create a new application
// @route   POST /api/applications
// @access  Private
const createApplication = asyncHandler(async (req, res) => {
  const initialStatus = req.body.status || 'Applied';
  const appliedDate = req.body.appliedDate || new Date();

  const payload = {
    user: req.user._id,
    company: req.body.company,
    role: req.body.role,
    type: req.body.type || 'Internship',
    status: initialStatus,
    priority: req.body.priority || 'Medium',
    location: req.body.location || '',
    workMode: req.body.workMode || 'Remote',
    compensation: req.body.compensation || '',
    applicationUrl: req.body.applicationUrl || '',
    appliedDate,
    deadlineDate: req.body.deadlineDate || null,
    interviewDate: req.body.interviewDate || null,
    interviewTime: req.body.interviewTime || '',
    interviewNotes: req.body.interviewNotes || '',
    contactName: req.body.contactName || '',
    contactEmail: req.body.contactEmail || '',
    notes: req.body.notes || '',
    statusHistory: [
      {
        status: initialStatus,
        changedAt: appliedDate,
        note: 'Application created',
      },
    ],
  };

  const application = await Application.create(payload);

  res.status(201).json({
    success: true,
    message: 'Application added successfully',
    data: application,
  });
});

// @desc    Update an existing application
// @route   PUT /api/applications/:id
// @access  Private
const updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  const allowedFields = [
    'company',
    'role',
    'type',
    'status',
    'priority',
    'location',
    'workMode',
    'compensation',
    'applicationUrl',
    'appliedDate',
    'deadlineDate',
    'interviewDate',
    'interviewTime',
    'interviewNotes',
    'contactName',
    'contactEmail',
    'notes',
  ];

  const previousStatus = application.status;

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      const value = req.body[field];
      if (field === 'appliedDate' && (value === '' || value === null)) {
        continue;
      }
      if (['deadlineDate', 'interviewDate'].includes(field) && value === '') {
        application[field] = null;
      } else {
        application[field] = value;
      }
    }
  }

  if (application.status !== previousStatus) {
    application.statusHistory.push({
      status: application.status,
      changedAt: new Date(),
      note: req.body.statusNote || `Status changed from ${previousStatus} to ${application.status}`,
    });
  }

  await application.save();

  res.status(200).json({
    success: true,
    message: 'Application updated successfully',
    data: application,
  });
});

// @desc    Delete an application
// @route   DELETE /api/applications/:id
// @access  Private
const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  res.status(200).json({
    success: true,
    message: 'Application deleted successfully',
    id: application._id,
  });
});

// @desc    Get dashboard analytics & summary stats
// @route   GET /api/applications/stats/dashboard
// @access  Private
const getDashboardStats = asyncHandler(async (req, res) => {
  const userObjectId = new mongoose.Types.ObjectId(req.user._id);
  const now = new Date();
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  const sixMonthsAgo = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));

  const upcomingInterviewFilter = {
    user: userObjectId,
    interviewDate: { $gte: startOfToday },
    status: { $ne: 'Rejected' },
  };

  const [
    statusCountsRaw,
    typeCountsRaw,
    monthlyTrendRaw,
    recentApplications,
    upcomingInterviews,
    upcomingInterviewsCount,
    upcomingDeadlines,
  ] = await Promise.all([
    Application.aggregate([
      { $match: { user: userObjectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      { $match: { user: userObjectId } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      { $match: { user: userObjectId, appliedDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$appliedDate' },
            month: { $month: '$appliedDate' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Application.find({ user: userObjectId })
      .sort({ appliedDate: -1, createdAt: -1 })
      .limit(5)
      .lean(),
    Application.find(upcomingInterviewFilter)
      .sort({ interviewDate: 1 })
      .limit(5)
      .lean(),
    Application.countDocuments(upcomingInterviewFilter),
    Application.find({
      user: userObjectId,
      deadlineDate: { $gte: startOfToday },
      status: { $nin: ['Selected', 'Rejected'] },
    })
      .sort({ deadlineDate: 1 })
      .limit(5)
      .lean(),
  ]);

  const statusCounts = APPLICATION_STATUSES.reduce((acc, status) => {
    acc[status] = 0;
    return acc;
  }, {});

  for (const item of statusCountsRaw) {
    if (item._id && Object.prototype.hasOwnProperty.call(statusCounts, item._id)) {
      statusCounts[item._id] = item.count;
    }
  }

  const total = Object.values(statusCounts).reduce((sum, n) => sum + n, 0);
  const respondedCount = total - statusCounts.Applied;
  const responseRate = total > 0 ? Math.round((respondedCount / total) * 100) : 0;

  // Build continuous 6-month series so the trend chart has no gaps
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyMap = new Map(
    monthlyTrendRaw.map((entry) => [`${entry._id.year}-${entry._id.month}`, entry.count])
  );
  const monthlyTrend = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}`;
    monthlyTrend.push({
      month: monthNames[d.getUTCMonth()],
      year: d.getUTCFullYear(),
      applications: monthlyMap.get(key) || 0,
    });
  }

  const statusBreakdown = APPLICATION_STATUSES.map((status) => ({
    status,
    count: statusCounts[status],
  }));

  const typeBreakdown = typeCountsRaw.map((item) => ({
    type: item._id || 'Other',
    count: item.count,
  }));

  res.status(200).json({
    success: true,
    data: {
      summary: {
        total,
        applied: statusCounts.Applied,
        shortlisted: statusCounts.Shortlisted,
        interviews: statusCounts.Interview,
        offers: statusCounts.Selected,
        rejected: statusCounts.Rejected,
        upcomingInterviewsCount,
        responseRate,
      },
      statusBreakdown,
      typeBreakdown,
      monthlyTrend,
      recentApplications,
      upcomingInterviews,
      upcomingDeadlines,
    },
  });
});

module.exports = {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
  getDashboardStats,
};
