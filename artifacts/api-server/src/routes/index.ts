import { Router, type IRouter } from "express";
import healthRouter from "./health";
import failuresRouter from "./failures";
import researchDebtRouter from "./research-debt";
import improvementsRouter from "./improvements";
import experimentsRouter from "./experiments";
import knowledgeBaseRouter from "./knowledge-base";
import validationsRouter from "./validations";
import simulationsRouter from "./simulations";
import dataRequestsRouter from "./data-requests";
import modelsRouter from "./models";
import observationsRouter from "./observations";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(failuresRouter);
router.use(researchDebtRouter);
router.use(improvementsRouter);
router.use(experimentsRouter);
router.use(knowledgeBaseRouter);
router.use(validationsRouter);
router.use(simulationsRouter);
router.use(dataRequestsRouter);
router.use(modelsRouter);
router.use(observationsRouter);

export default router;
