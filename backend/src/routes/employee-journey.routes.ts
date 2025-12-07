import { Router } from 'express';
import { EmployeeJourneyController } from '../controllers/employee-journey.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new EmployeeJourneyController();

router.use(authenticate);

// Employee Journeys
router.post('/', controller.createEmployeeJourney.bind(controller) as any);
router.get('/', controller.getEmployeeJourneys.bind(controller) as any);
router.get('/:id', controller.getEmployeeJourneyById.bind(controller) as any);
router.put('/:id', controller.updateEmployeeJourney.bind(controller) as any);
router.delete('/:id', controller.deleteEmployeeJourney.bind(controller) as any);

// Employee Journey Steps
router.post('/:journeyId/steps', controller.createEmployeeJourneyStep.bind(controller) as any);
router.get('/:journeyId/steps', controller.getEmployeeJourneySteps.bind(controller) as any);
router.get('/steps/:id', controller.getEmployeeJourneyStepById.bind(controller) as any);
router.put('/steps/:id', controller.updateEmployeeJourneyStep.bind(controller) as any);
router.delete('/steps/:id', controller.deleteEmployeeJourneyStep.bind(controller) as any);

// Employee Journey Instances
router.post('/instances', controller.createEmployeeJourneyInstance.bind(controller) as any);
router.get('/instances', controller.getEmployeeJourneyInstances.bind(controller) as any);
router.get('/instances/:id', controller.getEmployeeJourneyInstanceById.bind(controller) as any);
router.put('/instances/:id', controller.updateEmployeeJourneyInstance.bind(controller) as any);
router.delete('/instances/:id', controller.deleteEmployeeJourneyInstance.bind(controller) as any);

// Employee Journey Step Instances
router.put('/step-instances/:id', controller.updateEmployeeJourneyStepInstance.bind(controller) as any);
router.get('/step-instances/:id', controller.getEmployeeJourneyStepInstanceById.bind(controller) as any);

export default router;

