
const mongoose = require('mongoose');
const allCakes = require('../models/allCakes');

const buildCakeFilter = (paramId) => {
  if (mongoose.Types.ObjectId.isValid(paramId)) {
    return { $or: [{ _id: paramId }, { cakeCode: paramId }] };
  }
  return { cakeCode: paramId };
};

// GET /api/cakes
const getAllCakes = async (req, res) => {
  try {
    const { category, q, eggless, inStock, status } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (eggless === 'true') {
      filter.egglessAvailable = true;
    }

    if (inStock === 'true') {
      filter.inStock = true;
    }

    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { name: regex },
        { category: regex },
        { flavor: regex },
        { cakeCode: regex },
      ];
    }

    const cakes = await allCakes.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ cakes });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Failed to fetch cakes.',
    });
  }
};

// GET /api/cakes/:id
const getCakeById = async (req, res) => {
  try {
    const cake = await allCakes.findOne(buildCakeFilter(req.params.id));
    if (!cake) {
      return res.status(404).json({ message: 'Cake not found.' });
    }
    return res.status(200).json({ cake });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Failed to fetch cake.',
    });
  }
};

// POST /api/cakes
const createCake = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: 'Database is not connected.',
      });
    }

    const body = req.body;
    const price = body.price;
    const image = body.image;
    const description = body.description;

    if (
      !String(body.name || '').trim() ||
      !String(image || '').trim() ||
      !String(description || '').trim() ||
      price === undefined ||
      price === '' ||
      Number.isNaN(Number(price))
    ) {
      return res.status(400).json({
        message: 'Cake name, price, image URL, and description are required.',
      });
    }

    const count = await allCakes.countDocuments();

    const cake = await allCakes.create({
      cakeCode: body.cakeCode || body.id || `CAKE-${101 + count}`,
      name: String(body.name).trim(),
      category: body.category || 'Birthday',
      price: Number(price),
      discountPrice:
        body.discountPrice !== null &&
        body.discountPrice !== undefined &&
        body.discountPrice !== ''
          ? Number(body.discountPrice)
          : null,
      currency: body.currency || 'BDT',
      weight: body.weight || '1.5 lbs',
      flavor: body.flavor || 'Belgian Chocolate',
      badge: body.badge || 'Bestseller',
      image: String(image).trim(),
      altText: String(body.altText || body.name).trim(),
      description: String(description).trim(),
      ingredients: String(body.ingredients || '').trim(),
      egglessAvailable:
        body.egglessAvailable !== undefined
          ? Boolean(body.egglessAvailable)
          : true,
      status: 'pending',
      inStock: body.inStock !== undefined ? Boolean(body.inStock) : true,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });

    console.log(
      'Inserted into:',
      mongoose.connection.name,
      allCakes.collection.name,
      cake._id
    );

    return res.status(201).json({
      message: 'Cake created successfully.',
      cake,
    });
  } catch (error) {
    console.error('createCake error:', error);
    return res.status(500).json({
      message: error.message || 'Failed to create cake.',
    });
  }
};

// PUT /api/cakes/:id
const updateCake = async (req, res) => {
  try {
    const body = req.body;
    const updates = {};

    if (body.cakeCode !== undefined) updates.cakeCode = String(body.cakeCode).trim();
    if (body.name !== undefined) updates.name = String(body.name).trim();
    if (body.category !== undefined) updates.category = body.category;
    if (body.price !== undefined) updates.price = Number(body.price);
    if (body.discountPrice !== undefined) {
      updates.discountPrice =
        body.discountPrice === null || body.discountPrice === ''
          ? null
          : Number(body.discountPrice);
    }
    if (body.currency !== undefined) updates.currency = body.currency;
    if (body.weight !== undefined) updates.weight = body.weight;
    if (body.flavor !== undefined) updates.flavor = body.flavor;
    if (body.badge !== undefined) updates.badge = body.badge;
    if (body.image !== undefined) updates.image = String(body.image).trim();
    if (body.altText !== undefined) updates.altText = String(body.altText).trim();
    if (body.description !== undefined) {
      updates.description = String(body.description).trim();
    }
    if (body.ingredients !== undefined) {
      updates.ingredients = String(body.ingredients).trim();
    }
    if (body.egglessAvailable !== undefined) {
      updates.egglessAvailable = Boolean(body.egglessAvailable);
    }
    if (body.status === 'pending' || body.status === 'published') {
      updates.status = body.status;
    }
    if (body.inStock !== undefined) updates.inStock = Boolean(body.inStock);
    if (body.isActive !== undefined) updates.isActive = Boolean(body.isActive);

    const updatedCake = await allCakes.findOneAndUpdate(
      buildCakeFilter(req.params.id),
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedCake) {
      return res.status(404).json({ message: 'Cake not found.' });
    }

    return res.status(200).json({
      message: 'Cake updated successfully.',
      cake: updatedCake,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Failed to update cake.',
    });
  }
};

// DELETE /api/cakes/:id
const deleteCake = async (req, res) => {
  try {
    const deletedCake = await allCakes.findOneAndDelete(
      buildCakeFilter(req.params.id)
    );

    if (!deletedCake) {
      return res.status(404).json({ message: 'Cake not found.' });
    }

    return res.status(200).json({
      message: 'Cake deleted successfully.',
      cake: deletedCake,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Failed to delete cake.',
    });
  }
};

module.exports = {
  getAllCakes,
  getCakeById,
  createCake,
  updateCake,
  deleteCake,
};



