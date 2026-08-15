export interface Provider {
  id: string;
  email: string;
  business_name: string;
  slug: string;
  timezone: string;
  created_at: string;
}

export interface Service {
  id: string;
  provider_id: string;
  name: string;
  duration_minutes: number;
  price_cents: number | null;
  created_at: string;
}

export interface AvailabilityRule {
  id: string;
  provider_id: string;
  weekday: number;
  start_time: string;
  end_time: string;
}

export type BookingStatus = "confirmed" | "cancelled";

export interface Booking {
  id: string;
  provider_id: string;
  service_id: string;
  client_name: string;
  client_email: string;
  start_at: string;
  end_at: string;
  status: BookingStatus;
  created_at: string;
}

export interface BookingWithService extends Booking {
  service_name: string;
}
