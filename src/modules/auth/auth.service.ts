import { AppError } from "../../common/utils/globalErrorHandling";
import { type Request, type Response, type NextFunction } from "express";
import userModel, { IUser } from "../../DB/models/user.model";
import { signUpSchema } from "./auth.validation";
import { HydratedDocument, Types } from "mongoose";

class AuthService {
  private readonly _userModel = userModel;
  constructor() {}
  signUp = async (req: Request, res: Response, next: NextFunction) => {
    const { fName, lName, email, password, gender, phone }: IUser = req.body;
    const emailExists = await this._userModel.findOne({ email } as any);
    if (emailExists) {
      throw new AppError("Email Already Exist", 409);
    }

    const user: HydratedDocument<IUser> = await this._userModel.create({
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
export default new AuthService();
