import { Router } from 'express';
import { toggleFavourite, getSavedMentors, checkFavourite } from '../controllers/favourites.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const favouritesRouter = Router();

// GET  /api/favourites              — list all saved mentors
favouritesRouter.get('/', authenticateToken, getSavedMentors);

// GET  /api/favourites/check/:mentorId — check if a mentor is saved
favouritesRouter.get('/check/:mentorId', authenticateToken, checkFavourite);

// POST /api/favourites/toggle/:mentorId — toggle save/unsave
favouritesRouter.post('/toggle/:mentorId', authenticateToken, toggleFavourite);

export default favouritesRouter;