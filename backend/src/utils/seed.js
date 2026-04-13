// backend/src/utils/seed.js
// Run: node src/utils/seed.js
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Property, Agent, Booking, Payment } = require('../models');

async function seed() {
  await sequelize.sync({ force: true });
  console.log('✅ Database synced');

  const hash = await bcrypt.hash('Admin@1234', 12);
  const userHash = await bcrypt.hash('User@1234', 12);

  const [superAdmin, admin, owner, tenant1, tenant2] = await User.bulkCreate([
    { fullName:'Super Admin', email:'superadmin@meroghar.np', phone:'+977-1-4000001', password:hash, role:'superadmin', status:'active', district:'Kathmandu', isVerified:true },
    { fullName:'Admin User', email:'admin@meroghar.np', phone:'+977-1-4000002', password:hash, role:'admin', status:'active', district:'Kathmandu', isVerified:true },
    { fullName:'Sunita Tamang', email:'owner@meroghar.np', phone:'+977-9861234567', password:hash, role:'owner', status:'active', district:'Lalitpur', isVerified:true },
    { fullName:'Rajan Shrestha', email:'user@meroghar.np', phone:'+977-9841234567', password:userHash, role:'tenant', status:'active', district:'Kathmandu', isVerified:true },
    { fullName:'Priya Magar', email:'priya@meroghar.np', phone:'+977-9851234567', password:userHash, role:'tenant', status:'active', district:'Kathmandu', isVerified:true }
  ]);
  console.log('✅ Users seeded');

  const agents = await Agent.bulkCreate([
    { name:'Hari Bahadur KC', phone:'+977-9841111111', email:'hari@meroghar.np', areaAssigned:'Baneshwor / Koteshwor', district:'Kathmandu', rating:4.8, experience:5, totalAssigned:12 },
    { name:'Sita Sharma', phone:'+977-9851111111', email:'sita@meroghar.np', areaAssigned:'Thamel / Lazimpat', district:'Kathmandu', rating:4.6, experience:3, totalAssigned:9 },
    { name:'Ram Kumar Yadav', phone:'+977-9801111111', email:'ram@meroghar.np', areaAssigned:'Patan / Pulchowk', district:'Lalitpur', rating:4.9, experience:7, totalAssigned:7 },
    { name:'Gita Rai', phone:'+977-9861111111', email:'gita@meroghar.np', areaAssigned:'Bhaktapur Old Town', district:'Bhaktapur', rating:4.7, experience:4, totalAssigned:5, status:'on_leave' }
  ]);
  console.log('✅ Agents seeded');

  const properties = await Property.bulkCreate([
    { title:'Sunrise Villa', description:'Beautiful villa in Baneshwor with garden and parking.', type:'villa', status:'rented', pricePerMonth:28000, securityDeposit:56000, bedrooms:3, bathrooms:2, area:1200, address:'Baneshwor, Ward 34', ward:'34', municipality:'Kathmandu Metropolitan', district:'Kathmandu', latitude:27.6934, longitude:85.3478, furnishing:'semi-furnished', parking:true, water:true, electricity:true, internet:true, amenities:['Garden','Security','Parking'], ownerId:owner.id, agentId:agents[0].id },
    { title:'Thamel Apartment', description:'Modern apartment in the heart of Thamel.', type:'apartment', status:'rented', pricePerMonth:18500, securityDeposit:37000, bedrooms:2, bathrooms:1, area:750, address:'Thamel, Ward 16', ward:'16', municipality:'Kathmandu Metropolitan', district:'Kathmandu', latitude:27.7172, longitude:85.3140, furnishing:'furnished', parking:false, water:true, electricity:true, internet:true, amenities:['WiFi','Furnished'], ownerId:owner.id, agentId:agents[1].id },
    { title:'Patan Garden House', description:'Spacious traditional house with garden in Lalitpur.', type:'house', status:'available', pricePerMonth:35000, securityDeposit:70000, bedrooms:4, bathrooms:3, area:1800, address:'Pulchowk, Lalitpur', municipality:'Lalitpur Metropolitan', district:'Lalitpur', latitude:27.6765, longitude:85.3189, furnishing:'unfurnished', parking:true, water:true, electricity:true, amenities:['Garden','Parking','Terrace'], ownerId:owner.id, agentId:agents[2].id },
    { title:'Bhaktapur Heritage Home', description:'Traditional Newari heritage home in old Bhaktapur.', type:'house', status:'maintenance', pricePerMonth:22000, bedrooms:3, bathrooms:2, area:1100, address:'Bhaktapur Old Town', district:'Bhaktapur', latitude:27.6722, longitude:85.4298, furnishing:'unfurnished', water:true, electricity:true, ownerId:owner.id, agentId:agents[3].id },
    { title:'Lazimpat Executive Flat', description:'Premium flat near embassies and Lazimpat road.', type:'flat', status:'available', pricePerMonth:32000, securityDeposit:64000, bedrooms:2, bathrooms:2, area:900, address:'Lazimpat Road, Ward 2', district:'Kathmandu', latitude:27.7311, longitude:85.3183, furnishing:'furnished', parking:true, internet:true, amenities:['Elevator','Security','Furnished'], ownerId:owner.id, agentId:agents[0].id },
    { title:'Pokhara Lakeside Villa', description:'Stunning villa with Phewa Lake view in Pokhara.', type:'villa', status:'available', pricePerMonth:25000, securityDeposit:50000, bedrooms:3, bathrooms:2, area:1400, address:'Lakeside Road, Pokhara', district:'Kaski', latitude:28.2096, longitude:83.9620, furnishing:'semi-furnished', parking:true, water:true, electricity:true, amenities:['Lake View','Garden','Parking'], ownerId:owner.id }
  ]);
  console.log('✅ Properties seeded');

  const booking1 = await Booking.create({
    bookingRef:'BK-2025-RAJAN01', propertyId:properties[0].id, tenantId:tenant1.id, agentId:agents[0].id,
    startDate:'2025-01-01', endDate:'2025-12-31', monthlyRent:28000, securityPaid:56000, status:'active', approvedAt:new Date('2025-01-01')
  });

  const booking2 = await Booking.create({
    bookingRef:'BK-2025-PRIYA01', propertyId:properties[1].id, tenantId:tenant2.id, agentId:agents[1].id,
    startDate:'2025-03-01', endDate:'2025-12-31', monthlyRent:18500, securityPaid:37000, status:'active', approvedAt:new Date('2025-03-01')
  });
  console.log('✅ Bookings seeded');

  await Payment.bulkCreate([
    { txnRef:'PMT-2025-001', amount:28000, method:'esewa', status:'completed', bookingId:booking1.id, userId:tenant1.id, month:'January', year:2025, paidAt:new Date('2025-01-05'), gateway_ref:'ESW-001' },
    { txnRef:'PMT-2025-002', amount:28000, method:'khalti', status:'completed', bookingId:booking1.id, userId:tenant1.id, month:'February', year:2025, paidAt:new Date('2025-02-03'), gateway_ref:'KHT-002' },
    { txnRef:'PMT-2025-003', amount:18500, method:'esewa', status:'completed', bookingId:booking2.id, userId:tenant2.id, month:'March', year:2025, paidAt:new Date('2025-03-02'), gateway_ref:'ESW-003' },
    { txnRef:'PMT-2025-004', amount:28000, method:'bank_transfer', status:'pending', bookingId:booking1.id, userId:tenant1.id, month:'December', year:2025, gateway_response:{ bankName:'NIC Asia', transactionNumber:'NIC-2025-XYZ' } }
  ]);
  console.log('✅ Payments seeded');

  console.log('\n🎉 Seed complete!\n');
  console.log('Login credentials:');
  console.log('  Super Admin: superadmin@meroghar.np / Admin@1234');
  console.log('  Admin:       admin@meroghar.np       / Admin@1234');
  console.log('  Tenant:      user@meroghar.np         / User@1234');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
