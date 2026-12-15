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
      filter['dietary.egglessAvailable'] = true;
    }

    if (inStock === 'true') {
      filter.inStock = true;
    }

    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { name: regex },
        { category: regex },
        { 'specs.flavor': regex },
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
    const body = req.body;

    const price = body.pricing?.price ?? body.price;
    const image = body.media?.image ?? body.image;
    const description = body.details?.description ?? body.description;

    if (!body.name || !image || price === undefined || Number.isNaN(Number(price))) {
      return res.status(400).json({
        message: 'Cake name, price, image URL, and description are required.',
      });
    }

    const count = await allCakes.countDocuments();

    const cake = await allCakes.create({
      cakeCode: body.cakeCode || body.id || `CAKE-${101 + count}`,
      name: String(body.name).trim(),
      category: body.category || 'Birthday',
      pricing: {
        price: Number(price),
        discountPrice:
          (body.pricing?.discountPrice ?? body.discountPrice) !== null &&
          (body.pricing?.discountPrice ?? body.discountPrice) !== undefined &&
          (body.pricing?.discountPrice ?? body.discountPrice) !== ''
            ? Number(body.pricing?.discountPrice ?? body.discountPrice)
            : null,
        currency: body.pricing?.currency || 'BDT',
      },
      specs: {
        weight: body.specs?.weight || body.weight || '1.5 lbs',
        flavor: body.specs?.flavor || body.flavor || 'Belgian Chocolate',
        badge: body.specs?.badge || body.badge || 'Bestseller',
      },
      media: {
        image: String(image).trim(),
        altText: String(body.media?.altText || body.name).trim(),
      },
      details: {
        description: String(description || '').trim(),
        ingredients: String(
          body.details?.ingredients ?? body.ingredients ?? ''
        ).trim(),
      },
      dietary: {
        egglessAvailable: Boolean(
          body.dietary?.egglessAvailable ?? body.egglessAvailable ?? true
        ),
      },
      status: body.status || 'published',
      inStock: body.inStock !== undefined ? Boolean(body.inStock) : true,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });

    console.log('Inserted into:', mongoose.connection.name, allCakes.collection.name, cake._id);

    return res.status(201).json({
      message: 'Cake created successfully.',
      cake,
    });
  } catch (error) {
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

    if (body.name !== undefined) updates.name = String(body.name).trim();
    if (body.category !== undefined) updates.category = body.category;
    if (body.status !== undefined) updates.status = body.status;
    if (body.inStock !== undefined) updates.inStock = Boolean(body.inStock);
    if (body.isActive !== undefined) updates.isActive = Boolean(body.isActive);

    if (body.price !== undefined || body.pricing?.price !== undefined) {
      updates['pricing.price'] = Number(body.pricing?.price ?? body.price);
    }
    if (
      body.discountPrice !== undefined ||
      body.pricing?.discountPrice !== undefined
    ) {
      const rawDiscount = body.pricing?.discountPrice ?? body.discountPrice;
      updates['pricing.discountPrice'] =
        rawDiscount === null || rawDiscount === '' ? null : Number(rawDiscount);
    }

    if (body.weight !== undefined || body.specs?.weight !== undefined) {
      updates['specs.weight'] = body.specs?.weight ?? body.weight;
    }
    if (body.flavor !== undefined || body.specs?.flavor !== undefined) {
      updates['specs.flavor'] = body.specs?.flavor ?? body.flavor;
    }
    if (body.badge !== undefined || body.specs?.badge !== undefined) {
      updates['specs.badge'] = body.specs?.badge ?? body.badge;
    }

    if (body.image !== undefined || body.media?.image !== undefined) {
      updates['media.image'] = String(body.media?.image ?? body.image).trim();
    }

    if (
      body.description !== undefined ||
      body.details?.description !== undefined
    ) {
      updates['details.description'] = String(
        body.details?.description ?? body.description
      ).trim();
    }
    if (
      body.ingredients !== undefined ||
      body.details?.ingredients !== undefined
    ) {
      updates['details.ingredients'] = String(
        body.details?.ingredients ?? body.ingredients
      ).trim();
    }

    if (
      body.egglessAvailable !== undefined ||
      body.dietary?.egglessAvailable !== undefined
    ) {
      updates['dietary.egglessAvailable'] = Boolean(
        body.dietary?.egglessAvailable ?? body.egglessAvailable
      );
    }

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

module.exports = { getAllCakes, getCakeById, createCake, updateCake, deleteCake,};