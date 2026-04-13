const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }
  next();
};

const registerRules = [
  body('fullName').trim().notEmpty().withMessage('Full name is required').isLength({ min: 2, max: 100 }),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('phone').trim().notEmpty().withMessage('Phone is required').matches(/^\+?977[\s-]?[0-9]{9,10}$/).withMessage('Valid Nepal phone required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain uppercase, lowercase and number'),
  body('role').optional().isIn(['tenant','owner']).withMessage('Role must be tenant or owner')
];

const loginRules = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required')
];

const propertyRules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('type').isIn(['apartment','house','villa','flat','room','commercial']).withMessage('Invalid property type'),
  body('pricePerMonth').isFloat({ min: 0 }).withMessage('Valid price required'),
  body('district').trim().notEmpty().withMessage('District is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('bedrooms').optional().isInt({ min: 1, max: 20 }),
  body('bathrooms').optional().isInt({ min: 1, max: 20 })
];

const bookingRules = [
  body('propertyId').isUUID().withMessage('Valid property ID required'),
  body('startDate').isISO8601().withMessage('Valid start date required'),
  body('monthlyRent').optional().isFloat({ min: 0 })
];

const paymentRules = [
  body('bookingId').isUUID().withMessage('Valid booking ID required'),
  body('amount').isFloat({ min: 1 }).withMessage('Valid amount required'),
  body('method').isIn(['esewa','khalti','bank_transfer','cash']).withMessage('Invalid payment method')
];

module.exports = { validate, registerRules, loginRules, propertyRules, bookingRules, paymentRules };
