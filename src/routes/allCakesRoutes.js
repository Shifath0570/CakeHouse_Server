const express = require('express');
const router = express.Router();

const {getAllCakes, getCakeById, createCake, updateCake, deleteCake,} = require('../controllers/allCakesController');

// Public routes to view cakes
router.get('/', getAllCakes);
router.get('/:id', getCakeById);

// Admin / catalog management routes
router.post('/', createCake);
router.put('/:id', updateCake);
router.delete('/:id', deleteCake);

module.exports = router;



