
import * as jwt from 'jsonwebtoken';
import { HttpError } from './common/types';

export const isAuthenticated = async (req: any, res: any, next: (err?: any) => any) => {
  const { authorization } = req.headers;

  if (!authorization) {
    res.status(401).json({message: 'Un-Authorized'})
  }

  try {
    const token = authorization.split(' ')[1];
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET ?? '');
    req.body = {
      ...(req.body),
      userId: payload['sub']
    };
  } catch (err: any) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return res.status(401).json(err)
    }
    return res.status(400).json({err})
  }
  return next();
}