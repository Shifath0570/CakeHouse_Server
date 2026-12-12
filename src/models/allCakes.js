const mongoose = require('mongoose');

const cakeSchema = new mongoose.Schema(
  {
    cakeCode: {
      type: String,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['Birthday', 'Chocolate', 'Wedding', 'Cupcakes', 'Fruit', 'Custom'],
      default: 'Birthday',
      trim: true,
    },
    pricing: {
      price: {
        type: Number,
        required: true,
        min: 0,
      },
      discountPrice: {
        type: Number,
        default: null,
        min: 0,
      },
      currency: {
        type: String,
        default: 'BDT',
        trim: true,
      },
    },
    specs: {
      weight: {
        type: String,
        required: true,
        default: '1.5 lbs',
        trim: true,
      },
      flavor: {
        type: String,
        required: true,
        default: 'Belgian Chocolate',
        trim: true,
      },
      badge: {
        type: String,
        default: 'Bestseller',
        trim: true,
      },
    },
    media: {
      image: {
        type: String,
        required: true,
        trim: true,
      },
      altText: {
        type: String,
        default: '',
        trim: true,
      },
    },
    details: {
      description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 600,
      },
      ingredients: {
        type: String,
        default: '',
        trim: true,
      },
    },
    dietary: {
      egglessAvailable: {
        type: Boolean,
        default: true,
      },
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived', 'out_of_stock'],
      default: 'published',
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    collection: 'AllCakes',
    timestamps: true,
  }
);

module.exports = mongoose.model('Cake', cakeSchema);