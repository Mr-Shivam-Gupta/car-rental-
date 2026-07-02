const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'car_rental_super_secret_jwt_key';

module.exports = (req, res, next) => {
  const token = req.header('Authorization');

  // Bypass auth in development if explicitly desired, but standard is to check token
  if (!token) {
    // Return unauthorized
    return res.status(401).json({ message: 'No authentication token, access denied.' });
  }

  try {
    const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;
    const decoded = jwt.verify(cleanToken, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token verification failed, authorization denied.' });
  }
};
