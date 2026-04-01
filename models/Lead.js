const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema({
  // Basic Info
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  
  // HVAC Project Details
  projectType: { type: String },
  service: { type: String },
  message: { type: String },
  
  // Enterprise Request Details (New for HVAC Control Terminal)
  requestId: { type: String },
  loadCalculation: {
    sqFt: Number,
    focus: String,
    outdoorTemp: Number
  },
  equipment: {
    brand: String,
    blowerMotor: String,
    stages: String
  },
  ductSystem: {
    material: String,
    returnLocation: String,
    staticPressure: String
  },
  propertySite: {
    address: String,
    propertyType: String,
    yearBuilt: Number
  },
  
  // Admin Workflow
  status: {
    type: String,
    enum: ['New', 'Approved', 'In Progress', 'Quoted', 'Completed', 'Rejected', 'Lost'],
    default: 'New'
  },
  internalNotes: { type: String },
  verificationChecklist: {
    sqFtVerified: { type: Boolean, default: false },
    equipmentMatch: { type: Boolean, default: false },
    ductVelocityCheck: { type: Boolean, default: false }
  },
  
  // Payment Tracking
  paymentStatus: { 
    type: String, 
    enum: ['Unpaid', 'Pending', 'Paid', 'Failed'], 
    default: 'Unpaid' 
  },
  stripeSessionId: { type: String },
  amount: { type: Number },
  currency: { type: String, default: 'USD' },
  
  // Metadata
  source: { type: String, default: 'Website' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Lead', LeadSchema);
