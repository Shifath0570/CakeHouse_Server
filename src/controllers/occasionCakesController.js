const mongoose = require('mongoose');
const occasionCakes = require('../models/occasionCakes');

const buildOccasionFilter = (paramId) => {
  if (mongoose.Types.ObjectId.isValid(paramId)) {
    return { $or: [{ _id: paramId }, { occasionCode: paramId }] };
  }
  return { occasionCode: paramId };
};

// GET /api/occasioncakes
const getAllOccasionCakes = async (req, res) => {
  try {
    const { occasion, freebiesOnly, active, q } = req.query;
    const filter = {};

    if (occasion && occasion !== 'All') {
      filter.occasion = occasion;
    }

    if (freebiesOnly === 'true') {
      filter['freeCakeOffer.enabled'] = true;
    }

    if (active === 'true') {
      filter.active = true;
    }

    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { name: regex },
        { occasion: regex },
        { occasionCode: regex },
        { 'freeCakeOffer.freeCake': regex },
        { 'freeCakeOffer.promoCode': regex },
      ];
    }

    const cakes = await occasionCakes.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ occasionCakes: cakes });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Failed to fetch occasion cakes.',
    });
  }
};

// GET /api/occasioncakes/:id
const getOccasionCakeById = async (req, res) => {
  try {
    const cake = await occasionCakes.findOne(buildOccasionFilter(req.params.id));
    if (!cake) {
      return res.status(404).json({ message: 'Occasion cake not found.' });
    }
    return res.status(200).json({ occasionCake: cake });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Failed to fetch occasion cake.',
    });
  }
};

// POST /api/occasioncakes
const createOccasionCake = async (req, res) => {
  try {
    const body = req.body;

    const price = body.pricing?.price ?? body.price;
    const image = body.media?.image ?? body.image;
    const description = body.details?.description ?? body.description;

    if (!body.name || !image || price === undefined || Number.isNaN(Number(price))) {
      return res.status(400).json({
        message: 'Cake name, valid price, image URL, and description are required.',
      });
    }

    const count = await occasionCakes.countDocuments();
    const offer = body.freeCakeOffer || {};
    const offerEnabled = Boolean(offer.enabled ?? body.includeFreeCake);

    const created = await occasionCakes.create({
      occasionCode: body.occasionCode || body.id || `OCC-${201 + count}`,
      name: String(body.name).trim(),
      occasion: body.occasion || 'Birthday',
      pricing: {
        price: Number(price),
        currency: body.pricing?.currency || 'BDT',
      },
      specs: {
        weight: body.specs?.weight || body.weight || '2.0 lbs',
        freePerk: String(body.specs?.freePerk ?? body.freePerk ?? '').trim(),
      },
      media: {
        image: String(image).trim(),
        altText: String(body.media?.altText || body.name).trim(),
      },
      details: {
        description: String(description || '').trim(),
      },
      freeCakeOffer: offerEnabled
        ? {
            enabled: true,
            freeCake: String(offer.freeCake ?? body.freeCakeType ?? '').trim(),
            minOrderAmount: Number(offer.minOrderAmount ?? body.minOrderAmount) || 0,
            promoCode:
              (offer.promoCode ?? body.promoCode)
                ? String(offer.promoCode ?? body.promoCode).trim().toUpperCase()
                : null,
            freeDelivery: Boolean(offer.freeDelivery ?? body.freeDelivery),
          }
        : {
            enabled: false,
            freeCake: '',
            minOrderAmount: 0,
            promoCode: null,
            freeDelivery: false,
          },
      status: body.status || 'published',
      active: body.active !== undefined ? Boolean(body.active) : true,
    });

    return res.status(201).json({
      message: 'Occasion cake created successfully.',
      occasionCake: created,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Failed to create occasion cake.',
    });
  }
};

// PUT /api/occasioncakes/:id
const updateOccasionCake = async (req, res) => {
  try {
    const body = req.body;
    const updates = {};

    if (body.name !== undefined) updates.name = String(body.name).trim();
    if (body.occasion !== undefined) updates.occasion = body.occasion;
    if (body.status !== undefined) updates.status = body.status;
    if (body.active !== undefined) updates.active = Boolean(body.active);

    if (body.price !== undefined || body.pricing?.price !== undefined) {
      updates['pricing.price'] = Number(body.pricing?.price ?? body.price);
    }
    if (body.weight !== undefined || body.specs?.weight !== undefined) {
      updates['specs.weight'] = body.specs?.weight ?? body.weight;
    }
    if (body.freePerk !== undefined || body.specs?.freePerk !== undefined) {
      updates['specs.freePerk'] = String(
        body.specs?.freePerk ?? body.freePerk
      ).trim();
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

    if (body.freeCakeOffer !== undefined) {
      const offer = body.freeCakeOffer;
      updates.freeCakeOffer = {
        enabled: Boolean(offer.enabled),
        freeCake: String(offer.freeCake || '').trim(),
        minOrderAmount: Number(offer.minOrderAmount) || 0,
        promoCode: offer.promoCode
          ? String(offer.promoCode).trim().toUpperCase()
          : null,
        freeDelivery: Boolean(offer.freeDelivery),
      };
    }

    const updated = await occasionCakes.findOneAndUpdate(
      buildOccasionFilter(req.params.id),
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Occasion cake not found.' });
    }

    return res.status(200).json({
      message: 'Occasion cake updated successfully.',
      occasionCake: updated,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Failed to update occasion cake.',
    });
  }
};

// DELETE /api/occasioncakes/:id
const deleteOccasionCake = async (req, res) => {
  try {
    const deleted = await occasionCakes.findOneAndDelete(
      buildOccasionFilter(req.params.id)
    );

    if (!deleted) {
      return res.status(404).json({ message: 'Occasion cake not found.' });
    }

    return res.status(200).json({
      message: 'Occasion cake deleted successfully.',
      occasionCake: deleted,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Failed to delete occasion cake.',
    });
  }
};

module.exports = { getAllOccasionCakes, getOccasionCakeById, createOccasionCake, updateOccasionCake, deleteOccasionCake,};