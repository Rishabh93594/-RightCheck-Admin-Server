const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');

// @desc    Get all leads
// @route   GET /api/leads
// @access  Public (Will be protected with JWT later)
router.get('/', async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json(leads);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @desc    Get single lead by ID
// @route   GET /api/leads/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ msg: 'Lead not found' });
    res.json(lead);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ msg: 'Invalid Lead ID' });
    }
    res.status(500).send('Server Error');
  }
});

// @desc    Create a new lead
// @route   POST /api/leads
// @access  Public
router.post('/', async (req, res) => {
  const { name, email, phone, projectType, service, sqft, timeline, message } = req.body;

  try {
    const newLead = new Lead({
      name,
      email,
      phone,
      projectType,
      service,
      loadCalculation: {
        sqFt: parseInt(sqft) || 0
      },
      requestId: `HV-${Math.floor(1000 + Math.random() * 9000)}`,
      timeline,
      message
    });

    const lead = await newLead.save();
    res.status(201).json(lead);
  } catch (err) {
    console.error('Submission Error:', err.message);
    res.status(400).json({ message: 'Error submitting inquiry', error: err.message });
  }
});

// @desc    Update lead status
// @route   PATCH /api/leads/:id
// @access  Public
router.patch('/:id', async (req, res) => {
  const { status } = req.body;

  try {
    let lead = await Lead.findById(req.params.id);

    if (!lead) return res.status(404).json({ msg: 'Lead not found' });

    lead.status = status;
    lead.updatedAt = Date.now();

    await lead.save();
    res.json(lead);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @desc    Delete a lead
// @route   DELETE /api/leads/:id
// @access  Public
router.delete('/:id', async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);

    if (!lead) return res.status(404).json({ msg: 'Lead not found' });

    res.json({ msg: 'Lead removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
