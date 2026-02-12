const allowIPs = (...allowedIPs) => {
  return (req, res, next) => {
    const clientIP = req.ip;

    if (!allowedIPs.includes(clientIP)) {
      return res.status(403).json({
        message: 'Access denied: IP not allowed'
      });
    }

    next();
  };
};

module.exports = allowIPs;
