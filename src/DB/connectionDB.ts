import mongoose from "mongoose";
import { DB_URI } from "../config/config.service";

const connectionDB = async () => {
  await mongoose
    .connect(DB_URI)
    .then(() => {
      console.log(`DB connected Successfully `);
    })
    .catch((err: any) => {
      console.log(`DB connected Failed`);
    });
};

export default connectionDB;
