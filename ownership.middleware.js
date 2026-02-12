const authorizeOwnership = (req, res, next) => {
  const requestedUserId = parseInt(req.params.id, 10);
  const tokenUserId = req.user.userId;
  const role = req.user.role;

  // Invalid ID
  if (isNaN(requestedUserId)) {
    return res.status(400).json({ message: 'Invalid user ID' });
  }

  // Admin bypass
  if (role === 'admin') {
    return next();
  }

  // Ownership check
  if (tokenUserId !== requestedUserId) {
    return res.status(403).json({ message: 'Forbidden: Not your resource' });
  }

  next();
};

module.exports = authorizeOwnership;
