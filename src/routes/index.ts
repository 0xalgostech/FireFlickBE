import { authRouter } from "./auth";
import { collectionRouter } from "./collection";
import { flickRouter } from "./flick";
import { adminRouter } from "./admin";
import { participationRouter } from "./participation";

import { verifyToken } from "../middlewares/authJWT";

export const indexRouter = (app : any) => {
    app.use("/api/auth", authRouter);
    app.use("/api/collection", verifyToken, collectionRouter);
    app.use("/api/flick", verifyToken, flickRouter);
    app.use("/api/admin", verifyToken, adminRouter);
    app.use("/api/participt", verifyToken, participationRouter);
}