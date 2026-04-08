const mongoose = require('mongoose');

const PropertySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  location: {
    type: String,
    required: true,
    enum: [
      'Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Thika', 'Malindi', 
      'Kitale', 'Garissa', 'Kakamega', 'Nyeri', 'Machakos', 'Meru', 'Lamu'
    ]
  },
  neighborhood: {
    type: String,
    required: true
  },
  bedrooms: {
    type: Number,
    required: true
  },
  bathrooms: {
    type: Number,
    required: true
  },
  area: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['apartment', 'bungalow', 'maisonette', 'townhouse', 'villa', 'land', 'commercial']
  },
  status: {
    type: String,
    required: true,
    enum: ['for-sale', 'for-rent']
  },
  images: [{
    type: String
  }],
  features: [{
    type: String,
    enum: [
      'parking', 'security', 'swimming-pool', 'garden', 'balcony', 
      'air-conditioning', 'furnished', 'water-backup', 'backup-generator',
      'borehole', 'solar-power', 'gated-community', 'servant-quarters'
    ]
  }],
  paymentTerms: {
    type: String,
    enum: ['cash', 'installment', 'mortgage']
  },
  propertyAge: {
    type: Number
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Property', PropertySchema); 