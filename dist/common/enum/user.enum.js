"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FollowStatusEnum = exports.LogoutEnum = exports.OtpTypeEnum = exports.TokenTypeEnum = exports.ProviderEnum = exports.RoleEnum = exports.GenderEnum = void 0;
var GenderEnum;
(function (GenderEnum) {
    GenderEnum["male"] = "male";
    GenderEnum["female"] = "female";
})(GenderEnum || (exports.GenderEnum = GenderEnum = {}));
var RoleEnum;
(function (RoleEnum) {
    RoleEnum["user"] = "user";
    RoleEnum["admin"] = "admin";
})(RoleEnum || (exports.RoleEnum = RoleEnum = {}));
var ProviderEnum;
(function (ProviderEnum) {
    ProviderEnum["system"] = "system";
    ProviderEnum["google"] = "google";
})(ProviderEnum || (exports.ProviderEnum = ProviderEnum = {}));
var TokenTypeEnum;
(function (TokenTypeEnum) {
    TokenTypeEnum["access"] = "access";
    TokenTypeEnum["refresh"] = "refresh";
})(TokenTypeEnum || (exports.TokenTypeEnum = TokenTypeEnum = {}));
var OtpTypeEnum;
(function (OtpTypeEnum) {
    OtpTypeEnum["confirmEmail"] = "confirm_email";
    OtpTypeEnum["resetPassword"] = "reset_password";
})(OtpTypeEnum || (exports.OtpTypeEnum = OtpTypeEnum = {}));
var LogoutEnum;
(function (LogoutEnum) {
    LogoutEnum["current"] = "current";
    LogoutEnum["all"] = "all";
})(LogoutEnum || (exports.LogoutEnum = LogoutEnum = {}));
var FollowStatusEnum;
(function (FollowStatusEnum) {
    FollowStatusEnum["self"] = "self";
    FollowStatusEnum["following"] = "following";
    FollowStatusEnum["requested"] = "requested";
    FollowStatusEnum["none"] = "none";
})(FollowStatusEnum || (exports.FollowStatusEnum = FollowStatusEnum = {}));
