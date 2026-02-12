const authorizeDepartment = (...allowedDepartments) => {
  return (req, res, next) => {
    if (!req.user || !req.user.department) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!allowedDepartments.includes(req.user.department)) {
      return res.status(403).json({ message: 'Forbidden: Department mismatch' });
    }

    next();
  };
};

module.exports = authorizeDepartment;
