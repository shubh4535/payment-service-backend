const { v4: uuidv4 } = require("uuid");

const requestLogger = (req, res, next) => {
  req.requestId = uuidv4();
  console.log(
    `[${req.requestId}] ${req.method} ${req.originalUrl} - ${new Date()}`
  );
  next();
};

module.exports = requestLogger;