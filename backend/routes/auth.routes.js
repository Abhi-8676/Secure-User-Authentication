const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/register',
  body('email').isEmail(),
  body('password').isLength({ min: 8 }),
  authController.register
);

router.post('/login',
  body('email').isEmail(),
  body('password').isString().notEmpty(),
  authController.login
);

router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

router.get('/me', authMiddleware.requireAuth, authController.me);

// Email verification
router.get('/verify-email', authController.verifyEmail);

// Password reset flow
router.post('/forgot-password',
  body('email').isEmail(),
  authController.forgotPassword
);

router.post('/reset-password',
  body('token').isString().notEmpty(),
  body('newPassword').isLength({ min: 8 }),
  authController.resetPassword
);

// Sessions (protected)
router.get('/sessions', authMiddleware.requireAuth, authController.sessionsList);
router.delete('/sessions/:id', authMiddleware.requireAuth, authController.revokeSession);

module.exports = router;
