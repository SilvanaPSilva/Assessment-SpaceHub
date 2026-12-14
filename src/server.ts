import { app } from './app'
import { env } from './core/config/env';
import { connectDB } from './core/config/database';


const port = env.port;

const startServer = async () => {
  await connectDB();

  app.listen(port, (error) => {
    if (error) {
      if (error instanceof Error) {
        console.error("Error starting server:", error.message);
      }
      else {
        console.error("Error starting server:", error);
      }
    }
    else {
      console.log(`Server running on port ${port}`);
    }
  });
}

startServer();