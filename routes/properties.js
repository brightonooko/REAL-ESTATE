const express = require('express');
const router = express.Router();
const Property = require('../models/Property');

// Search properties with filters and pagination
router.get('/search', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 6,
      type,
      location,
      neighborhood,
      minPrice,
      maxPrice,
      bedrooms,
      bathrooms,
      features,
      status,
      paymentTerms
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (type) filter.type = type;
    if (location) filter.location = location;
    if (neighborhood) filter.neighborhood = { $regex: neighborhood, $options: 'i' };
    if (status) filter.status = status;
    if (paymentTerms) filter.paymentTerms = paymentTerms;
    
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    
    if (bedrooms) filter.bedrooms = Number(bedrooms);
    if (bathrooms) filter.bathrooms = Number(bathrooms);
    
    if (features) {
      filter.features = { $all: Array.isArray(features) ? features : [features] };
    }

    // Execute query with pagination
    const properties = await Property.find(filter)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('user', 'name email');

    // Get total count for pagination
    const count = await Property.countDocuments(filter);

    res.json({
      properties,
      totalPages: Math.ceil(count / limit),
      currentPage: page
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get all properties with pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;

    const properties = await Property.find()
      .sort({ date: -1 })
      .limit(limit)
      .skip((page - 1) * limit)
      .populate('user', 'name email');

    const count = await Property.countDocuments();

    res.json({
      properties,
      totalPages: Math.ceil(count / limit),
      currentPage: page
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get popular locations
router.get('/locations', async (req, res) => {
  try {
    const locations = await Property.distinct('location');
    res.json(locations);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get neighborhoods for a specific location
router.get('/neighborhoods/:location', async (req, res) => {
  try {
    const neighborhoods = await Property.distinct('neighborhood', { location: req.params.location });
    res.json(neighborhoods);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get all rental properties
router.get('/rentals', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;

    const properties = await Property.find({ status: 'for-rent' })
      .sort({ date: -1 })
      .limit(limit)
      .skip((page - 1) * limit)
      .populate('user', 'name email');

    const count = await Property.countDocuments({ status: 'for-rent' });

    res.json({
      properties,
      totalPages: Math.ceil(count / limit),
      currentPage: page
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router; 