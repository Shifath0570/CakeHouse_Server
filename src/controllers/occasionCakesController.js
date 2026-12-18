
// const mongoose = require('mongoose');
// const occasionCakes = require('../models/occasionCakes');

// const buildOccasionFilter = (paramId) => {
//   if (mongoose.Types.ObjectId.isValid(paramId)) {
//     return { $or: [{ _id: paramId }, { occasionCode: paramId }] };
//   }
//   return { occasionCode: paramId };
// };

// // GET /api/occasioncakes
// const getAllOccasionCakes = async (req, res) => {
//   try {
//     const { occasion, freebiesOnly, active, status, q } = req.query;
//     const filter = {};

//     if (occasion && occasion !== 'All') {
//       filter.occasion = occasion;
//     }

//     if (status && status !== 'All') {
//       filter.status = status;
//     }

//     if (freebiesOnly === 'true') {
//       filter.enabled = true;
//     }

//     if (active === 'true') {
//       filter.active = true;
//     }

//     if (q && q.trim()) {
//       const regex = new RegExp(q.trim(), 'i');
//       filter.$or = [
//         { name: regex },
//         { occasion: regex },
//         { occasionCode: regex },
//         { freeCake: regex },
//         { promoCode: regex },
//       ];
//     }

//     const cakes = await occasionCakes.find(filter).sort({ createdAt: -1 });
//     return res.status(200).json({ occasionCakes: cakes });
//   } catch (error) {
//     return res.status(500).json({
//       message: error.message || 'Failed to fetch occasion cakes.',
//     });
//   }
// };

// // GET /api/occasioncakes/:id
// const getOccasionCakeById = async (req, res) => {
//   try {
//     const cake = await occasionCakes.findOne(buildOccasionFilter(req.params.id));
//     if (!cake) {
//       return res.status(404).json({ message: 'Occasion cake not found.' });
//     }
//     return res.status(200).json({ occasionCake: cake });
//   } catch (error) {
//     return res.status(500).json({
//       message: error.message || 'Failed to fetch occasion cake.',
//     });
//   }
// };

// // POST /api/occasioncakes
// const createOccasionCake = async (req, res) => {
//   try {
//     if (mongoose.connection.readyState !== 1) {
//       return res.status(503).json({
//         message: 'Database is not connected.',
//       });
//     }

//     const body = req.body;
//     const price = body.price;
//     const image = body.image;
//     const description = body.description;

//     if (
//       !String(body.name || '').trim() ||
//       !String(image || '').trim() ||
//       !String(description || '').trim() ||
//       price === undefined ||
//       price === '' ||
//       Number.isNaN(Number(price))
//     ) {
//       return res.status(400).json({
//         message: 'Cake name, valid price, image URL, and description are required.',
//       });
//     }

//     const count = await occasionCakes.countDocuments();
//     const offerEnabled = Boolean(body.enabled ?? body.includeFreeCake);

//     const created = await occasionCakes.create({
//       occasionCode: body.occasionCode || body.id || `OCC-${201 + count}`,
//       name: String(body.name).trim(),
//       occasion: body.occasion || 'Birthday',
//       price: Number(price),
//       currency: body.currency || 'BDT',
//       weight: body.weight || '2.0 lbs',
//       freePerk: String(body.freePerk || '').trim(),
//       image: String(image).trim(),
//       altText: String(body.altText || body.name).trim(),
//       description: String(description).trim(),
//       enabled: offerEnabled,
//       freeCake: offerEnabled
//         ? String(body.freeCake ?? body.freeCakeType ?? '').trim()
//         : '',
//       minOrderAmount: offerEnabled ? Number(body.minOrderAmount) || 0 : 0,
//       promoCode:
//         offerEnabled && body.promoCode
//           ? String(body.promoCode).trim().toUpperCase()
//           : null,
//       freeDelivery: offerEnabled ? Boolean(body.freeDelivery) : false,
//       status: body.status || 'published',
//       active: body.active !== undefined ? Boolean(body.active) : true,
//     });

//     console.log(
//       'Inserted into:',
//       mongoose.connection.name,
//       occasionCakes.collection.name,
//       created._id
//     );

//     return res.status(201).json({
//       message: 'Occasion cake created successfully.',
//       occasionCake: created,
//     });
//   } catch (error) {
//     console.error('createOccasionCake error:', error);
//     return res.status(500).json({
//       message: error.message || 'Failed to create occasion cake.',
//     });
//   }
// };

// // PUT /api/occasioncakes/:id
// const updateOccasionCake = async (req, res) => {
//   try {
//     const body = req.body;
//     const updates = {};

//     if (body.occasionCode !== undefined) {
//       updates.occasionCode = String(body.occasionCode).trim();
//     }
//     if (body.name !== undefined) updates.name = String(body.name).trim();
//     if (body.occasion !== undefined) updates.occasion = body.occasion;
//     if (body.price !== undefined) updates.price = Number(body.price);
//     if (body.currency !== undefined) updates.currency = body.currency;
//     if (body.weight !== undefined) updates.weight = body.weight;
//     if (body.freePerk !== undefined) {
//       updates.freePerk = String(body.freePerk).trim();
//     }
//     if (body.image !== undefined) updates.image = String(body.image).trim();
//     if (body.altText !== undefined) {
//       updates.altText = String(body.altText).trim();
//     }
//     if (body.description !== undefined) {
//       updates.description = String(body.description).trim();
//     }

