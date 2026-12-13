import dns from 'dns';
import mongoose, { ConnectOptions } from 'mongoose';

export async function connectDatabase(uri: string, options?: ConnectOptions): Promise<void> {
  // Optional: for machines where Node cannot resolve Atlas addresses
  if (process.env.DNS_SERVERS) {
    dns.setServers(process.env.DNS_SERVERS.split(','));
  }
  await mongoose.connect(uri, options);
}