import db from './models/db.js';
import bcrypt from 'bcryptjs';

export const seedData = async () => {
  // Seed admin user
  const adminExists = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@airpass.vn');
  if (!adminExists) {
    const adminPassword = await bcrypt.hash('admin123', 10);
    db.prepare('INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)').run(
      'admin@airpass.vn',
      adminPassword,
      'Quản trị viên',
      'admin'
    );
    console.log('Admin account seeded: admin@airpass.vn / admin123');
  }

  // Seed airlines
  const airlineCount = db.prepare('SELECT COUNT(*) as count FROM airlines').get();
  if (airlineCount.count === 0) {
    const insertAirline = db.prepare('INSERT INTO airlines (name, code) VALUES (?, ?)');
    insertAirline.run('Vietnam Airlines', 'VNA');
    insertAirline.run('Vietjet Air', 'VJC');
    insertAirline.run('Bamboo Airways', 'BAV');
    insertAirline.run('Vietravel Airlines', 'VUV');
  }

  // Seed airports
  const airportCount = db.prepare('SELECT COUNT(*) as count FROM airports').get();
  if (airportCount.count === 0) {
    const insertAirport = db.prepare('INSERT INTO airports (name, code, city) VALUES (?, ?, ?)');
    insertAirport.run('Nội Bài', 'HAN', 'Hà Nội');
    insertAirport.run('Tân Sơn Nhất', 'SGN', 'TP. Hồ Chí Minh');
    insertAirport.run('Đà Nẵng', 'DAD', 'Đà Nẵng');
  }

  // Seed system config
  const insertConfig = db.prepare('INSERT OR IGNORE INTO system_config (key, value) VALUES (?, ?)');
  insertConfig.run('service_fee', '50000');
  insertConfig.run('cancellation_deadline_hours', '24');
  insertConfig.run('maintenance_mode', 'false');
  insertConfig.run('app_name', 'AirPass');
  insertConfig.run('contact_email', 'support@airpass.vn');

  // Seed flights if empty
  const flightCount = db.prepare('SELECT COUNT(*) as count FROM flights').get();
  if (flightCount.count === 0) {
    const insertFlight = db.prepare(`
      INSERT INTO flights (
        origin, origin_code, destination, destination_code, 
        departure_time, arrival_time, price_economy, price_business, 
        available_seats, airline_name, flight_number
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    insertFlight.run(
      'Hà Nội', 'HAN', 'TP. Hồ Chí Minh', 'SGN', 
      '2026-04-10T08:00:00', '2026-04-10T10:15:00', 
      1200000, 2500000, 150, 'Vietnam Airlines', 'VN-123'
    );
    
    insertFlight.run(
      'TP. Hồ Chí Minh', 'SGN', 'Đà Nẵng', 'DAD', 
      '2026-04-11T14:30:00', '2026-04-11T15:50:00', 
      850000, 1800000, 120, 'Vietjet Air', 'VJ-456'
    );
    
    insertFlight.run(
      'Đà Nẵng', 'DAD', 'Hà Nội', 'HAN', 
      '2026-04-12T19:00:00', '2026-04-12T20:20:00', 
      950000, 2100000, 100, 'Bamboo Airways', 'QH-789'
    );
  }

  // Seed promotions
  const promoCount = db.prepare('SELECT COUNT(*) as count FROM promotions').get();
  if (promoCount.count === 0) {
    const insertPromo = db.prepare('INSERT INTO promotions (code, discount_percent, expiry_date) VALUES (?, ?, ?)');
    insertPromo.run('SUMMER25', 0.25, '2026-08-31');
    insertPromo.run('SKY25', 0.25, '2026-12-31');
    insertPromo.run('PRO25', 0.25, '2026-12-31');
    insertPromo.run('HUY25', 0.25, '2026-12-31');
    insertPromo.run('AIRPASS', 0.25, '2026-12-31');
    insertPromo.run('VISAFAN', 200000, '2026-12-31'); // Note: 200000 is a fixed amount, my logic currently handles both
    insertPromo.run('NIGHTOWL', 0.3, '2026-06-30');
    insertPromo.run('WELCOME100', 100000, '2026-12-31');
    insertPromo.run('FAMILYFUN', 0.15, '2026-12-31');
    insertPromo.run('FREEBAG', 0, '2026-05-15');
  } else {
    // Update existing 50% promos to 25% if they exist
    db.prepare('UPDATE promotions SET code = ?, discount_percent = ? WHERE code = ?').run('SUMMER25', 0.25, 'SUMMER50');
    db.prepare('UPDATE promotions SET code = ?, discount_percent = ? WHERE code = ?').run('SKY25', 0.25, 'SKY50');
    db.prepare('UPDATE promotions SET code = ?, discount_percent = ? WHERE code = ?').run('PRO25', 0.25, 'PRO50');
    db.prepare('UPDATE promotions SET code = ?, discount_percent = ? WHERE code = ?').run('HUY25', 0.25, 'HUY50');
    db.prepare('UPDATE promotions SET discount_percent = ? WHERE code = ?').run(0.25, 'AIRPASS');
  }
};
