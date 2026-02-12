const allowActiveUsers = (req, res, next) => {
  if (!req.user.isActive) {
    return res.status(403).json({
      message: 'Account inactive. Contact administrator.'
    });
  }

  next();
};

module.exports = allowActiveUsers;
