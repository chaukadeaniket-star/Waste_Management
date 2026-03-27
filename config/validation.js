import Joi from 'joi';

/**
 * Validation schemas for API endpoints
 */

export const signupSchema = Joi.object({
  name: Joi.string().min(2).max(255).required().messages({
    'string.empty': 'Name is required',
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name cannot exceed 255 characters'
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Valid email is required',
    'string.empty': 'Email is required'
  }),
  password: Joi.string().min(8).required().messages({
    'string.min': 'Password must be at least 8 characters',
    'string.empty': 'Password is required'
  })
});

export const signinSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

export const pickupSchema = Joi.object({
  userId: Joi.number().integer().required(),
  type: Joi.string().valid('organic', 'recyclable', 'hazardous', 'e-waste').required(),
  date: Joi.date().iso().required(),
  notes: Joi.string().max(500).allow('', null)
});

export const complaintSchema = Joi.object({
  userId: Joi.number().integer().required(),
  type: Joi.string()
    .valid('missed-pickup', 'overflowing-bin', 'illegal-dumping', 'other')
    .required(),
  details: Joi.string().min(10).max(1000).required()
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required()
});

/**
 * Validation middleware
 */
export const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const messages = error.details.map(detail => detail.message);
      return res.status(400).json({ error: messages.join(', ') });
    }

    req.validatedData = value;
    next();
  };
};