const dns = require('dns');
const mongoose = require('mongoose');
const { config } = require('./env');

function ensureSrvDnsResolver() {
  if (!config.mongoUri.startsWith('mongodb+srv://')) return;
  const servers = dns.getServers();
  const isOnlyLoopback =
    servers.length > 0 && servers.every((s) => s === '127.0.0.1' || s === '::1');
  if (isOnlyLoopback) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
}

async function connectDB() {
  try {
    ensureSrvDnsResolver();
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    throw error;
  }
}

async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}

module.exports = { connectDB, disconnectDB };
