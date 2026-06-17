USE travel_db;

-- Update existing data with new field values
UPDATE scenic_spot SET 
  category = 'Historical Site',
  latitude = 39.9163,
  longitude = 116.3972,
  contact_phone = '400-123-4567',
  contact_email = 'info@example.com',
  website = 'https://www.example.com',
  wheelchair_accessible = TRUE,
  parking_available = TRUE,
  restrooms = TRUE,
  restaurants = TRUE,
  gift_shop = TRUE,
  ticket_info = 'Adult ticket: full price, Child ticket: half price, Senior ticket: half price',
  nearby_attractions = '2,3',
  transportation_options = 'Bus, Subway, Taxi, Self-driving',
  project_id = CONCAT('PROJ-', id);

-- Commit transaction
COMMIT;