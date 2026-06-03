const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleGuard');

// Helper to generate access and refresh tokens
const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );

  const refreshToken = jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRE }
  );

  return { accessToken, refreshToken };
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, email, phoneNumber, password, confirmPassword, role } = req.body;

    // 1. Validation
    if (!name || !email || !phoneNumber || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required. Please check your inputs.',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    // 2. Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // 3. Create User
    const userRole = role && ['customer', 'agent', 'admin'].includes(role) ? role : 'customer';
    
    const user = new User({
      name,
      email,
      phoneNumber,
      password,
      role: userRole,
    });

    // 4. Generate Tokens & Save Refresh Token
    const { accessToken, refreshToken } = generateTokens(user);
    user.refreshTokens.push({ token: refreshToken });
    await user.save();

    // 5. Send Response
    res.status(201).json({
      success: true,
      message: 'Account registered successfully!',
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Registration failed: ${error.message}`,
    });
  }
});

// @desc    Authenticate user & get tokens
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    // 2. Check for User and select password
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials.',
      });
    }

    // 3. Match password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials.',
      });
    }

    // 4. Generate Tokens & Append Refresh Token
    const { accessToken, refreshToken } = generateTokens(user);
    user.refreshTokens.push({ token: refreshToken });
    await user.save();

    // 5. Send Response
    res.status(200).json({
      success: true,
      message: 'Logged in successfully!',
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Login failed: ${error.message}`,
    });
  }
});

// @desc    Refresh session tokens
// @route   POST /api/auth/refresh
// @access  Public
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required.',
      });
    }

    // Verify token structure & expiration
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token is invalid or expired. Please log in again.',
        code: 'REFRESH_EXPIRED',
      });
    }

    // Find user by ID and check if token exists in their refreshTokens array
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid user session details.',
      });
    }

    const tokenIndex = user.refreshTokens.findIndex((t) => t.token === refreshToken);
    if (tokenIndex === -1) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token has been revoked or is invalid.',
      });
    }

    // Generate new Access and Refresh tokens (Rotation pattern)
    const tokens = generateTokens(user);
    
    // Replace old refresh token with the new one
    user.refreshTokens[tokenIndex] = { token: tokens.refreshToken };
    await user.save();

    res.status(200).json({
      success: true,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Token refresh failed: ${error.message}`,
    });
  }
});

// @desc    Trigger a password reset email simulation
// @route   POST /api/auth/forgot-password
// @access  Public
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      // In high-security systems, we still return success to prevent email enumeration,
      // but in customer care app, a helpful error is excellent. Let's return a simulated success.
      return res.status(200).json({
        success: true,
        message: 'If that email exists in our records, a password reset link has been dispatched.',
      });
    }

    // Generate reset token and save expiry
    const resetToken = user.getResetPasswordToken();
    await user.save();

    // Create a simulated reset URL
    const resetUrl = `${req.protocol}://${req.get('host')}/api/auth/reset-password/${resetToken}`;
    const frontendResetUrl = `http://localhost:5173/reset-password/${resetToken}`;

    // For hackathon/demo purposes, we output this to the terminal and return it in the response so the user can easily copy and test it!
    console.log(`\n=== PASSWORD RESET SIMULATION ===`);
    console.log(`User Name: ${user.name}`);
    console.log(`Reset URL (API): ${resetUrl}`);
    console.log(`Reset URL (Frontend): ${frontendResetUrl}`);
    console.log(`==================================\n`);

    res.status(200).json({
      success: true,
      message: 'Password reset link has been simulated. Check backend logs or use the link below.',
      resetToken,
      resetUrl: frontendResetUrl, // Return for simple manual sandbox usage
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Failed to trigger password reset: ${error.message}`,
    });
  }
});

// @desc    Execute password reset
// @route   POST /api/auth/reset-password/:resettoken
// @access  Public
router.post('/reset-password/:resettoken', async (req, res) => {
  try {
    const { password, confirmPassword } = req.body;

    if (!password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password fields are required.',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resettoken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token.',
      });
    }

    // Set new password
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    
    // Invalidate existing sessions for security on password change
    user.refreshTokens = [];

    const { accessToken, refreshToken } = generateTokens(user);
    user.refreshTokens.push({ token: refreshToken });
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successfully! You can now log in.',
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Reset password failed: ${error.message}`,
    });
  }
});

// @desc    Log user out (revokes session refresh token)
// @route   POST /api/auth/logout
// @access  Public
router.post('/logout', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      // Find the user with this token and remove it
      const user = await User.findOne({ 'refreshTokens.token': refreshToken });
      if (user) {
        user.refreshTokens = user.refreshTokens.filter((t) => t.token !== refreshToken);
        await user.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'Logged out successfully! Session revoked.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Logout failed: ${error.message}`,
    });
  }
});

// @desc    Get current logged in user details
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phoneNumber: req.user.phoneNumber,
        role: req.user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Failed to fetch profile: ${error.message}`,
    });
  }
});

// @desc    Get all registered users (Admin only)
// @route   GET /api/auth/users
// @access  Private (Admin)
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Failed to fetch users: ${error.message}`,
    });
  }
});

// @desc    Update user role level (Admin only)
// @route   PATCH /api/auth/users/:id/role
// @access  Private (Admin)
router.patch('/users/:id/role', protect, authorize('admin'), async (req, res) => {
  try {
    const { role } = req.body;
    if (!role || !['customer', 'agent', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid user role choice.',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No user account found with this ID.',
      });
    }

    user.role = role;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User role updated to ${role} successfully.`,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Failed to modify user role: ${error.message}`,
    });
  }
});

module.exports = router;
