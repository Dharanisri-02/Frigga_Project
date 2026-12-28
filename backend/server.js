const { config, validateEnv } = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const app = require('./app');

async function startServer() {
  try {
    validateEnv();
    await connectDB();

    const server = app.listen(config.port, () => {
      console.log(
        `InternTrack API running in ${config.nodeEnv} mode on http://localhost:${config.port}`
      );
    });

    const shutdown = async (signal) => {
      console.log(`\n${signal} received. Closing HTTP server...`);
      server.close(async () => {
        await disconnectDB();
        console.log('Server and database connections closed.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error(`Startup failed: ${error.message}`);
    process.exit(1);
  }
}

startServer();
