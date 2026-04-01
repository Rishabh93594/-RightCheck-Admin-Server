const mongoose = require('mongoose');
const Lead = require('./models/Lead');
require('dotenv').config();

const leads = [
  {
    requestId: 'REQ-7742-01',
    name: 'Jonathan H. Sterling',
    email: 'j.sterling@estate-services.com',
    phone: '+1 (555) 924-1182',
    projectType: 'Design Calculation',
    service: 'Manual J, D, S',
    message: 'New estate property requiring full HVAC load and duct design.',
    loadCalculation: {
      sqFt: 3450,
      focus: 'Fenestration Heavy',
      outdoorTemp: 102
    },
    equipment: {
      brand: 'Carrier Infinity Series',
      blowerMotor: 'Variable Speed (ECM)',
      stages: '5-Stage Inverter'
    },
    ductSystem: {
      material: 'Rigid Metal w/ R-8 Wrap',
      returnLocation: 'Central High-Wall',
      staticPressure: '0.5 in. w.g.'
    },
    propertySite: {
      address: '442 Oakmont Ridge Blvd, Austin, TX 78746',
      propertyType: 'Single Family',
      yearBuilt: 2024
    },
    status: 'New',
    createdAt: new Date('2023-10-24T14:30:00Z')
  },
  {
    requestId: 'HV-9201',
    name: 'Jordan Smith',
    email: 'j.smith@apex-hvac.com',
    phone: '+1 (555) 123-4567',
    projectType: 'Service Request',
    service: 'Manual J',
    status: 'New',
    createdAt: new Date('2023-10-24T09:15:00Z')
  },
  {
    requestId: 'HV-9198',
    name: 'Maria Rodriguez',
    email: 'm.rodriguez@skyline.io',
    phone: '+1 (555) 987-6543',
    projectType: 'Design Update',
    service: 'Manual S',
    status: 'Approved',
    createdAt: new Date('2023-10-23T16:45:00Z')
  },
  {
    requestId: 'HV-9195',
    name: 'Thomas Higgins',
    email: 't.higgins@independent.com',
    phone: '+1 (555) 555-0199',
    projectType: 'Repair Design',
    service: 'Manual D',
    status: 'Rejected',
    createdAt: new Date('2023-10-23T11:20:00Z')
  },
  {
    requestId: 'HV-9192',
    name: 'Alex Wong',
    email: 'maintenance@grandplaza.com',
    phone: '+1 (555) 222-3333',
    projectType: 'Commercial Upgrade',
    service: 'Manual J',
    status: 'Approved',
    createdAt: new Date('2023-10-22T13:10:00Z')
  }
];

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rightcheck_crm')
  .then(async () => {
    console.log('Seeding Enterprise CRM Data...');
    await Lead.deleteMany({});
    await Lead.insertMany(leads);
    console.log('Seed complete! 5 HVAC Requests added.');
    process.exit();
  })
  .catch(err => {
    console.error('Seed failure:', err);
    process.exit(1);
  });
