-- Published Indian business locations, checked against the official directories on 2026-12-04.
START TRANSACTION;

INSERT INTO data_sources (id, label, url, verified_at, data_status) VALUES
  ('infosys-map-coimbatore', 'SVB Tech Park SF No. 60/2B · © OpenStreetMap contributors (ODbL)', 'https://nominatim.openstreetmap.org/ui/details.html?osmtype=W&osmid=1220480518', '2026-12-04', 'verified');

INSERT INTO company_locations (id, company_id, city, district, state, country, lat, lng,
  street_address, postal_code, address_source_id, coordinate_source_id) VALUES
  ('infosys-verified-brookefield', 'infosys', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'No. 1, Brigade Tech Gardens, Kundanahalli, Brookefields Green Avenue, ITPL Main Road, Phase 2, Brookefield', '560055', 'infosys-india', NULL),
  ('infosys-verified-manipal-centre', 'infosys', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Office 403, fourth floor, North Block, Front Wing, Manipal Center, Dickenson Road', '560042', 'infosys-india', NULL),
  ('infosys-verified-prestige-alpha', 'infosys', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'Prestige Alpha, No. 48/1 and 48/2, Beratena Agrahara, Begur Hobli, Hosur Road', '560100', 'infosys-india', NULL),
  ('infosys-verified-mahindra-world-city', 'infosys', 'Chengalpattu', 'Chengalpattu', 'Tamil Nadu', 'India', NULL, NULL, 'Plot TP1/1, Central Avenue, Techno Park SEZ, Mahindra World City', '603004', 'infosys-india', NULL),
  ('infosys-verified-navalur', 'infosys', 'Chennai', '', 'Tamil Nadu', 'India', NULL, NULL, 'Pacifica Tech Park, Survey No. 76, No. 23, Rajiv Gandhi Salai, Navalur', '600130', 'infosys-india', NULL),
  ('infosys-verified-coimbatore', 'infosys', 'Coimbatore', 'Coimbatore', 'Tamil Nadu', 'India', 11.093673, 77.032519, 'Coimbatore STP Unit, SVB Tech Park, SF 60/2B, Kurumbapalayam Road, Kalapatti', '641048', 'infosys-india', 'infosys-map-coimbatore'),
  ('infosys-verified-guwahati', 'infosys', 'Guwahati', '', 'Assam', 'India', NULL, NULL, 'Ground, first and second floors, Nexia Tower, G.S. Road, Khanapara', '781022', 'infosys-india', NULL),
  ('infosys-verified-hubballi', 'infosys', 'Hubballi', 'Dharwad', 'Karnataka', 'India', NULL, NULL, 'Gokul Hobli, Hubballi Taluk, near Hubballi Airport', '580030', 'infosys-india', NULL),
  ('infosys-verified-manikonda', 'infosys', 'Hyderabad', 'Ranga Reddy', 'Telangana', 'India', NULL, NULL, 'Survey No. 210, Manikonda Village, Lingampally', '500019', 'infosys-india', NULL),
  ('infosys-verified-mangaluru', 'infosys', 'Mangaluru', 'Dakshina Kannada', 'Karnataka', 'India', NULL, NULL, 'IT and IT SEZ, Kamblapadav, Kurnad Post, Pajeeru Village', '574153', 'infosys-india', NULL),
  ('infosys-verified-mysuru', 'infosys', 'Mysuru', 'Mysuru', 'Karnataka', 'India', NULL, NULL, 'No. 350, Hebbal Electronics City, Hootagalli', '570027', 'infosys-india', NULL),
  ('infosys-verified-mohali-it-city', 'infosys', 'Mohali', 'Sahibzada Ajit Singh Nagar', 'Punjab', 'India', NULL, NULL, 'Plot I-3, Sector 83-A, IT City, SAS Nagar', '160062', 'infosys-india', NULL),
  ('infosys-verified-mohali-landmark', 'infosys', 'Mohali', 'Sahibzada Ajit Singh Nagar', 'Punjab', 'India', NULL, NULL, 'Levels 9 and 10, Landmark Plaza, F3 Tower, Plot A-40A, Phase VIII-B, Industrial Area Sector 75', '160059', 'infosys-india', NULL),
  ('infosys-verified-nariman-point', 'infosys', 'Mumbai', 'Mumbai City', 'Maharashtra', 'India', NULL, NULL, '85 C, eighth floor, Mittal Towers, Nariman Point', '400021', 'infosys-india', NULL),
  ('infosys-verified-vikhroli', 'infosys', 'Mumbai', 'Mumbai Suburban', 'Maharashtra', 'India', NULL, NULL, '11th floor, South Tower, Godrej One, Pirojshanagar, Eastern Express Highway, Vikhroli East', '400079', 'infosys-india', NULL),
  ('infosys-verified-airoli', 'infosys', 'Navi Mumbai', 'Thane', 'Maharashtra', 'India', NULL, NULL, 'Office 401, fourth floor, Building 1, Plot IT-5, Airoli Knowledge Park, MIDC Industrial Area, Dighe-Airoli', '400708', 'infosys-india', NULL),
  ('infosys-verified-mihan', 'infosys', 'Nagpur', 'Nagpur', 'Maharashtra', 'India', NULL, NULL, 'Plot 7, Sector 17, MIHAN Special Economic Zone', '441108', 'infosys-india', NULL),
  ('infosys-verified-noida-90', 'infosys', 'Noida', 'Gautam Buddha Nagar', 'Uttar Pradesh', 'India', NULL, NULL, 'Floors 15–17, Tower B, Alphathum Bhutani, Sector 90', '201305', 'infosys-india', NULL),
  ('infosys-verified-pune-juniper', 'infosys', 'Pune', 'Pune', 'Maharashtra', 'India', NULL, NULL, 'Juniper Building, International Tech Park, Rajiv Gandhi Infotech Park, MIDC Phase III, Hinjawadi', '411057', 'infosys-india', NULL),
  ('infosys-verified-pune-kharadi', 'infosys', 'Pune', 'Pune', 'Maharashtra', 'India', NULL, NULL, 'Unit 701, seventh floor, Building G1, Gera Commerzone, Survey Nos. 65/1, 65/2 and 65/3, Kharadi, Taluka Haveli', '411014', 'infosys-india', NULL),
  ('infosys-verified-info-valley', 'infosys', 'Bhubaneswar', 'Khordha', 'Odisha', 'India', NULL, NULL, 'Plots PB 1, NE 1 and NP 1, Info Valley, IDCO IT/ITES SEZ, Gaudakashipur and Arisal', '752054', 'infosys-india', NULL),
  ('zoho-verified-renigunta', 'zoho', 'Renigunta', '', 'Andhra Pradesh', 'India', NULL, NULL, '16-237, Srikalahasti Road, Renigunta Pillapalem', '517520', 'zoho-offices', NULL),
  ('zoho-verified-noida', 'zoho', 'Noida', 'Gautam Buddha Nagar', 'Uttar Pradesh', 'India', NULL, NULL, 'Second floor, Plot 6, Magnus Tower, Sector 73', '201307', 'zoho-offices', NULL),
  ('zoho-verified-bengaluru', 'zoho', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'India', NULL, NULL, 'A-908, Signature Towers, Brigade Golden Triangle, Sy. No. 50, Old Madras Road, Huskur Village', '560049', 'zoho-offices', NULL),
  ('zoho-verified-kolkata', 'zoho', 'Kolkata', 'North 24 Parganas', 'West Bengal', 'India', NULL, NULL, 'Office 301, third floor, Block 4A, Eco Space, Rajarhat, New Town Action Area II', '700160', 'zoho-offices', NULL),
  ('zoho-verified-mumbai-bkc', 'zoho', 'Mumbai', 'Mumbai Suburban', 'Maharashtra', 'India', NULL, NULL, '10th floor, Naman Center, units 1001–1004, C-31 G Block, Bandra Kurla Complex, Bandra East', '400051', 'zoho-offices', NULL),
  ('tcs-verified-investor-relations-mumbai', 'tcs', 'Mumbai', 'Mumbai City', 'Maharashtra', 'India', NULL, NULL, 'Ninth floor, Nirmal Building, Nariman Point', '400021', 'tcs-house-address', NULL);
COMMIT;
