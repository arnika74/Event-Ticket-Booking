import { RequestHandler } from 'express';
import { registerUser, loginUser } from '../services/auth.service';

export const register: RequestHandler = async (req, res) => {
  res.status(201).json({ user: await registerUser(req.body) });
};

export const login: RequestHandler = async (req, res) => {
  res.json(await loginUser(req.body));
};