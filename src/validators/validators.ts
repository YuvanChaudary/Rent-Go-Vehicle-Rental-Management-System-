import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export function validateResult(req: Request, res: Response, next: NextFunction) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_FAILED',
        message: 'Input parameters failed to satisfy compliance constraints',
        details: errors.array().map(err => ({
          field: err.type === 'field' ? err.path : '_global',
          issue: err.msg,
        })),
      },
    });
  }
  next();
}

export const registerValidator = [
  body('name')
    .notEmpty()
    .withMessage('Name field cannot be left blank')
    .trim(),
  body('email')
    .isEmail()
    .withMessage('Provide a valid email address structure')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must contain at least 6 alphanumeric characters'),
  body('phone')
    .notEmpty()
    .withMessage('Contact phone number is required')
    .trim(),
  body('address')
    .notEmpty()
    .withMessage('Primary residential/business address is required')
    .trim(),
  body('role')
    .optional()
    .isIn(['Customer', 'Agency'])
    .withMessage('Invalid subscription membership role selection'),
  validateResult,
];

export const loginValidator = [
  body('email')
    .isEmail()
    .withMessage('Provide a valid login account identifier')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Enter the profile security password'),
  validateResult,
];

export const vehicleValidator = [
  body('vehicleName')
    .notEmpty()
    .withMessage('Vehicle visual name is required')
    .trim(),
  body('vehicleNumber')
    .notEmpty()
    .withMessage('Registration or license plate number is required')
    .trim(),
  body('vehicleType')
    .isIn(['2-wheeler', '4-wheeler'])
    .withMessage('Classification category must reside within [2-wheeler, 4-wheeler] bounds'),
  body('brand')
    .notEmpty()
    .withMessage('Production brand/manufacturer model required')
    .trim(),
  body('model')
    .notEmpty()
    .withMessage('Model design name required')
    .trim(),
  body('modelYear')
    .isInt({ min: 1990, max: new Date().getFullYear() + 1 })
    .withMessage('Input year falls outside safe active vehicle spans'),
  body('fuelType')
    .isIn(['Petrol', 'Diesel', 'Electric', 'Hybrid'])
    .withMessage('Input fuel configuration unknown'),
  body('transmission')
    .isIn(['Manual', 'Automatic'])
    .withMessage('Please designate Manual or Automatic gear transmission'),
  body('dailyPrice')
    .isFloat({ min: 0 })
    .withMessage('Daily lease pricing must represent valid non-negative values'),
  body('weeklyPrice')
    .isFloat({ min: 0 })
    .withMessage('Weekly discount lease pricing must represent valid non-negative values'),
  body('monthlyPrice')
    .isFloat({ min: 0 })
    .withMessage('Monthly discount lease pricing must represent valid non-negative values'),
  body('location')
    .isMongoId()
    .withMessage('Operation depot Location ID reference is not structurally valid'),
  validateResult,
];

export const bookingValidator = [
  body('vehicle')
    .isMongoId()
    .withMessage('Target vehicle identity is invalid'),
  body('startDate')
    .isISO8601()
    .withMessage('Provide a valid ISO8601 pickup start date-time')
    .custom(val => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (new Date(val) < today) {
        throw new Error('Pick up start date must reside in present or future days');
      }
      return true;
    }),
  body('endDate')
    .isISO8601()
    .withMessage('Provide a valid ISO8601 dropoff return date-time')
    .custom((val, { req }) => {
      if (new Date(val) <= new Date(req.body.startDate)) {
        throw new Error('Return dropoff date must follow the pick up date assignment');
      }
      return true;
    }),
  validateResult,
];

export const locationValidator = [
  body('name')
    .notEmpty()
    .withMessage('Depot naming reference cannot be empty')
    .trim(),
  body('address')
    .notEmpty()
    .withMessage('Street location address cannot be blank')
    .trim(),
  body('city')
    .notEmpty()
    .withMessage('City identifier is required')
    .trim(),
  body('state')
    .notEmpty()
    .withMessage('State parameters required')
    .trim(),
  body('zipCode')
    .notEmpty()
    .withMessage('ZIP standard classification code required')
    .trim(),
  validateResult,
];

export const pricingPlanValidator = [
  body('planName')
    .notEmpty()
    .withMessage('Plan name identifier is required')
    .trim(),
  body('description')
    .notEmpty()
    .withMessage('Add active descriptions highlighting specific plan terms')
    .trim(),
  body('dailyDiscountPercent')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Daily discount rates are within 0% to 100% boundaries'),
  body('weeklyDiscountPercent')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Weekly discount rates are within 0% to 100% boundaries'),
  body('monthlyDiscountPercent')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Monthly discount rates are within 0% to 100% boundaries'),
  validateResult,
];
