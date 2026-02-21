-- Insert parking locations for Rajasthan cities

-- Jaipur Locations
INSERT INTO public.parking_locations (name, city, address, type, latitude, longitude, total_bike_slots, total_car_slots, available_bike_slots, available_car_slots, bike_price_app, bike_price_regular, car_price_app, car_price_regular, description) VALUES
('MI Road Parking Complex', 'Jaipur', 'MI Road, Near Birla Mandir', 'parking', 26.9239, 75.8267, 50, 100, 50, 100, 15, 20, 25, 30, 'Central parking facility in heart of Jaipur'),
('Pink City Mall Parking', 'Jaipur', 'Tonk Road, Jaipur', 'mall', 26.8967, 75.7639, 80, 200, 80, 200, 10, 15, 20, 25, 'Modern mall parking with security'),
('Jaipur Railway Station Parking', 'Jaipur', 'Station Road, Jaipur Junction', 'parking', 26.9194, 75.7878, 120, 300, 120, 300, 12, 18, 22, 28, '24/7 railway station parking'),
('Hawa Mahal Visitor Parking', 'Jaipur', 'Hawa Mahal Road, Jaipur', 'parking', 26.9238, 75.8244, 30, 60, 30, 60, 18, 25, 30, 35, 'Tourist spot parking'),
('World Trade Park Parking', 'Jaipur', 'Jhalana Doongri, Jaipur', 'office', 26.8967, 75.7639, 100, 250, 100, 250, 15, 20, 25, 30, 'Business complex parking'),

-- Udaipur Locations
INSERT INTO public.parking_locations (name, city, address, type, latitude, longitude, total_bike_slots, total_car_slots, available_bike_slots, available_car_slots, bike_price_app, bike_price_regular, car_price_app, car_price_regular, description) VALUES
('City Palace Parking', 'Udaipur', 'City Palace Road, Udaipur', 'parking', 24.5770, 73.6868, 40, 80, 40, 80, 15, 20, 25, 30, 'Heritage site parking'),
('Lake Pichola View Parking', 'Udaipur', 'Lake Palace Road, Udaipur', 'parking', 24.5769, 73.6869, 35, 70, 35, 70, 18, 25, 30, 35, 'Scenic lake view parking'),
('Fateh Sagar Parking Complex', 'Udaipur', 'Fateh Sagar Lake, Udaipur', 'parking', 24.6034, 73.6852, 45, 90, 45, 90, 12, 18, 22, 28, 'Lake side parking facility'),
('Celebration Mall Parking', 'Udaipur', 'Bhopalpura, Udaipur', 'mall', 24.5854, 73.7127, 60, 150, 60, 150, 10, 15, 20, 25, 'Shopping mall parking'),
('Udaipur Railway Station Parking', 'Udaipur', 'Station Road, Udaipur', 'parking', 24.5788, 73.6862, 80, 180, 80, 180, 12, 18, 22, 28, 'Railway station parking'),

-- Jodhpur Locations
INSERT INTO public.parking_locations (name, city, address, type, latitude, longitude, total_bike_slots, total_car_slots, available_bike_slots, available_car_slots, bike_price_app, bike_price_regular, car_price_app, car_price_regular, description) VALUES
('Mehrangarh Fort Parking', 'Jodhpur', 'Fort Road, Jodhpur', 'parking', 26.2978, 73.0273, 50, 100, 50, 100, 15, 20, 25, 30, 'Historic fort parking'),
('Umaid Bhawan Palace Parking', 'Jodhpur', 'Palace Road, Jodhpur', 'parking', 26.2833, 73.0306, 40, 80, 40, 80, 20, 25, 35, 40, 'Palace visitor parking'),
('Sardar Market Parking', 'Jodhpur', 'Sardar Market, Jodhpur', 'supermarket', 30, 60, 30, 60, 10, 15, 20, 25, 'Local market parking'),
('Jodhpur Railway Station Parking', 'Jodhpur', 'Station Road, Jodhpur', 'parking', 26.2584, 73.0305, 100, 220, 100, 220, 12, 18, 22, 28, 'Main railway station parking'),
('Blue City Mall Parking', 'Jodhpur', 'Paota Circle, Jodhpur', 'mall', 70, 160, 70, 160, 10, 15, 20, 25, 'Modern shopping mall'),

