import { Router, type IRouter } from "express";
import healthRouter from "./health";
import storeRouter from "./store";
import authRouter from "./auth";

const router: IRouter = Router();

router.use(healthRouter);
router.use(storeRouter);
router.use(authRouter);

export default router;
