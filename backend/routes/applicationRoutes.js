const express = require('express');
const {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
  getDashboardStats,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  createApplicationValidator,
  updateApplicationValidator,
  mongoIdValidator,
  listApplicationsValidator,
} = require('../middleware/validators');

const router = express.Router();

router.use(protect);

// Keep static route before parameterized /:id route
router.get('/stats/dashboard', getDashboardStats);

router
  .route('/')
  .get(listApplicationsValidator, validate, getApplications)
  .post(createApplicationValidator, validate, createApplication);

router
  .route('/:id')
  .get(mongoIdValidator, validate, getApplicationById)
  .put(updateApplicationValidator, validate, updateApplication)
  .delete(mongoIdValidator, validate, deleteApplication);

module.exports = router;
