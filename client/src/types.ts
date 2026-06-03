export interface User {
  _id: string;
  email: string;
  name: string;
  phone?: string;
  dob?: string;
  avatar_url?: string;
  role: 'user' | 'admin';
}

export interface Flight {
  _id: string;

  airline_name: string;
  flight_number: string;

  origin: string;
  origin_code: string;

  destination: string;
  destination_code: string;

  departure_time: string;
  arrival_time: string;

  price_economy: number;
  price_business: number;

  available_seats: number;
  booked_seats?: string[];
}

export interface Booking {
  id: string;

  user_id: string;
  flight_id: string;

  passenger_name: string;
  passenger_id: string;

  airline_name: string;
  flight_number: string;

  origin_code: string;
  destination_code: string;

  departure_time: string;
  arrival_time: string;

  ticket_class: 'economy' | 'business';

  seat_number: string;

  status:
    | 'confirmed'
    | 'cancelled'
    | 'pending'
    | 'completed';

  total_price: number;

  additional_services?: string;

  cancellation_reason?: string;

  is_reviewed?: boolean;

  created_at: string;
}

export interface CartItem {
  flightId: string;

  flight: Flight;

  passengers: {
    name: string;
    passport: string;
    age: string;
  }[];

  selectedSeats: string[];

  ticketClass: 'economy' | 'business';

  totalPrice: number;
}