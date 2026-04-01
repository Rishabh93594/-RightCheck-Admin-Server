const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Lead = require('../models/Lead');

// @desc    Test endpoint to verify payments route is mounted
// @route   GET /api/payments/test
router.get('/test', (req, res) => {
  res.json({ status: 'Payments route is working!' });
});

// @desc    Verify a payment by checking Stripe session status
// @route   GET /api/payments/verify/:sessionId
router.get('/verify/:sessionId', async (req, res) => {
  try {
    if (req.params.sessionId.startsWith('auto_')) {
      const leadId = req.params.sessionId.split('_')[1];
      const lead = await Lead.findById(leadId);
      if (lead) {
        return res.json({ status: 'paid', amount: lead.amount, customerEmail: lead.email });
      }
      return res.status(404).json({ error: 'Lead not found for auto-approve session' });
    }

    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
    
    if (session.payment_status === 'paid') {
      // Find the lead by stripeSessionId and update
      const lead = await Lead.findOne({ stripeSessionId: req.params.sessionId });
      if (lead && lead.paymentStatus !== 'Paid') {
        lead.paymentStatus = 'Paid';
        lead.internalNotes = `Payment verified. Stripe Ref: ${session.id}. Amount: $${session.amount_total / 100}`;
        await lead.save();
        console.log(`✅ Payment verified for Lead: ${lead._id}`);
      }
      res.json({ status: 'paid', amount: session.amount_total / 100, customerEmail: session.customer_details?.email });
    } else {
      res.json({ status: session.payment_status });
    }
  } catch (err) {
    console.error('Payment verification error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// @desc    Get all payment receipts for admin dashboard
// @route   GET /api/payments/receipts
router.get('/receipts', async (req, res) => {
  try {
    const paidLeads = await Lead.find({ stripeSessionId: { $exists: true, $ne: null } })
      .sort({ createdAt: -1 })
      .select('name email amount paymentStatus stripeSessionId service requestId createdAt');
    res.json(paidLeads);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @desc    Admin: manually mark payment as paid/failed
// @route   PATCH /api/payments/:leadId/status
router.patch('/:leadId/status', async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(
      req.params.leadId,
      { paymentStatus: req.body.paymentStatus },
      { new: true }
    );
    res.json(lead);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// @desc    Create a Stripe Checkout Session
// @route   POST /api/payments/create-checkout-session
router.post('/create-checkout-session', async (req, res) => {
  const { name, email, phone, service, sqft, price, autoApprove } = req.body;

  try {
    // 1. Create a "Pending" Lead first to track the attempt
    const newLead = new Lead({
      name,
      email,
      phone,
      service,
      loadCalculation: { sqFt: parseInt(sqft) || 0 },
      amount: price,
      paymentStatus: autoApprove ? 'Paid' : 'Pending',
      requestId: `HV-${Math.floor(1000 + Math.random() * 9000)}`
    });

    if (autoApprove) {
      newLead.stripeSessionId = `auto_${newLead._id}`;
      newLead.internalNotes = `Auto-approved demo payment.`;
      const lead = await newLead.save();
      return res.json({ url: `http://localhost:8080/success?session_id=${lead.stripeSessionId}` });
    }

    const lead = await newLead.save();

    // 2. Create Stripe Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `HVAC Design: ${service}`,
              description: `Size: ${sqft}`,
            },
            unit_amount: price * 100, // Stripe uses cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `http://localhost:8080/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `http://localhost:8080/pricing`,
      client_reference_id: lead._id.toString(),
      customer_email: email,
    });

    // 3. Update lead with session ID
    lead.stripeSessionId = session.id;
    await lead.save();

    res.json({ url: session.url });
  } catch (err) {
    console.error('Stripe Session Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// @desc    Stripe Webhook Handler
// @route   POST /api/payments/webhook
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error(`Webhook Signature Verification Failed: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    // Update the Lead in our DB
    try {
      const leadId = session.client_reference_id;
      const lead = await Lead.findById(leadId);
      
      if (lead) {
        lead.paymentStatus = 'Paid';
        lead.internalNotes = `Payment Successful. Stripe Ref: ${session.id}`;
        await lead.save();
        console.log(`✅ Payment confirmed for Lead: ${leadId}`);
      }
    } catch (dbErr) {
      console.error('Error updating lead via webhook:', dbErr);
    }
  }

  res.json({ received: true });
});

module.exports = router;
