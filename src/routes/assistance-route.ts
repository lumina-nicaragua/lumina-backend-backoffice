import { AssistanceController } from '@/infrastructure/rest/controllers/assistance-controller';
import { Hono } from 'hono';
import Container from 'typedi';

const controller = Container.get(AssistanceController)
export const assistanceRoute = new Hono()

assistanceRoute.post('/create', controller.createAssistance)
assistanceRoute.get('/by-course/:courseId/:date', controller.getByCourseId)