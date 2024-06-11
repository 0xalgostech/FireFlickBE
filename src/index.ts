import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { config } from "./config";
import { indexRouter } from "./routes/index";
import { updateCollectionIndex } from "./controllers/CollectionCtrl"
import { CronJob } from "cron";

const app = express();
const port = config.PORT;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

indexRouter(app);

app.get("/", () => {
  console.log("server is running!");
});

mongoose.set("strictQuery", true);
mongoose
  .connect(process.env.MONGO_URI || "")
  .then(async () => {
    console.log("running! ❤️");
    app.listen(port, () => {
      console.log(`Express started on http://localhost:${port}`);
    });
    
      // Process sol token withdraw every 60s
      const cronWrok = new CronJob("*/60 * * * * *", async () => {
        await updateCollectionIndex();
      });

      if (!cronWrok.running) {
        cronWrok.start();
      }


      updateCollectionIndex();
  })
  .catch((err) => {
    console.log("Cannot connect to the bot! 😭", err);
    process.exit();
  });


