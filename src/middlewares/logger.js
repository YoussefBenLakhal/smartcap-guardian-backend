// Request logging middleware
const logger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const { method, path } = req;

  console.log(`[${timestamp}] ${method} ${path}`);

  // Log response
  const originalJson = res.json;
  res.json = function(data) {
    console.log(`[${timestamp}] Response: ${res.statusCode}`);
    return originalJson.call(this, data);
  };

  next();
};

module.exports = logger;
