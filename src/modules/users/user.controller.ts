import { Router } from "express";
import US from "./user.service";
import { authentication } from "../../common/middleware/authentication";
import { authorization } from "../../common/middleware/authorization";
import { validation } from "../../common/middleware/validation";
import * as UV from "./user.validation";

const userRouter = Router();

userRouter.use(authentication(), authorization());

// Profile
userRouter.get("/profile", US.getMyProfile);
userRouter.patch(
  "/profile",
  validation(UV.updateProfileSchema),
  US.updateProfile,
);

// Account Settings & Privacy
userRouter.patch(
  "/settings/password",
  validation(UV.updatePasswordSchema),
  US.updatePassword,
);
userRouter.patch(
  "/settings/privacy",
  validation(UV.privacySchema),
  US.updatePrivacy,
);

// Search & Suggestions
userRouter.get("/search", validation(UV.searchSchema), US.search);
userRouter.get(
  "/suggestions",
  validation(UV.suggestionsSchema),
  US.suggestions,
);

// Follow requests (private account)
userRouter.get("/follow-requests", US.getFollowRequests);
userRouter.patch(
  "/follow-requests/:userId/accept",
  validation(UV.userIdParamSchema),
  US.acceptFollowRequest,
);
userRouter.delete(
  "/follow-requests/:userId",
  validation(UV.userIdParamSchema),
  US.rejectFollowRequest,
);

// Follow / Unfollow
userRouter.post("/:userId/follow", validation(UV.userIdParamSchema), US.follow);
userRouter.delete(
  "/:userId/follow",
  validation(UV.userIdParamSchema),
  US.unfollow,
);
userRouter.delete(
  "/followers/:userId",
  validation(UV.userIdParamSchema),
  US.removeFollower,
);
userRouter.get(
  "/:userId/followers",
  validation(UV.userListSchema),
  US.getFollowers,
);
userRouter.get(
  "/:userId/following",
  validation(UV.userListSchema),
  US.getFollowing,
);

userRouter.get("/:userId", validation(UV.userIdParamSchema), US.getUserProfile);

export default userRouter;
