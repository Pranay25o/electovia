import mongoose from 'mongoose';

const shopSchema = new mongoose.Schema(
  {
    shopName: {
      type: String,
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0], // prevents geo errors
      },
    },
  },
  {
    timestamps: true,
  }
);

// Geo index
shopSchema.index({ location: '2dsphere' });

const Shop = mongoose.model('Shop', shopSchema);
export default Shop;
