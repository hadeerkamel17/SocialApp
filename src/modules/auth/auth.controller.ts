import { Router } from "express";
import AS from "./auth.service";
import { validation } from "../../common/middleware/validation";
import { signUpSchema } from "./auth.validation";
const authRouter = Router();
authRouter.post("/signUp", validation(signUpSchema), AS.signUp);
export default authRouter;
