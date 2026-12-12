"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validation = void 0;
const globalErrorHandling_1 = require("../utils/globalErrorHandling");
const validation = (schema) => {
    return (req, res, next) => {
        const errors = [];
        for (const key of Object.keys(schema)) {
            const result = schema[key].safeParse(req[key]);
            if (!result.success) {
                for (const issue of result.error.issues) {
                    errors.push({
                        key,
                        path: issue.path.join("."),
                        message: issue.message,
                    });
                }
            }
            else if (key !== "headers") {
                Object.defineProperty(req, key, {
                    value: result.data,
                    writable: true,
                    configurable: true,
                });
            }
        }
        if (errors.length)
            throw new globalErrorHandling_1.AppError("validation error", 400, errors);
        next();
    };
};
exports.validation = validation;
