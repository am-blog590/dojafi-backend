import { validationResult, body } from 'express-validator';

/**
 * Middleware to check validation results
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

/**
 * Validation rules for user registration
 */
export const registerRules = [
  body('email')
    .isEmail()
    .withMessage('Email invalide')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Le mot de passe doit contenir au moins 6 caractères'),
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('Le prénom est requis'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Le nom est requis'),
  body('phone')
    .optional()
    .isMobilePhone()
    .withMessage('Numéro de téléphone invalide'),
];

/**
 * Validation rules for user login
 */
export const loginRules = [
  body('email')
    .isEmail()
    .withMessage('Email invalide')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Le mot de passe est requis'),
];

/**
 * Validation rules for medication
 */
export const medicationRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Le nom du médicament est requis'),
  body('dosage')
    .trim()
    .notEmpty()
    .withMessage('Le dosage est requis'),
  body('form')
    .optional()
    .isIn(['tablet', 'capsule', 'liquid', 'injection', 'cream', 'inhaler', 'drops', 'other'])
    .withMessage('Forme de médicament invalide'),
  body('startDate')
    .isISO8601()
    .withMessage('Date de début invalide'),
  body('endDate')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('Date de fin invalide'),
];

/**
 * Validation rules for reminder
 */
export const reminderRules = [
  body('medicationId')
    .isUUID()
    .withMessage('ID de médicament invalide'),
  body('reminderTime')
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/)
    .withMessage('Format d\'heure invalide (HH:MM ou HH:MM:SS)'),
  body('daysOfWeek')
    .optional()
    .isArray()
    .withMessage('Les jours de la semaine doivent être un tableau'),
  body('daysOfWeek.*')
    .optional()
    .isInt({ min: 0, max: 6 })
    .withMessage('Jour invalide (0-6)'),
];

export default {
  validate,
  registerRules,
  loginRules,
  medicationRules,
  reminderRules,
};
