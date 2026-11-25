"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const globalErrorHandling_1 = require("../../common/utils/globalErrorHandling");
const user_model_1 = __importDefault(require("../../DB/models/user.model"));
class AuthService {
    _userModel = user_model_1.default;
    constructor() { }
    signUp = async (req, res, next) => {
        const { fName, lName, email, password, gender, phone } = req.body;
        const emailExists = await this._userModel.findOne({ email });
        if (emailExists) {
            throw new globalErrorHandling_1.AppError("Email Already Exist", 409);
        }
        const user = await this._userModel.create({
            fName,
            lName,
            email,
            gender,
            password,
            phone,
        });
        res.status(200).json({ message: "done", user });
    };
}
exports.default = new AuthService();
