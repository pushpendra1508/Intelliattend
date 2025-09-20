const express = require('express');
const axios = require('axios');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/location/verify
// @desc    Verify user location using GPS coordinates
// @access  Private
router.post('/verify', auth, async (req, res) => {
  try {
    const { latitude, longitude, sessionId } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    // Get session details to verify location
    const Session = require('../models/Session');
    const session = await Session.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Calculate distance between user location and session location
    const distance = calculateDistance(
      latitude,
      longitude,
      session.location.coordinates.latitude,
      session.location.coordinates.longitude
    );

    const isWithinRadius = distance <= session.location.radius;

    // Get address using Google Maps Geocoding API
    let address = null;
    try {
      const geocodingResponse = await axios.get(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${process.env.GOOGLE_MAPS_API_KEY}`
      );

      if (geocodingResponse.data.status === 'OK' && geocodingResponse.data.results.length > 0) {
        address = geocodingResponse.data.results[0].formatted_address;
      }
    } catch (geocodingError) {
      console.warn('Geocoding failed:', geocodingError.message);
    }

    res.json({
      success: true,
      data: {
        verified: isWithinRadius,
        distance: Math.round(distance),
        radius: session.location.radius,
        address,
        sessionLocation: {
          latitude: session.location.coordinates.latitude,
          longitude: session.location.coordinates.longitude,
          address: session.location.address
        }
      }
    });
  } catch (error) {
    console.error('Location verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during location verification'
    });
  }
});

// @route   POST /api/location/geocode
// @desc    Convert coordinates to address
// @access  Private
router.post('/geocode', auth, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const geocodingResponse = await axios.get(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${process.env.GOOGLE_MAPS_API_KEY}`
    );

    if (geocodingResponse.data.status === 'OK' && geocodingResponse.data.results.length > 0) {
      const result = geocodingResponse.data.results[0];
      
      res.json({
        success: true,
        data: {
          address: result.formatted_address,
          components: result.address_components,
          placeId: result.place_id,
          geometry: result.geometry
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Unable to geocode the provided coordinates'
      });
    }
  } catch (error) {
    console.error('Geocoding error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during geocoding'
    });
  }
});

// @route   POST /api/location/reverse-geocode
// @desc    Convert address to coordinates
// @access  Private
router.post('/reverse-geocode', auth, async (req, res) => {
  try {
    const { address } = req.body;

    if (!address) {
      return res.status(400).json({
        success: false,
        message: 'Address is required'
      });
    }

    const geocodingResponse = await axios.get(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${process.env.GOOGLE_MAPS_API_KEY}`
    );

    if (geocodingResponse.data.status === 'OK' && geocodingResponse.data.results.length > 0) {
      const result = geocodingResponse.data.results[0];
      
      res.json({
        success: true,
        data: {
          latitude: result.geometry.location.lat,
          longitude: result.geometry.location.lng,
          address: result.formatted_address,
          placeId: result.place_id,
          components: result.address_components
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Unable to find coordinates for the provided address'
      });
    }
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during reverse geocoding'
    });
  }
});

// Helper function to calculate distance between two coordinates
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

module.exports = router;
