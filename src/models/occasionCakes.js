// const mongoose = require('mongoose');

// const occasionCakeSchema = new mongoose.Schema(
//   {
//     occasionCode: {
//       type: String,
//       trim: true,
//     },
//     name: {
//       type: String,
//       required: true,
//       trim: true,
//     },
//     occasion: {
//       type: String,
//       enum: [
//         'Birthday',
//         'Anniversary',
//         'Wedding',
//         'Baby Shower',
//         'Graduation',
//         'Corporate',
//       ],
//       default: 'Birthday',
//       trim: true,
//     },
//     pricing: {
//       price: {
//         type: Number,
//         required: true,
//         min: 0,
//       },
//       currency: {
//         type: String,
//         default: 'BDT',
//         trim: true,
//       },
//     },
//     specs: {
//       weight: {
//         type: String,
//         required: true,
//         default: '2.0 lbs',
//         trim: true,
//       },
//       freePerk: {
//         type: String,
//         default: '',
//         trim: true,
//       },
//     },
//     media: {
//       image: {
//         type: String,
//         required: true,
//         trim: true,
//       },
//       altText: {
//         type: String,
//         default: '',
//         trim: true,
//       },
//     },
//     details: {
//       description: {
//         type: String,
//         required: true,
//         trim: true,
//         maxlength: 600,
//       },
//     },
//     freeCakeOffer: {
//       enabled: {
//         type: Boolean,
//         default: false,
//       },
//       freeCake: {
//         type: String,
//         default: '',
//         trim: true,
//       },
//       minOrderAmount: {
//         type: Number,
//         default: 0,
//         min: 0,
//       },
//       promoCode: {
//         type: String,
//         default: null,
//         uppercase: true,
//         trim: true,
//       },
//       freeDelivery: {
//         type: Boolean,
//         default: false,
//       },
//     },
//     status: {
//       type: String,
//       enum: ['draft', 'published', 'archived'],
//       default: 'published',
//     },
//     active: {
//       type: Boolean,
//       default: true,
//     },
//   },
//   {
//     collection: 'OccasionCakes',
//     timestamps: true,
//   }
// );

// module.exports = mongoose.model('OccasionCake', occasionCakeSchema);

const mongoose = require('mongoose');

const occasionCakeSchema = new mongoose.Schema(
  {
    occasionCode: {
      type: String,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    occasion: {
      type: String,
      enum: [
        'Birthday',
        'Anniversary',
        'Wedding',
        'Baby Shower',
        'Graduation',
        'Corporate',
      ],
      default: 'Birthday',
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'BDT',
      trim: true,
    },
    weight: {
      type: String,
      required: true,
      default: '2.0 lbs',
      trim: true,
    },
    freePerk: {
      type: String,
      default: '',
      trim: true,
    },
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
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 600,
    },
    enabled: {
      type: Boolean,
      default: false,
    },
    freeCake: {
      type: String,
      default: '',
      trim: true,
    },
    minOrderAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    promoCode: {
      type: String,
      default: null,
      uppercase: true,
      trim: true,
    },
    freeDelivery: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    collection: 'OccasionCakes',
    timestamps: true,
  }
);

module.exports = mongoose.model('OccasionCake', occasionCakeSchema);


