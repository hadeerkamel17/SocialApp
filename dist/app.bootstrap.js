"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const config_service_1 = require("./config/config.service");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = require("express-rate-limit");
const globalErrorHandling_1 = require("./common/utils/globalErrorHandling");
const auth_controller_1 = __importDefault(require("./modules/auth/auth.controller"));
const user_controller_1 = __importDefault(require("./modules/users/user.controller"));
const connectionDB_1 = __importDefault(require("./DB/connectionDB"));
const connection_redis_1 = __importDefault(require("./DB/connection.redis"));
const app = (0, express_1.default)();
const port = config_service_1.PORT;
const Limiter = (0, express_rate_limit_1.rateLimit)({
    windowMs: 60 * 5 * 1000,
    limit: 100,
    message: { success: false, message: "Too Many Request,Game Over....." },
});
const bootsrap = async () => {
    app.use(express_1.default.json(), (0, cors_1.default)(), (0, helmet_1.default)(), Limiter);
    await (0, connectionDB_1.default)();
    await (0, connection_redis_1.default)();
    app.get("/", (req, res, next) => {
        res.status(200).json({ message: "Hello on my App" });
    });
    app.use("/auth", auth_controller_1.default);
    app.use("/users", user_controller_1.default);
    app.use("/*demo", (req, res, next) => {
        throw new globalErrorHandling_1.AppError(`URl:${req.originalUrl} with method:${req.method} not found`, 404);
    });
    app.use(globalErrorHandling_1.GlobalErrorHandling);
    app.listen(port, () => {
        console.log(`server is running on port ${port}`);
    });
};
exports.default = bootsrap;
