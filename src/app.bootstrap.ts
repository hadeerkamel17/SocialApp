import { PORT } from "./config/config.service";
import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import {
  AppError,
  GlobalErrorHandling,
} from "./common/utils/globalErrorHandling";
import authRouter from "./modules/auth/auth.controller";
import connectionDB from "./DB/connectionDB";
const app = express();
const port = PORT;
const Limiter = rateLimit({
  windowMs: 60 * 5 * 1000,
  limit: 20,
  message: {
    success: false,
    message: "Too Many Request,Game Over.....",
  },
});
const bootsrap = async () => {
  app.use(express.json(), cors(), helmet(), Limiter);
  await connectionDB();
  app.use("/auth", authRouter);
  app.get("/", (req: Request, res: Response, next: NextFunction) => {
    res.status(200).json({ message: "Hello on my App" });
  });

  app.use("/*demo", (req: Request, res: Response, next: NextFunction) => {
    throw new AppError(
      `URl:${req.originalUrl} with method:${req.method} not found`,
      404,
    );
  });

  app.use(GlobalErrorHandling);
  app.listen(port, () => {
    console.log(`server is running on port ${port}`);
  });
};
export default bootsrap;
