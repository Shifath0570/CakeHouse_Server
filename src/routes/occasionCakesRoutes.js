const express = require('express');
const router = express.Router();

const { getAllOccasionCakes, getOccasionCakeById, createOccasionCake, updateOccasionCake, deleteOccasionCake,} = require('../controllers/occasionCakesController');

// Public routes to get all occasion cakes or a single occasion cake
router.get('/', getAllOccasionCakes);
router.get('/:id', getOccasionCakeById);

// Admin routes to create, update, and delete occasion cakes
router.post('/', createOccasionCake);
router.put('/:id', updateOccasionCake);
router.delete('/:id', deleteOccasionCake);

module.exports = router;