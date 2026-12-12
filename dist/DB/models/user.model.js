"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const user_enum_1 = require("../../common/enum/user.enum");
const encrypt_1 = require("../../common/security/encrypt");
const userSchema = new mongoose_1.Schema({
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
        required: function () {
            return this.provider === user_enum_1.ProviderEnum.system;
        },
    },
    gender: {
        type: String,
        enum: Object.values(user_enum_1.GenderEnum),
        default: user_enum_1.GenderEnum.male,
    },
    role: {
        type: String,
        enum: Object.values(user_enum_1.RoleEnum),
        default: user_enum_1.RoleEnum.user,
    },
    provider: {
        type: String,
        enum: Object.values(user_enum_1.ProviderEnum),
        default: user_enum_1.ProviderEnum.system,
    },
    phone: String,
    bio: { type: String, maxLength: 160 },
    profileImage: String,
    isConfirmed: { type: Boolean, default: false },
    changeCredentialAt: Date,
    isPrivate: { type: Boolean, default: false },
    followers: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "User" }],
    followRequests: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "User" }],
}, {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: {
        virtuals: true,
        transform(_doc, ret) {
            delete ret.password;
            delete ret.__v;
            if (ret.phone)
                ret.phone = (0, encrypt_1.decrypt)(ret.phone);
            return ret;
        },
    },
    toObject: { virtuals: true },
});
userSchema.virtual("userName").get(function () {
    return `${this.fName} ${this.lName}`;
});
userSchema.index({ fName: 1, lName: 1 });
const userModel = mongoose_1.models.User || (0, mongoose_1.model)("User", userSchema);
exports.default = userModel;
