// ============================================================
// Seed Script — Bangalore designated stops
// ============================================================

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const BANGALORE_STOPS = [
  // Metro Stations
  { name: 'Majestic Metro Station', lat: 12.9767, lng: 77.5713, type: 'metro' },
  { name: 'Yeshwanthpur Metro Station', lat: 13.0227, lng: 77.5437, type: 'metro' },
  { name: 'Indiranagar Metro Station', lat: 12.9784, lng: 77.6408, type: 'metro' },
  { name: 'MG Road Metro Station', lat: 12.9756, lng: 77.6065, type: 'metro' },
  { name: 'Cubbon Park Metro Station', lat: 12.9796, lng: 77.5911, type: 'metro' },
  { name: 'Whitefield Metro Station', lat: 12.9698, lng: 77.7500, type: 'metro' },
  { name: 'Peenya Metro Station', lat: 13.0303, lng: 77.5189, type: 'metro' },
  { name: 'Nagasandra Metro Station', lat: 13.0446, lng: 77.5148, type: 'metro' },
  { name: 'Mysore Road Metro Station', lat: 12.9560, lng: 77.5400, type: 'metro' },
  { name: 'Banashankari Metro Station', lat: 12.9255, lng: 77.5468, type: 'metro' },
  { name: 'Jayanagar Metro Station', lat: 12.9293, lng: 77.5837, type: 'metro' },
  { name: 'Lalbagh Metro Station', lat: 12.9507, lng: 77.5848, type: 'metro' },
  { name: 'South End Circle Metro Station', lat: 12.9410, lng: 77.5858, type: 'metro' },
  { name: 'National College Metro Station', lat: 12.9461, lng: 77.5848, type: 'metro' },
  { name: 'Chickpete Metro Station', lat: 12.9695, lng: 77.5770, type: 'metro' },
  { name: 'Rajajinagar Metro Station', lat: 12.9910, lng: 77.5545, type: 'metro' },
  { name: 'Vijayanagar Metro Station', lat: 12.9712, lng: 77.5343, type: 'metro' },
  { name: 'Attiguppe Metro Station', lat: 12.9625, lng: 77.5394, type: 'metro' },
  { name: 'HSR Layout Metro Station', lat: 12.9116, lng: 77.6389, type: 'metro' },
  { name: 'Bommanahalli Metro Station', lat: 12.9028, lng: 77.6227, type: 'metro' },

  // Major Bus Stops
  { name: 'Silk Board Junction Bus Stop', lat: 12.9173, lng: 77.6230, type: 'bus_stop' },
  { name: 'Marathahalli Bridge Bus Stop', lat: 12.9561, lng: 77.7012, type: 'bus_stop' },
  { name: 'KR Puram Bus Stop', lat: 13.0007, lng: 77.6970, type: 'bus_stop' },
  { name: 'Hebbal Flyover Bus Stop', lat: 13.0358, lng: 77.5971, type: 'bus_stop' },
  { name: 'Tin Factory Bus Stop', lat: 13.0058, lng: 77.6668, type: 'bus_stop' },
  { name: 'Madiwala Bus Stop', lat: 12.9225, lng: 77.6167, type: 'bus_stop' },
  { name: 'BTM Layout Bus Stop', lat: 12.9166, lng: 77.6101, type: 'bus_stop' },
  { name: 'Koramangala BDA Complex Bus Stop', lat: 12.9352, lng: 77.6245, type: 'bus_stop' },
  { name: 'HSR Layout BDA Bus Stop', lat: 12.9081, lng: 77.6476, type: 'bus_stop' },
  { name: 'Electronic City Toll Gate Bus Stop', lat: 12.8458, lng: 77.6601, type: 'bus_stop' },
  { name: 'Hosur Road NICE Junction Bus Stop', lat: 12.8760, lng: 77.6530, type: 'bus_stop' },
  { name: 'Bellandur Bus Stop', lat: 12.9254, lng: 77.6773, type: 'bus_stop' },
  { name: 'Sarjapur Road Bus Stop', lat: 12.9102, lng: 77.6870, type: 'bus_stop' },
  { name: 'Manyata Tech Park Bus Stop', lat: 13.0472, lng: 77.6217, type: 'bus_stop' },
  { name: 'Dairy Circle Bus Stop', lat: 12.9393, lng: 77.5986, type: 'bus_stop' },
  { name: 'Bannerghatta Road Bus Stop', lat: 12.8950, lng: 77.5962, type: 'bus_stop' },
  { name: 'Yelahanka Bus Stop', lat: 13.1005, lng: 77.5963, type: 'bus_stop' },
  { name: 'Whitefield ITPL Bus Stop', lat: 12.9855, lng: 77.7361, type: 'bus_stop' },
  { name: 'Kengeri Bus Stop', lat: 12.9087, lng: 77.4876, type: 'bus_stop' },

  // College Gates
  { name: 'Christ University Main Gate', lat: 12.9366, lng: 77.6033, type: 'college_gate' },
  { name: 'PES University Gate', lat: 12.9345, lng: 77.5351, type: 'college_gate' },
  { name: 'RV College of Engineering Gate', lat: 12.9237, lng: 77.4987, type: 'college_gate' },
  { name: 'BMS College of Engineering Gate', lat: 12.9415, lng: 77.5652, type: 'college_gate' },
  { name: 'Jain University Gate', lat: 12.9790, lng: 77.5893, type: 'college_gate' },
  { name: 'RVCE Hostel Gate', lat: 12.9228, lng: 77.5002, type: 'college_gate' },
  { name: 'IISC Main Gate', lat: 13.0210, lng: 77.5664, type: 'college_gate' },
  { name: 'Reva University Gate', lat: 13.1168, lng: 77.6312, type: 'college_gate' },
  { name: 'Presidency University Gate', lat: 13.1578, lng: 77.5386, type: 'college_gate' },

  // Landmarks (popular pickup points)
  { name: 'Forum Mall Koramangala', lat: 12.9340, lng: 77.6110, type: 'landmark' },
  { name: 'Infosys Electronic City Gate', lat: 12.8399, lng: 77.6770, type: 'landmark' },
  { name: 'Wipro Electronic City Gate', lat: 12.8360, lng: 77.6596, type: 'landmark' },
  { name: 'Embassy Tech Village Gate', lat: 12.9260, lng: 77.6830, type: 'landmark' },
  { name: 'Bagmane Tech Park Gate', lat: 12.9880, lng: 77.6960, type: 'landmark' },
  { name: 'Prestige Tech Park Gate', lat: 12.9218, lng: 77.6350, type: 'landmark' },
  { name: 'Global Village Tech Park', lat: 12.8509, lng: 77.6642, type: 'landmark' },
  { name: 'Manyata Embassy Business Park Gate', lat: 13.0480, lng: 77.6210, type: 'landmark' },
  { name: 'RMZ Ecoworld Gate', lat: 12.9253, lng: 77.6813, type: 'landmark' },
  { name: 'Orion Mall Rajajinagar', lat: 13.0110, lng: 77.5556, type: 'landmark' },
];

async function seed() {
  console.log('🌱 Seeding Bangalore stops...');

  // Clear existing stops for clean re-seed
  await prisma.stop.deleteMany({ where: { city: 'bangalore' } });
  console.log('🗑️  Cleared existing Bangalore stops');

  const result = await prisma.stop.createMany({
    data: BANGALORE_STOPS.map((s) => ({
      name: s.name,
      lat: s.lat,
      lng: s.lng,
      type: s.type,
      city: 'bangalore',
      isActive: true,
    })),
    skipDuplicates: true,
  });

  console.log(`✅ Seeded ${result.count} stops`);

  const counts = await prisma.stop.groupBy({
    by: ['type'],
    _count: true,
  });

  console.log('📊 Stop breakdown:');
  counts.forEach((c: { type: string; _count: number }) => console.log(`   ${c.type}: ${c._count}`));
}

seed()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
