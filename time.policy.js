const allowWorkingHours = (startHour = 8, endHour = 18) => {
  return (req, res, next) => {
    const hour = new Date().getHours();

    if (hour < startHour || hour >= endHour) {
      return res.status(403).json({
        message: 'Access denied: Outside working hours'
      });
    }

    next();
  };
};

module.exports = allowWorkingHours;
