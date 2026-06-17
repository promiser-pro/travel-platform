USE travel_db;

INSERT INTO attraction_details (product_id, description, best_season, opening_hours, address, latitude, longitude, images, duration)
VALUES (2230, 'Huangshan is one of the top ten famous mountains in China, known for its five wonders: odd pines, strange rocks, sea of clouds, hot springs, and winter snow.', 'Spring, Autumn', 'Open all day', 'Tangkou Town, Huangshan District, Huangshan City, Anhui Province', 30.1333, 118.1750, '["https://example.com/huangshan1.jpg", "https://example.com/huangshan2.jpg"]', '2-3 days');

SELECT * FROM attraction_details WHERE product_id = 2230;
