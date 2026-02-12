const applyPolicies = (...policies) => {
  return (req, res, next) => {
    let index = 0;

    const run = () => {
      if (index >= policies.length) return next();
      const policy = policies[index++];
      policy(req, res, run);
    };

    run();
  };
};

module.exports = applyPolicies;
