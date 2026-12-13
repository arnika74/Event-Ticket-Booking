import bcrypt from 'bcrypt';
import { AppError } from '../errors/AppError';
import { User } from '../models/user.model';
import { RegisterInput, LoginInput } from '../validators/auth.schema';
import jwt from 'jsonwebtoken';

export async function registerUser({ name, email, password }: RegisterInput) {
  if (await User.exists({ email })) {
    throw new AppError('Email is already registered', 409);
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash }).catch((error) => {
    // The unique index catches two sign-ups arriving together
    if (error.code === 11000) throw new AppError('Email is already registered', 409);
    throw error;
  });  
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function loginUser({ email, password }: LoginInput) {
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError('Invalid email or password', 401);
  }
  const token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET!, {
    expiresIn: '1d',
  });
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}