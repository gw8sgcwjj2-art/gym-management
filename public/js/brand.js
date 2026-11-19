// Edit this file to rebrand the site. Nothing else needs to change.
export const BRAND = {
  name: 'Ironbound',
  tagline: 'Strength training, coaching and an open floor.',
  currency: 'INR',
  locale: 'en-IN',
  // Must match gym_today() in supabase/migrations/002_functions.sql.
  timeZone: 'Asia/Kolkata',
  // Placeholder opening hours. Replace with your real ones.
  hours: [
    ['Monday to Friday', '5:00 am to 10:30 pm'],
    ['Saturday', '6:00 am to 8:00 pm'],
    ['Sunday', '7:00 am to 6:00 pm'],
  ],
};
