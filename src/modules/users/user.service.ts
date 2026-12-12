import "../../common/types/express.types";
import { type Request, type Response, type NextFunction } from "express";
import { Types } from "mongoose";
import userModel, { type UserDocument } from "../../DB/models/user.model";
import { AppError } from "../../common/utils/globalErrorHandling";
import { successResponse } from "../../common/utils/response.success";
import { compare, hash } from "../../common/security/hash";
import { encrypt } from "../../common/security/encrypt";
import { generateTokens } from "../../common/security/token";
import { FollowStatusEnum, ProviderEnum } from "../../common/enum/user.enum";
import type {
  PaginationDTO,
  SearchDTO,
  UpdatePasswordDTO,
  UpdateProfileDTO,
} from "./user.validation";

const PUBLIC_FIELDS = "fName lName profileImage bio isPrivate";

class UserService {
  private readonly _userModel = userModel;

  /*------------------------------ helpers ------------------------------*/
  private getFollowStatus(
    me: UserDocument,
    target: UserDocument,
  ): FollowStatusEnum {
    if (me._id.equals(target._id)) return FollowStatusEnum.self;
    if (target.followers.some((id) => id.equals(me._id)))
      return FollowStatusEnum.following;
    if (target.followRequests.some((id) => id.equals(me._id)))
      return FollowStatusEnum.requested;
    return FollowStatusEnum.none;
  }

  private canView(me: UserDocument, target: UserDocument) {
    const status = this.getFollowStatus(me, target);
    return (
      !target.isPrivate ||
      status === FollowStatusEnum.self ||
      status === FollowStatusEnum.following
    );
  }

  private async findTarget(userId: string) {
    const target = await this._userModel.findOne({
      _id: userId,
      isConfirmed: true,
    });
    if (!target) throw new AppError("user not found", 404);
    return target;
  }

  private escapeRegex = (text: string) =>
    text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  /*------------------------------ Profile Retrieval ------------------------------*/
  getMyProfile = async (req: Request, res: Response, next: NextFunction) => {
    const me = req.user!;
    return successResponse({
      res,
      data: {
        user: me,
        followersCount: me.followers.length,
        followingCount: me.following.length,
        followRequestsCount: me.followRequests.length,
      },
    });
  };

  getUserProfile = async (req: Request, res: Response, next: NextFunction) => {
    const me = req.user!;
    const target = await this.findTarget(req.params.userId as string);
    const followStatus = this.getFollowStatus(me, target);

    const profile = {
      _id: target._id,
      fName: target.fName,
      lName: target.lName,
      profileImage: target.profileImage,
      bio: target.bio,
      isPrivate: target.isPrivate,
      followersCount: target.followers.length,
      followingCount: target.following.length,
      followStatus,
    };

    if (!this.canView(me, target)) {
      return successResponse({
        res,
        message: "this account is private",
        data: { user: profile },
      });
    }

    return successResponse({
      res,
      data: {
        user: {
          ...profile,
          gender: target.gender,
          createdAt: target.createdAt,
        },
      },
    });
  };

  /*------------------------------ Profile Updates ------------------------------*/
  updateProfile = async (req: Request, res: Response, next: NextFunction) => {
    const data: UpdateProfileDTO = req.body;
    if (data.phone) data.phone = encrypt(data.phone);

    const user = await this._userModel.findByIdAndUpdate(req.user!._id, data, {
      new: true,
      runValidators: true,
    });
    return successResponse({ res, message: "profile updated", data: { user } });
  };

  updatePassword = async (req: Request, res: Response, next: NextFunction) => {
    const me = req.user!;
    const { oldPassword, newPassword }: UpdatePasswordDTO = req.body;

    if (me.provider !== ProviderEnum.system) {
      throw new AppError("google accounts don't have a password", 400);
    }
    if (!(await compare(oldPassword, me.password!))) {
      throw new AppError("invalid old password", 400);
    }

    me.password = await hash(newPassword);
    me.changeCredentialAt = new Date();
    await me.save();

    return successResponse({
      res,
      message: "password updated, other sessions logged out",
      data: { tokens: generateTokens(me) },
    });
  };

