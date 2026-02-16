import { createApp } from "./app.js";
import { connectDB } from "./db/mongoose.js";
import { config } from "./config/config.js";

async function bootstrap() {
  await connectDB();
  const app = createApp();

  app.listen(config.port, () => {
    console.log(`✅ Server running on http://localhost:${config.port}`);
  });
}

bootstrap();