//     if (body.enabled !== undefined || body.includeFreeCake !== undefined) {
//       updates.enabled = Boolean(body.enabled ?? body.includeFreeCake);
//     }
//     if (body.freeCake !== undefined || body.freeCakeType !== undefined) {
//       updates.freeCake = String(
//         body.freeCake ?? body.freeCakeType ?? ''
//       ).trim();
//     }
//     if (body.minOrderAmount !== undefined) {
//       updates.minOrderAmount = Number(body.minOrderAmount) || 0;
//     }
//     if (body.promoCode !== undefined) {
//       updates.promoCode = body.promoCode
//         ? String(body.promoCode).trim().toUpperCase()
//         : null;
//     }
//     if (body.freeDelivery !== undefined) {
//       updates.freeDelivery = Boolean(body.freeDelivery);
//     }

//     if (body.status !== undefined) updates.status = body.status;
//     if (body.active !== undefined) updates.active = Boolean(body.active);

//     const updated = await occasionCakes.findOneAndUpdate(
//       buildOccasionFilter(req.params.id),
//       { $set: updates },
//       { new: true, runValidators: true }
//     );

//     if (!updated) {
//       return res.status(404).json({ message: 'Occasion cake not found.' });
//     }

//     return res.status(200).json({
//       message: 'Occasion cake updated successfully.',
//       occasionCake: updated,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       message: error.message || 'Failed to update occasion cake.',
//     });
//   }
// };

// // DELETE /api/occasioncakes/:id
// const deleteOccasionCake = async (req, res) => {
//   try {
//     const deleted = await occasionCakes.findOneAndDelete(
//       buildOccasionFilter(req.params.id)
//     );

//     if (!deleted) {
//       return res.status(404).json({ message: 'Occasion cake not found.' });
//     }

//     return res.status(200).json({
//       message: 'Occasion cake deleted successfully.',
//       occasionCake: deleted,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       message: error.message || 'Failed to delete occasion cake.',
//     });
//   }
// };

// module.exports = { getAllOccasionCakes, getOccasionCakeById, createOccasionCake, updateOccasionCake, deleteOccasionCake,};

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
    const { occasion, freebiesOnly, active, status, q } = req.query;
    const filter = {};

    if (occasion && occasion !== 'All') {
      filter.occasion = occasion;
    }

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (freebiesOnly === 'true') {
      filter.enabled = true;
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
        { freeCake: regex },
        { promoCode: regex },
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
        message: 'Cake name, valid price, image URL, and description are required.',
      });
    }

    const count = await occasionCakes.countDocuments();
    const offerEnabled = Boolean(body.enabled ?? body.includeFreeCake);

    const created = await occasionCakes.create({
      occasionCode: body.occasionCode || body.id || `OCC-${201 + count}`,
      name: String(body.name).trim(),
      occasion: body.occasion || 'Birthday',
      price: Number(price),
      currency: body.currency || 'BDT',
      weight: body.weight || '2.0 lbs',
      freePerk: String(body.freePerk || '').trim(),
      image: String(image).trim(),
      altText: String(body.altText || body.name).trim(),
      description: String(description).trim(),
      enabled: offerEnabled,
      freeCake: offerEnabled
        ? String(body.freeCake ?? body.freeCakeType ?? '').trim()
        : '',
      minOrderAmount: offerEnabled ? Number(body.minOrderAmount) || 0 : 0,
      promoCode:
        offerEnabled && body.promoCode
          ? String(body.promoCode).trim().toUpperCase()
          : null,
      freeDelivery: offerEnabled ? Boolean(body.freeDelivery) : false,
      status: 'pending',
      active: body.active !== undefined ? Boolean(body.active) : true,
    });

    console.log(
      'Inserted into:',
      mongoose.connection.name,
      occasionCakes.collection.name,
      created._id
    );

    return res.status(201).json({
      message: 'Occasion cake created successfully.',
      occasionCake: created,
    });
  } catch (error) {
    console.error('createOccasionCake error:', error);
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

    if (body.occasionCode !== undefined) {
      updates.occasionCode = String(body.occasionCode).trim();
    }
    if (body.name !== undefined) updates.name = String(body.name).trim();
    if (body.occasion !== undefined) updates.occasion = body.occasion;
    if (body.price !== undefined) updates.price = Number(body.price);
    if (body.currency !== undefined) updates.currency = body.currency;
    if (body.weight !== undefined) updates.weight = body.weight;
    if (body.freePerk !== undefined) {
      updates.freePerk = String(body.freePerk).trim();
    }
    if (body.image !== undefined) updates.image = String(body.image).trim();
    if (body.altText !== undefined) {
      updates.altText = String(body.altText).trim();
    }
    if (body.description !== undefined) {
      updates.description = String(body.description).trim();
    }

    if (body.enabled !== undefined || body.includeFreeCake !== undefined) {
      updates.enabled = Boolean(body.enabled ?? body.includeFreeCake);
    }
    if (body.freeCake !== undefined || body.freeCakeType !== undefined) {
      updates.freeCake = String(
        body.freeCake ?? body.freeCakeType ?? ''
      ).trim();
    }
    if (body.minOrderAmount !== undefined) {
      updates.minOrderAmount = Number(body.minOrderAmount) || 0;
    }
    if (body.promoCode !== undefined) {
      updates.promoCode = body.promoCode
        ? String(body.promoCode).trim().toUpperCase()
        : null;
    }
    if (body.freeDelivery !== undefined) {
      updates.freeDelivery = Boolean(body.freeDelivery);
    }

    if (body.status === 'pending' || body.status === 'published') {
      updates.status = body.status;
    }
    if (body.active !== undefined) updates.active = Boolean(body.active);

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

module.exports = {
  getAllOccasionCakes,
  getOccasionCakeById,
  createOccasionCake,
  updateOccasionCake,
  deleteOccasionCake,
};