  /*------------------------------ Privacy Control ------------------------------*/
  updatePrivacy = async (req: Request, res: Response, next: NextFunction) => {
    const me = req.user!;
    const { isPrivate } = req.body as { isPrivate: boolean };

    if (!isPrivate && me.followRequests.length) {
      const requesters = me.followRequests;
      await this._userModel.updateMany(
        { _id: { $in: requesters } },
        { $addToSet: { following: me._id } },
      );
      await this._userModel.updateOne(
        { _id: me._id },
        {
          $addToSet: { followers: { $each: requesters } },
          $set: { followRequests: [] },
        },
      );
    }

    const user = await this._userModel.findByIdAndUpdate(
      me._id,
      { isPrivate },
      { new: true },
    );
    return successResponse({
      res,
      message: `account is now ${isPrivate ? "private" : "public"}`,
      data: { user },
    });
  };

  /*------------------------------ Follow / Unfollow ------------------------------*/
  follow = async (req: Request, res: Response, next: NextFunction) => {
    const me = req.user!;
    const target = await this.findTarget(req.params.userId as string);
    const status = this.getFollowStatus(me, target);

    if (status === FollowStatusEnum.self)
      throw new AppError("you can't follow yourself", 400);
    if (status === FollowStatusEnum.following)
      throw new AppError("already following", 409);
    if (status === FollowStatusEnum.requested)
      throw new AppError("follow request already sent", 409);

    if (target.isPrivate) {
      await this._userModel.updateOne(
        { _id: target._id },
        { $addToSet: { followRequests: me._id } },
      );
      return successResponse({
        res,
        status: 201,
        message: "follow request sent",
        data: { followStatus: FollowStatusEnum.requested },
      });
    }

    await Promise.all([
      this._userModel.updateOne(
        { _id: target._id },
        { $addToSet: { followers: me._id } },
      ),
      this._userModel.updateOne(
        { _id: me._id },
        { $addToSet: { following: target._id } },
      ),
    ]);
    return successResponse({
      res,
      status: 201,
      message: "followed",
      data: { followStatus: FollowStatusEnum.following },
    });
  };

  unfollow = async (req: Request, res: Response, next: NextFunction) => {
    const me = req.user!;
    const target = await this.findTarget(req.params.userId as string);
    const status = this.getFollowStatus(me, target);

    if (status === FollowStatusEnum.none || status === FollowStatusEnum.self) {
      throw new AppError("you are not following this user", 400);
    }

    await Promise.all([
      this._userModel.updateOne(
        { _id: target._id },
        { $pull: { followers: me._id, followRequests: me._id } },
      ),
      this._userModel.updateOne(
        { _id: me._id },
        { $pull: { following: target._id } },
      ),
    ]);
    return successResponse({
      res,
      message:
        status === FollowStatusEnum.requested
          ? "follow request cancelled"
          : "unfollowed",
    });
  };

  removeFollower = async (req: Request, res: Response, next: NextFunction) => {
    const me = req.user!;
    const followerId = new Types.ObjectId(req.params.userId as string);
    if (!me.followers.some((id) => id.equals(followerId))) {
      throw new AppError("this user is not following you", 400);
    }
    await Promise.all([
      this._userModel.updateOne(
        { _id: me._id },
        { $pull: { followers: followerId } },
      ),
      this._userModel.updateOne(
        { _id: followerId },
        { $pull: { following: me._id } },
      ),
    ]);
    return successResponse({ res, message: "follower removed" });
  };

