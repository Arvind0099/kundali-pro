// Offline fallback list of major cities (used when online geocoding is unavailable)
const IN = 'Asia/Kolkata';
export const CITIES = [
  ['New Delhi', 'Delhi', 28.6139, 77.209], ['Mumbai', 'Maharashtra', 19.076, 72.8777], ['Kolkata', 'West Bengal', 22.5726, 88.3639],
  ['Chennai', 'Tamil Nadu', 13.0827, 80.2707], ['Bengaluru', 'Karnataka', 12.9716, 77.5946], ['Hyderabad', 'Telangana', 17.385, 78.4867],
  ['Ahmedabad', 'Gujarat', 23.0225, 72.5714], ['Pune', 'Maharashtra', 18.5204, 73.8567], ['Jaipur', 'Rajasthan', 26.9124, 75.7873],
  ['Lucknow', 'Uttar Pradesh', 26.8467, 80.9462], ['Kanpur', 'Uttar Pradesh', 26.4499, 80.3319], ['Nagpur', 'Maharashtra', 21.1458, 79.0882],
  ['Indore', 'Madhya Pradesh', 22.7196, 75.8577], ['Bhopal', 'Madhya Pradesh', 23.2599, 77.4126], ['Patna', 'Bihar', 25.5941, 85.1376],
  ['Varanasi', 'Uttar Pradesh', 25.3176, 82.9739], ['Prayagraj', 'Uttar Pradesh', 25.4358, 81.8463], ['Surat', 'Gujarat', 21.1702, 72.8311],
  ['Vadodara', 'Gujarat', 22.3072, 73.1812], ['Rajkot', 'Gujarat', 22.3039, 70.8022], ['Chandigarh', 'Chandigarh', 30.7333, 76.7794],
  ['Amritsar', 'Punjab', 31.634, 74.8723], ['Ludhiana', 'Punjab', 30.901, 75.8573], ['Dehradun', 'Uttarakhand', 30.3165, 78.0322],
  ['Haridwar', 'Uttarakhand', 29.9457, 78.1642], ['Shimla', 'Himachal Pradesh', 31.1048, 77.1734], ['Srinagar', 'Jammu & Kashmir', 34.0837, 74.7973],
  ['Jammu', 'Jammu & Kashmir', 32.7266, 74.857], ['Guwahati', 'Assam', 26.1445, 91.7362], ['Bhubaneswar', 'Odisha', 20.2961, 85.8245],
  ['Ranchi', 'Jharkhand', 23.3441, 85.3096], ['Raipur', 'Chhattisgarh', 21.2514, 81.6296], ['Thiruvananthapuram', 'Kerala', 8.5241, 76.9366],
  ['Kochi', 'Kerala', 9.9312, 76.2673], ['Coimbatore', 'Tamil Nadu', 11.0168, 76.9558], ['Madurai', 'Tamil Nadu', 9.9252, 78.1198],
  ['Visakhapatnam', 'Andhra Pradesh', 17.6868, 83.2185], ['Vijayawada', 'Andhra Pradesh', 16.5062, 80.648], ['Mysuru', 'Karnataka', 12.2958, 76.6394],
  ['Udaipur', 'Rajasthan', 24.5854, 73.7125], ['Jodhpur', 'Rajasthan', 26.2389, 73.0243], ['Agra', 'Uttar Pradesh', 27.1767, 78.0081],
  ['Mathura', 'Uttar Pradesh', 27.4924, 77.6737], ['Ujjain', 'Madhya Pradesh', 23.1765, 75.7885], ['Nashik', 'Maharashtra', 19.9975, 73.7898],
  ['Panaji', 'Goa', 15.4909, 73.8278], ['Gorakhpur', 'Uttar Pradesh', 26.7606, 83.3732], ['Meerut', 'Uttar Pradesh', 28.9845, 77.7064],
  ['Gwalior', 'Madhya Pradesh', 26.2183, 78.1828], ['Jabalpur', 'Madhya Pradesh', 23.1815, 79.9864], ['Noida', 'Uttar Pradesh', 28.5355, 77.391],
  ['Gurugram', 'Haryana', 28.4595, 77.0266], ['Ayodhya', 'Uttar Pradesh', 26.7922, 82.1998], ['Tirupati', 'Andhra Pradesh', 13.6288, 79.4192],
].map(([name, admin1, lat, lon]) => ({ name, admin1, country: 'India', lat, lon, timezone: IN }))
  .concat([
    { name: 'Kathmandu', admin1: 'Bagmati', country: 'Nepal', lat: 27.7172, lon: 85.324, timezone: 'Asia/Kathmandu' },
    { name: 'Dubai', admin1: 'Dubai', country: 'UAE', lat: 25.2048, lon: 55.2708, timezone: 'Asia/Dubai' },
    { name: 'London', admin1: 'England', country: 'United Kingdom', lat: 51.5074, lon: -0.1278, timezone: 'Europe/London' },
    { name: 'New York', admin1: 'New York', country: 'United States', lat: 40.7128, lon: -74.006, timezone: 'America/New_York' },
    { name: 'Singapore', admin1: '', country: 'Singapore', lat: 1.3521, lon: 103.8198, timezone: 'Asia/Singapore' },
  ]);
