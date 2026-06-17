USE travel_db;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS route;
DROP TABLE IF EXISTS route_scenic;

SET FOREIGN_KEY_CHECKS = 1;

SELECT 'Route tables deleted successfully!' AS status;
