const express = require('express');
const router = express.Router();
const { requireAuth, requireRole, authLimiter } = require('../middleware/auth');

// Apply rate limiting to all auth routes
router.use(authLimiter);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', requireAuth, (req, res) => {
  try {
    res.json({
      success: true,
      user: {
        id: req.user.id,
        email: req.user.email,
        role: req.user.role,
        groups: req.user.groups,
        provider: req.user.provider
      }
    });
  } catch (error) {
    console.error('Error getting user profile:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get user profile' 
    });
  }
});

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user (clear server-side session)
 * @access  Private
 */
router.post('/logout', requireAuth, (req, res) => {
  try {
    // Clear any server-side sessions or cookies
    res.clearCookie('session');
    res.clearCookie('supabase_session');
    
    res.json({ 
      success: true, 
      message: 'Logged out successfully' 
    });
  } catch (error) {
    console.error('Error during logout:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to logout' 
    });
  }
});

/**
 * @route   GET /api/auth/verify
 * @desc    Verify JWT token validity
 * @access  Private
 */
router.get('/verify', requireAuth, (req, res) => {
  try {
    res.json({ 
      success: true, 
      message: 'Token is valid',
      user: {
        id: req.user.id,
        email: req.user.email,
        role: req.user.role
      }
    });
  } catch (error) {
    console.error('Error verifying token:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to verify token' 
    });
  }
});

/**
 * @route   GET /api/auth/roles
 * @desc    Get available roles (admin only)
 * @access  Private (Admin)
 */
router.get('/roles', requireRole('admin'), (req, res) => {
  try {
    const roles = [
      { id: 'user', name: 'User', description: 'Standard user' },
      { id: 'moderator', name: 'Moderator', description: 'Content moderator' },
      { id: 'admin', name: 'Administrator', description: 'System administrator' }
    ];
    
    res.json({ 
      success: true, 
      roles 
    });
  } catch (error) {
    console.error('Error getting roles:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get roles' 
    });
  }
});

/**
 * @route   GET /api/auth/groups
 * @desc    Get available groups (admin only)
 * @access  Private (Admin)
 */
router.get('/groups', requireRole('admin'), (req, res) => {
  try {
    const groups = [
      { id: 'developers', name: 'Developers', description: 'Development team' },
      { id: 'marketing', name: 'Marketing', description: 'Marketing team' },
      { id: 'support', name: 'Support', description: 'Customer support team' },
      { id: 'sales', name: 'Sales', description: 'Sales team' }
    ];
    
    res.json({ 
      success: true, 
      groups 
    });
  } catch (error) {
    console.error('Error getting groups:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get groups' 
    });
  }
});

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token (placeholder for future implementation)
 * @access  Private
 */
router.post('/refresh', requireAuth, (req, res) => {
  try {
    // This would typically involve validating a refresh token
    // and issuing a new access token
    res.json({ 
      success: true, 
      message: 'Token refresh endpoint - implement as needed' 
    });
  } catch (error) {
    console.error('Error refreshing token:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to refresh token' 
    });
  }
});

module.exports = router;
