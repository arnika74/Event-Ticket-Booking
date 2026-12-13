import { RequestHandler } from 'express';
import { registerUser } from '../services/auth.service';

export const register: RequestHandler = async (req, res) => {
  res.status(201).json({ user: await registerUser(req.body) });
};