import bcrypt from 'bcrypt';
import { AppError } from '../errors/AppError';
import { User } from '../models/user.model';
import { RegisterInput } from '../validators/auth.schema';

export async function registerUser({ name, email, password }: RegisterInput) {
  if (await User.exists({ email })) {
    throw new AppError('Email is already registered', 409);
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}