  /*------------------------------ Follow Requests (Private accounts) ------------------------------*/
  getFollowRequests = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    const user = await this._userModel
      .findById(req.user!._id)
      .select("followRequests")
      .populate("followRequests", PUBLIC_FIELDS);
    return successResponse({
      res,
      data: { requests: user?.followRequests ?? [] },
    });
  };

  acceptFollowRequest = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    const me = req.user!;
    const requesterId = new Types.ObjectId(req.params.userId as string);
    if (!me.followRequests.some((id) => id.equals(requesterId))) {
      throw new AppError("follow request not found", 404);
    }
    await Promise.all([
      this._userModel.updateOne(
        { _id: me._id },
        {
          $pull: { followRequests: requesterId },
          $addToSet: { followers: requesterId },
        },
      ),
      this._userModel.updateOne(
        { _id: requesterId },
        { $addToSet: { following: me._id } },
      ),
    ]);
    return successResponse({ res, message: "follow request accepted" });
  };

  rejectFollowRequest = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    const me = req.user!;
    const requesterId = new Types.ObjectId(req.params.userId as string);
    if (!me.followRequests.some((id) => id.equals(requesterId))) {
      throw new AppError("follow request not found", 404);
    }
    await this._userModel.updateOne(
      { _id: me._id },
      { $pull: { followRequests: requesterId } },
    );
    return successResponse({ res, message: "follow request rejected" });
  };

  /*------------------------------ Followers / Following lists ------------------------------*/
  private getList =
    (field: "followers" | "following") =>
    async (req: Request, res: Response, next: NextFunction) => {
      const me = req.user!;
      const { page, limit } = req.query as unknown as PaginationDTO;
      const target = await this.findTarget(req.params.userId as string);

      if (!this.canView(me, target)) {
        throw new AppError(
          "this account is private, follow to see the list",
          403,
        );
      }

      const total = target[field].length;
      const ids = target[field].slice((page - 1) * limit, page * limit);
      const users = await this._userModel
        .find({ _id: { $in: ids } })
        .select(PUBLIC_FIELDS);

      return successResponse({ res, data: { total, page, limit, users } });
    };

  getFollowers = this.getList("followers");
  getFollowing = this.getList("following");

  /*------------------------------ Search ------------------------------*/
  search = async (req: Request, res: Response, next: NextFunction) => {
    const me = req.user!;
    const { q, page, limit } = req.query as unknown as SearchDTO;

    // "ahmed ali" => كل كلمة لازم تطابق fName أو lName
    const words = q
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => new RegExp(this.escapeRegex(w), "i"));
    const filter = {
      _id: { $ne: me._id },
      isConfirmed: true,
      $and: words.map((rx) => ({ $or: [{ fName: rx }, { lName: rx }] })),
    };

    const [total, users] = await Promise.all([
      this._userModel.countDocuments(filter),
      this._userModel
        .find(filter)
        .select(PUBLIC_FIELDS)
        .sort({ fName: 1 })
        .skip((page - 1) * limit)
        .limit(limit),
    ]);

    return successResponse({ res, data: { total, page, limit, users } });
  };

  /*------------------------------ Suggestions ------------------------------*/
  suggestions = async (req: Request, res: Response, next: NextFunction) => {
    const me = req.user!;
    const { limit } = req.query as unknown as { limit: number };
    const exclude = [me._id, ...me.following];

    const fof = await this._userModel.aggregate([
      { $match: { _id: { $in: me.following } } },
      { $unwind: "$following" },
      { $match: { following: { $nin: exclude } } },
      { $group: { _id: "$following", mutualCount: { $sum: 1 } } },
      { $sort: { mutualCount: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $match: {
          "user.isConfirmed": true,
          "user.followRequests": { $ne: me._id },
        },
      },
      {
        $project: {
          mutualCount: 1,
          fName: "$user.fName",
          lName: "$user.lName",
          profileImage: "$user.profileImage",
          bio: "$user.bio",
          isPrivate: "$user.isPrivate",
        },
      },
    ]);

    let suggestions = fof;
    if (fof.length < limit) {
      const popular = await this._userModel.aggregate([
        {
          $match: {
            _id: { $nin: [...exclude, ...fof.map((u) => u._id)] },
            isConfirmed: true,
            followRequests: { $ne: me._id },
          },
        },
        { $addFields: { followersCount: { $size: "$followers" } } },
        { $sort: { followersCount: -1, createdAt: -1 } },
        { $limit: limit - fof.length },
        {
          $project: {
            fName: 1,
            lName: 1,
            profileImage: 1,
            bio: 1,
            isPrivate: 1,
            followersCount: 1,
            mutualCount: { $literal: 0 },
          },
        },
      ]);
      suggestions = [...fof, ...popular];
    }

    return successResponse({ res, data: { suggestions } });
  };
}

export default new UserService();
