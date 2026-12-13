import axios from 'axios';

export const rupees = (paise: number) => `₹${(paise / 100).toLocaleString('en-IN')}`;

export const errorMessage = (error: unknown): string =>
  (axios.isAxiosError(error) && error.response?.data?.message) || 'Something went wrong';