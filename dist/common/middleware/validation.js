"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validation = void 0;
const globalErrorHandling_1 = require("../utils/globalErrorHandling");
const validation = (schema) => {
    return async (req, res, next) => {
        const ResultError = [];
        for (const key of Object.keys(schema)) {
            if (!schema[key])
                continue;
            const result = schema[key].safeParse(req[key]);
            if (!result.success) {
                ResultError.push(result.error.message);
            }
        }
        if (ResultError.length > 0) {
            throw new globalErrorHandling_1.AppError(JSON.parse(ResultError.join(",")), 400);
        }
        next();
    };
};
exports.validation = validation;