-- Ajmer Locations
INSERT INTO public.parking_locations (name, city, address, type, latitude, longitude, total_bike_slots, total_car_slots, available_bike_slots, available_car_slots, bike_price_app, bike_price_regular, car_price_app, car_price_regular, description) VALUES
('Dargah Sharif Parking', 'Ajmer', 'Dargah Road, Ajmer', 'parking', 26.4524, 74.6396, 60, 120, 60, 120, 10, 15, 20, 25, 'Religious site parking'),
('Ana Sagar Lake Parking', 'Ajmer', 'Ana Sagar Lake, Ajmer', 'parking', 26.4608, 74.6289, 35, 70, 35, 70, 12, 18, 22, 28, 'Lake side parking'),
('Ajmer Railway Station Parking', 'Ajmer', 'Station Road, Ajmer', 'parking', 26.4524, 74.6396, 80, 180, 80, 180, 12, 18, 22, 28, 'Railway station parking'),
('Mayo College Parking', 'Ajmer', 'Mayo College Road, Ajmer', 'parking', 26.4608, 74.6289, 40, 80, 40, 80, 15, 20, 25, 30, 'Educational institution parking'),
('Vaishali Nagar Shopping Complex', 'Ajmer', 'Vaishali Nagar, Ajmer', 'supermarket', 25, 50, 25, 50, 10, 15, 20, 25, 'Local shopping area'),

-- Kota Locations
INSERT INTO public.parking_locations (name, city, address, type, latitude, longitude, total_bike_slots, total_car_slots, available_bike_slots, available_car_slots, bike_price_app, bike_price_regular, car_price_app, car_price_regular, description) VALUES
('Kota Railway Station Parking', 'Kota', 'Station Road, Kota', 'parking', 25.2138, 75.8648, 90, 200, 90, 200, 12, 18, 22, 28, 'Main railway station parking'),
('Kishore Sagar Lake Parking', 'Kota', 'Kishore Sagar Lake, Kota', 'parking', 25.2138, 75.8648, 40, 80, 40, 80, 10, 15, 20, 25, 'Lake side parking'),
('City Mall Parking', 'Kota', 'Mahaveer Nagar, Kota', 'mall', 55, 120, 55, 120, 10, 15, 20, 25, 'Shopping mall parking'),
('Government Medical College Parking', 'Kota', 'Medical College Road, Kota', 'parking', 25.2138, 75.8648, 60, 120, 60, 120, 15, 20, 25, 30, 'Medical college parking'),
('Rajasthan Technical University Parking', 'Kota', 'RTU Campus, Kota', 'parking', 25.2138, 75.8648, 80, 160, 80, 160, 12, 18, 22, 28, 'University campus parking'),

-- Bikaner Locations
INSERT INTO public.parking_locations (name, city, address, type, latitude, longitude, total_bike_slots, total_car_slots, available_bike_slots, available_car_slots, bike_price_app, bike_price_regular, car_price_app, car_price_regular, description) VALUES
('Junagarh Fort Parking', 'Bikaner', 'Fort Road, Bikaner', 'parking', 28.0229, 73.3119, 35, 70, 35, 70, 15, 20, 25, 30, 'Historic fort parking'),
('Lalgarh Palace Parking', 'Bikaner', 'Palace Road, Bikaner', 'parking', 28.0229, 73.3119, 30, 60, 30, 60, 18, 25, 30, 35, 'Palace visitor parking'),
('Bikaner Railway Station Parking', 'Bikaner', 'Station Road, Bikaner', 'parking', 28.0229, 73.3119, 70, 150, 70, 150, 12, 18, 22, 28, 'Railway station parking'),
('Karni Mata Temple Parking', 'Bikaner', 'Deshnok, Bikaner', 'parking', 27.1458, 73.3353, 40, 80, 40, 80, 10, 15, 20, 25, 'Temple parking'),
('Sadar Market Parking', 'Bikaner', 'Sadar Market, Bikaner', 'supermarket', 25, 50, 25, 50, 10, 15, 20, 25, 'Local market parking'),

-- Jaisalmer Locations
INSERT INTO public.parking_locations (name, city, address, type, latitude, longitude, total_bike_slots, total_car_slots, available_bike_slots, available_car_slots, bike_price_app, bike_price_regular, car_price_app, car_price_regular, description) VALUES
('Jaisalmer Fort Parking', 'Jaisalmer', 'Fort Road, Jaisalmer', 'parking', 26.9157, 70.9083, 40, 80, 40, 80, 15, 20, 25, 30, 'Golden fort parking'),
('Patwon Ki Haveli Parking', 'Jaisalmer', 'Haveli Road, Jaisalmer', 'parking', 26.9157, 70.9083, 25, 50, 25, 50, 12, 18, 22, 28, 'Historic haveli parking'),
('Sam Sand Dunes Parking', 'Jaisalmer', 'Sam Village, Jaisalmer', 'parking', 26.9157, 70.9083, 30, 60, 30, 60, 20, 25, 35, 40, 'Desert tourism parking'),
('Jaisalmer Railway Station Parking', 'Jaisalmer', 'Station Road, Jaisalmer', 'parking', 26.9157, 70.9083, 60, 120, 60, 120, 12, 18, 22, 28, 'Railway station parking'),
('Gadisar Lake Parking', 'Jaisalmer', 'Gadisar Lake, Jaisalmer', 'parking', 26.9157, 70.9083, 35, 70, 35, 70, 10, 15, 20, 25, 'Lake side parking');
