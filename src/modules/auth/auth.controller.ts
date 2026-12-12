import { Router } from "express";
import AS from "./auth.service";
import { validation } from "../../common/middleware/validation";
import { authentication } from "../../common/middleware/authentication";
import { TokenTypeEnum } from "../../common/enum/user.enum";
import * as AV from "./auth.validation";

const authRouter = Router();

authRouter.post("/signup", validation(AV.signUpSchema), AS.signUp);
authRouter.patch(
  "/confirm-email",
  validation(AV.confirmEmailSchema),
  AS.confirmEmail,
);
authRouter.post(
  "/resend-confirm-otp",
  validation(AV.emailOnlySchema),
  AS.resendConfirmEmailOtp,
);

authRouter.post("/login", validation(AV.loginSchema), AS.login);
authRouter.post(
  "/login/google",
  validation(AV.googleSchema),
  AS.loginWithGoogle,
);

authRouter.post(
  "/refresh-token",
  authentication(TokenTypeEnum.refresh),
  AS.refreshToken,
);
authRouter.post(
  "/logout",
  authentication(),
  validation(AV.logoutSchema),
  AS.logout,
);

authRouter.post(
  "/forget-password",
  validation(AV.emailOnlySchema),
  AS.forgetPassword,
);
authRouter.patch(
  "/reset-password",
  validation(AV.resetPasswordSchema),
  AS.resetPassword,
);

export default authRouter;
