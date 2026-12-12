import {
  Schema,
  model,
  models,
  type Model,
  type Types,
  type HydratedDocument,
} from "mongoose";
import {
  GenderEnum,
  ProviderEnum,
  RoleEnum,
} from "../../common/enum/user.enum";
import { decrypt } from "../../common/security/encrypt";

export interface IUser {
  _id: Types.ObjectId;
  fName: string;
  lName: string;
  email: string;
  password?: string;
  gender?: GenderEnum;
  role?: RoleEnum;
  provider: ProviderEnum;
  phone?: string;
  bio?: string;
  profileImage?: string;
  isConfirmed: boolean;
  changeCredentialAt?: Date;

  // privacy + follow system
  isPrivate: boolean;
  followers: Types.ObjectId[];
  following: Types.ObjectId[];
  followRequests: Types.ObjectId[]; // pending requests (private accounts only)

  createdAt?: Date;
  updatedAt?: Date;
}

export type UserDocument = HydratedDocument<IUser>;

const userSchema = new Schema<IUser>(
  {
    fName: {
      type: String,
      trim: true,
      minLength: 3,
      maxLength: 20,
      required: true,
    },
    lName: {
      type: String,
      trim: true,
      minLength: 3,
      maxLength: 20,
      required: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      required: true,
    },
    password: {
      type: String,
      // password مطلوب بس لو اليوزر عامل signup عادي مش Google
      required: function (this: IUser) {
        return this.provider === ProviderEnum.system;
      },
    },
    gender: {
      type: String,
      enum: Object.values(GenderEnum),
      default: GenderEnum.male,
    },
    role: {
      type: String,
      enum: Object.values(RoleEnum),
      default: RoleEnum.user,
    },
    provider: {
      type: String,
      enum: Object.values(ProviderEnum),
      default: ProviderEnum.system,
    },
    phone: String, // stored encrypted
    bio: { type: String, maxLength: 160 },
    profileImage: String,
    isConfirmed: { type: Boolean, default: false },
    changeCredentialAt: Date,

    isPrivate: { type: Boolean, default: false },
    followers: [{ type: Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: Schema.Types.ObjectId, ref: "User" }],
    followRequests: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret: Record<string, any>) {
        delete ret.password;
        delete ret.__v;
        if (ret.phone) ret.phone = decrypt(ret.phone);
        return ret;
      },
    },
    toObject: { virtuals: true },
  },
);

userSchema.virtual("userName").get(function (this: IUser) {
  return `${this.fName} ${this.lName}`;
});

userSchema.index({ fName: 1, lName: 1 });

const userModel =
  (models.User as Model<IUser>) || model<IUser>("User", userSchema);
export default userModel;
