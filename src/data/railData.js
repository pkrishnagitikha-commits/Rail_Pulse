// Realistic sample railway network, stations, trains, schedules, seat maps & analytics data

export const STATIONS = {
  NDLS: { code: 'NDLS', name: 'New Delhi', city: 'Delhi', zone: 'NR', x: 350, y: 120, platforms: 16, major: true },
  JP: { code: 'JP', name: 'Jaipur Jn', city: 'Jaipur', zone: 'NWR', x: 255, y: 195, platforms: 7, major: true },
  ADI: { code: 'ADI', name: 'Ahmedabad Jn', city: 'Ahmedabad', zone: 'WR', x: 185, y: 315, platforms: 12, major: true },
  MMCT: { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai', zone: 'WR', x: 195, y: 425, platforms: 9, major: true },
  AGC: { code: 'AGC', name: 'Agra Cantt', city: 'Agra', zone: 'NCR', x: 405, y: 180, platforms: 6, major: false },
  KOTA: { code: 'KOTA', name: 'Kota Jn', city: 'Kota', zone: 'WCR', x: 325, y: 265, platforms: 4, major: false },
  BPL: { code: 'BPL', name: 'Bhopal Jn', city: 'Bhopal', zone: 'WCR', x: 420, y: 300, platforms: 6, major: true },
  NGP: { code: 'NGP', name: 'Nagpur Jn', city: 'Nagpur', zone: 'CR', x: 500, y: 365, platforms: 8, major: true },
  CNB: { code: 'CNB', name: 'Kanpur Central', city: 'Kanpur', zone: 'NCR', x: 525, y: 185, platforms: 10, major: true },
  LKO: { code: 'LKO', name: 'Lucknow NR', city: 'Lucknow', zone: 'NR', x: 585, y: 165, platforms: 9, major: true },
  PRYJ: { code: 'PRYJ', name: 'Prayagraj Jn', city: 'Prayagraj', zone: 'NCR', x: 615, y: 225, platforms: 10, major: false },
  BSB: { code: 'BSB', name: 'Varanasi Jn', city: 'Varanasi', zone: 'NR', x: 675, y: 215, platforms: 9, major: true },
  HWH: { code: 'HWH', name: 'Howrah Jn', city: 'Kolkata', zone: 'ER', x: 835, y: 280, platforms: 23, major: true },
  PNBE: { code: 'PNBE', name: 'Patna Jn', city: 'Patna', zone: 'ECR', x: 745, y: 230, platforms: 10, major: false },
  HYB: { code: 'HYB', name: 'Secunderabad Jn', city: 'Hyderabad', zone: 'SCR', x: 495, y: 445, platforms: 10, major: true },
  PUNE: { code: 'PUNE', name: 'Pune Jn', city: 'Pune', zone: 'CR', x: 270, y: 455, platforms: 6, major: true },
  SBC: { code: 'SBC', name: 'KSR Bengaluru', city: 'Bengaluru', zone: 'SWR', x: 445, y: 515, platforms: 10, major: true },
  MAS: { code: 'MAS', name: 'MGR Chennai Central', city: 'Chennai', zone: 'SR', x: 635, y: 505, platforms: 12, major: true },
  BZA: { code: 'BZA', name: 'Vijayawada Jn', city: 'Vijayawada', zone: 'SCR', x: 625, y: 430, platforms: 10, major: true },
  VSKP: { code: 'VSKP', name: 'Visakhapatnam', city: 'Visakhapatnam', zone: 'ECoR', x: 735, y: 380, platforms: 8, major: false },
  BBS: { code: 'BBS', name: 'Bhubaneswar', city: 'Bhubaneswar', zone: 'ECoR', x: 790, y: 340, platforms: 6, major: false },
};

// Track segments connecting stations for the stylized SVG network
export const NETWORK_CORRIDORS = [
  ['NDLS', 'JP'], ['JP', 'ADI'], ['ADI', 'MMCT'],
  ['NDLS', 'AGC'], ['AGC', 'BPL'], ['BPL', 'NGP'], ['NGP', 'HYB'], ['HYB', 'SBC'],
  ['JP', 'KOTA'], ['KOTA', 'ADI'], ['KOTA', 'BPL'],
  ['MMCT', 'PUNE'], ['PUNE', 'HYB'], ['PUNE', 'SBC'],
  ['NDLS', 'CNB'], ['CNB', 'LKO'], ['LKO', 'BSB'], ['CNB', 'PRYJ'], ['PRYJ', 'BSB'],
  ['BSB', 'PNBE'], ['PNBE', 'HWH'], ['HWH', 'BBS'], ['BBS', 'VSKP'], ['VSKP', 'BZA'],
  ['BZA', 'MAS'], ['BZA', 'HYB'], ['SBC', 'MAS'], ['NGP', 'BZA'], ['CNB', 'BPL'],
];

export const INITIAL_TRAINS = [
  {
    id: 'tr-12951',
    number: '12951',
    name: 'Mumbai Tejas Rajdhani',
    type: 'High-Speed Express',
    corridor: 'Western Trunk',
    origin: 'MMCT',
    destination: 'NDLS',
    departure: '17:00',
    arrival: '08:32',
    duration: '15h 32m',
    distance: 1384,
    status: 'On Time',
    delayMinutes: 0,
    speedKmh: 128,
    maxSpeedKmh: 130,
    occupancy: 94,
    progress: 0.62,
    currentStationIndex: 2,
    nextStation: 'KOTA',
    etaNext: '12 min',
    temperatureC: 21,
    coaches: 22,
    powerSource: 'Electric WAP-7',
    days: ['Daily'],
    punctualityScore: 97,
    route: [
      { station: 'MMCT', arr: 'Source', dep: '17:00', halt: '—', platform: 1, day: 1, dist: 0, delay: 0, state: 'departed' },
      { station: 'ADI', arr: '22:45', dep: '22:55', halt: '10m', platform: 4, day: 1, dist: 491, delay: 0, state: 'departed' },
      { station: 'KOTA', arr: '03:15', dep: '03:25', halt: '10m', platform: 2, day: 2, dist: 920, delay: 0, state: 'approaching' },
      { station: 'AGC', arr: '06:08', dep: '06:10', halt: '2m', platform: 3, day: 2, dist: 1189, delay: 0, state: 'upcoming' },
      { station: 'NDLS', arr: '08:32', dep: 'Dest', halt: '—', platform: 3, day: 2, dist: 1384, delay: 0, state: 'upcoming' },
    ],
    classes: {
      '1A': { name: 'First AC', fare: 4860, available: 6, total: 24, status: 'AVL 6' },
      '2A': { name: 'AC 2-Tier', fare: 2945, available: 18, total: 108, status: 'AVL 18' },
      '3A': { name: 'AC 3-Tier', fare: 2080, available: 42, total: 320, status: 'AVL 42' },
    },
  },
  {
    id: 'tr-22436',
    number: '22436',
    name: 'Vande Bharat Express',
    type: 'High-Speed Express',
    corridor: 'Northern Corridor',
    origin: 'NDLS',
    destination: 'BSB',
    departure: '06:00',
    arrival: '14:00',
    duration: '8h 00m',
    distance: 759,
    status: 'On Time',
    delayMinutes: 0,
    speedKmh: 156,
    maxSpeedKmh: 160,
    occupancy: 91,
    progress: 0.48,
    currentStationIndex: 1,
    nextStation: 'PRYJ',
    etaNext: '28 min',
    temperatureC: 22,
    coaches: 16,
    powerSource: 'EMU Distributed',
    days: ['Mon', 'Tue', 'Wed', 'Fri', 'Sat', 'Sun'],
    punctualityScore: 99,
    route: [
      { station: 'NDLS', arr: 'Source', dep: '06:00', halt: '—', platform: 16, day: 1, dist: 0, delay: 0, state: 'departed' },
      { station: 'CNB', arr: '10:08', dep: '10:10', halt: '2m', platform: 1, day: 1, dist: 440, delay: 0, state: 'departed' },
      { station: 'PRYJ', arr: '12:08', dep: '12:10', halt: '2m', platform: 6, day: 1, dist: 634, delay: 0, state: 'approaching' },
      { station: 'BSB', arr: '14:00', dep: 'Dest', halt: '—', platform: 5, day: 1, dist: 759, delay: 0, state: 'upcoming' },
    ],
    classes: {
      EC: { name: 'Executive Chair', fare: 3250, available: 9, total: 52, status: 'AVL 9' },
      CC: { name: 'AC Chair Car', fare: 1750, available: 34, total: 420, status: 'AVL 34' },
    },
  },
  {
    id: 'tr-12301',
    number: '12301',
    name: 'Howrah Rajdhani Express',
    type: 'High-Speed Express',
    corridor: 'Eastern Trunk',
    origin: 'HWH',
    destination: 'NDLS',
    departure: '16:50',
    arrival: '10:05',
    duration: '17h 15m',
    distance: 1451,
    status: 'Slight Delay',
    delayMinutes: 14,
    speedKmh: 112,
    maxSpeedKmh: 130,
    occupancy: 96,
    progress: 0.36,
    currentStationIndex: 1,
    nextStation: 'BSB',
    etaNext: '42 min',
    temperatureC: 23,
    coaches: 21,
    powerSource: 'Electric WAP-7',
    days: ['Daily'],
    punctualityScore: 91,
    route: [
      { station: 'HWH', arr: 'Source', dep: '16:50', halt: '—', platform: 9, day: 1, dist: 0, delay: 0, state: 'departed' },
      { station: 'PNBE', arr: '22:15', dep: '22:25', halt: '10m', platform: 1, day: 1, dist: 532, delay: 8, state: 'departed' },
      { station: 'BSB', arr: '01:05', dep: '01:15', halt: '10m', platform: 4, day: 2, dist: 720, delay: 14, state: 'approaching' },
      { station: 'PRYJ', arr: '03:20', dep: '03:25', halt: '5m', platform: 2, day: 2, dist: 862, delay: 14, state: 'upcoming' },
      { station: 'CNB', arr: '05:25', dep: '05:30', halt: '5m', platform: 3, day: 2, dist: 1054, delay: 10, state: 'upcoming' },
      { station: 'NDLS', arr: '10:05', dep: 'Dest', halt: '—', platform: 12, day: 2, dist: 1451, delay: 10, state: 'upcoming' },
    ],
    classes: {
      '1A': { name: 'First AC', fare: 5120, available: 2, total: 24, status: 'AVL 2' },
      '2A': { name: 'AC 2-Tier', fare: 3090, available: 11, total: 108, status: 'AVL 11' },
      '3A': { name: 'AC 3-Tier', fare: 2195, available: 0, total: 320, status: 'RAC 7' },
    },
  },
  {
    id: 'tr-12002',
    number: '12002',
    name: 'Bhopal Shatabdi Express',
    type: 'Intercity',
    corridor: 'Central Spine',
    origin: 'NDLS',
    destination: 'BPL',
    departure: '06:00',
    arrival: '14:40',
    duration: '8h 40m',
    distance: 707,
    status: 'On Time',
    delayMinutes: 0,
    speedKmh: 138,
    maxSpeedKmh: 150,
    occupancy: 84,
    progress: 0.72,
    currentStationIndex: 2,
    nextStation: 'BPL',
    etaNext: '34 min',
    temperatureC: 21,
    coaches: 18,
    powerSource: 'Electric WAP-5',
    days: ['Daily'],
    punctualityScore: 95,
    route: [
      { station: 'NDLS', arr: 'Source', dep: '06:00', halt: '—', platform: 1, day: 1, dist: 0, delay: 0, state: 'departed' },
      { station: 'AGC', arr: '08:06', dep: '08:11', halt: '5m', platform: 2, day: 1, dist: 188, delay: 0, state: 'departed' },
      { station: 'BPL', arr: '14:40', dep: 'Dest', halt: '—', platform: 1, day: 1, dist: 707, delay: 0, state: 'approaching' },
    ],
    classes: {
      EC: { name: 'Executive Chair', fare: 2780, available: 14, total: 56, status: 'AVL 14' },
      CC: { name: 'AC Chair Car', fare: 1465, available: 58, total: 480, status: 'AVL 58' },
    },
  },
  {
    id: 'tr-12627',
    number: '12627',
    name: 'Karnataka Superfast',
    type: 'Superfast',
    corridor: 'Southern Spine',
    origin: 'SBC',
    destination: 'NDLS',
    departure: '19:20',
    arrival: '09:00',
    duration: '37h 40m',
    distance: 2410,
    status: 'Delayed',
    delayMinutes: 46,
    speedKmh: 84,
    maxSpeedKmh: 110,
    occupancy: 89,
    progress: 0.54,
    currentStationIndex: 2,
    nextStation: 'BPL',
    etaNext: '1h 18m',
    temperatureC: 24,
    coaches: 24,
    powerSource: 'Electric WAP-7',
    days: ['Daily'],
    punctualityScore: 79,
    route: [
      { station: 'SBC', arr: 'Source', dep: '19:20', halt: '—', platform: 1, day: 1, dist: 0, delay: 0, state: 'departed' },
      { station: 'HYB', arr: '06:30', dep: '06:45', halt: '15m', platform: 4, day: 2, dist: 625, delay: 18, state: 'departed' },
      { station: 'NGP', arr: '15:10', dep: '15:20', halt: '10m', platform: 2, day: 2, dist: 1205, delay: 32, state: 'departed' },
      { station: 'BPL', arr: '21:15', dep: '21:25', halt: '10m', platform: 3, day: 2, dist: 1600, delay: 46, state: 'approaching' },
      { station: 'AGC', arr: '05:40', dep: '05:45', halt: '5m', platform: 1, day: 3, dist: 2215, delay: 40, state: 'upcoming' },
      { station: 'NDLS', arr: '09:00', dep: 'Dest', halt: '—', platform: 7, day: 3, dist: 2410, delay: 35, state: 'upcoming' },
    ],
    classes: {
      '1A': { name: 'First AC', fare: 5640, available: 4, total: 24, status: 'AVL 4' },
      '2A': { name: 'AC 2-Tier', fare: 3320, available: 16, total: 96, status: 'AVL 16' },
      '3A': { name: 'AC 3-Tier', fare: 2280, available: 27, total: 288, status: 'AVL 27' },
      SL: { name: 'Sleeper Class', fare: 890, available: 0, total: 540, status: 'WL 19' },
    },
  },
  {
    id: 'tr-12840',
    number: '12840',
    name: 'Coromandel Superfast',
    type: 'Superfast',
    corridor: 'East Coast',
    origin: 'MAS',
    destination: 'HWH',
    departure: '07:00',
    arrival: '10:35',
    duration: '27h 35m',
    distance: 1662,
    status: 'On Time',
    delayMinutes: 0,
    speedKmh: 108,
    maxSpeedKmh: 110,
    occupancy: 92,
    progress: 0.44,
    currentStationIndex: 1,
    nextStation: 'VSKP',
    etaNext: '52 min',
    temperatureC: 25,
    coaches: 22,
    powerSource: 'Electric WAP-7',
    days: ['Daily'],
    punctualityScore: 93,
    route: [
      { station: 'MAS', arr: 'Source', dep: '07:00', halt: '—', platform: 8, day: 1, dist: 0, delay: 0, state: 'departed' },
      { station: 'BZA', arr: '13:45', dep: '13:55', halt: '10m', platform: 6, day: 1, dist: 431, delay: 0, state: 'departed' },
      { station: 'VSKP', arr: '19:40', dep: '20:00', halt: '20m', platform: 3, day: 1, dist: 781, delay: 0, state: 'approaching' },
      { station: 'BBS', arr: '02:50', dep: '03:00', halt: '10m', platform: 2, day: 2, dist: 1225, delay: 0, state: 'upcoming' },
      { station: 'HWH', arr: '10:35', dep: 'Dest', halt: '—', platform: 21, day: 2, dist: 1662, delay: 0, state: 'upcoming' },
    ],
    classes: {
      '2A': { name: 'AC 2-Tier', fare: 2650, available: 12, total: 96, status: 'AVL 12' },
      '3A': { name: 'AC 3-Tier', fare: 1840, available: 31, total: 320, status: 'AVL 31' },
      SL: { name: 'Sleeper Class', fare: 710, available: 64, total: 540, status: 'AVL 64' },
    },
  },
  {
    id: 'tr-12019',
    number: '12019',
    name: 'Deccan Queen Intercity',
    type: 'Intercity',
    corridor: 'Western Trunk',
    origin: 'MMCT',
    destination: 'PUNE',
    departure: '17:10',
    arrival: '20:25',
    duration: '3h 15m',
    distance: 192,
    status: 'Boarding',
    delayMinutes: 0,
    speedKmh: 0,
    maxSpeedKmh: 105,
    occupancy: 78,
    progress: 0.04,
    currentStationIndex: 0,
    nextStation: 'PUNE',
    etaNext: '3h 15m',
    temperatureC: 26,
    coaches: 17,
    powerSource: 'Electric WAP-7',
    days: ['Daily'],
    punctualityScore: 98,
    route: [
      { station: 'MMCT', arr: 'Source', dep: '17:10', halt: '—', platform: 5, day: 1, dist: 0, delay: 0, state: 'boarding' },
      { station: 'PUNE', arr: '20:25', dep: 'Dest', halt: '—', platform: 1, day: 1, dist: 192, delay: 0, state: 'upcoming' },
    ],
    classes: {
      EC: { name: 'Executive Vista', fare: 1420, available: 15, total: 44, status: 'AVL 15' },
      CC: { name: 'AC Chair Car', fare: 620, available: 74, total: 360, status: 'AVL 74' },
    },
  },
  {
    id: 'tr-12975',
    number: '12975',
    name: 'Jaipur–Mysuru Express',
    type: 'Sleeper Express',
    corridor: 'Central Spine',
    origin: 'JP',
    destination: 'SBC',
    departure: '19:35',
    arrival: '07:20',
    duration: '35h 45m',
    distance: 2150,
    status: 'Slight Delay',
    delayMinutes: 19,
    speedKmh: 96,
    maxSpeedKmh: 110,
    occupancy: 81,
    progress: 0.28,
    currentStationIndex: 1,
    nextStation: 'NGP',
    etaNext: '2h 04m',
    temperatureC: 23,
    coaches: 22,
    powerSource: 'Electric WAP-4',
    days: ['Thu', 'Sat'],
    punctualityScore: 86,
    route: [
      { station: 'JP', arr: 'Source', dep: '19:35', halt: '—', platform: 3, day: 1, dist: 0, delay: 0, state: 'departed' },
      { station: 'KOTA', arr: '23:10', dep: '23:20', halt: '10m', platform: 1, day: 1, dist: 240, delay: 12, state: 'departed' },
      { station: 'BPL', arr: '06:00', dep: '06:10', halt: '10m', platform: 5, day: 2, dist: 675, delay: 19, state: 'departed' },
      { station: 'NGP', arr: '12:40', dep: '12:50', halt: '10m', platform: 1, day: 2, dist: 1065, delay: 19, state: 'approaching' },
      { station: 'HYB', arr: '21:15', dep: '21:25', halt: '10m', platform: 3, day: 2, dist: 1640, delay: 15, state: 'upcoming' },
      { station: 'SBC', arr: '07:20', dep: 'Dest', halt: '—', platform: 6, day: 3, dist: 2150, delay: 12, state: 'upcoming' },
    ],
    classes: {
      '2A': { name: 'AC 2-Tier', fare: 3120, available: 8, total: 96, status: 'AVL 8' },
      '3A': { name: 'AC 3-Tier', fare: 2140, available: 22, total: 240, status: 'AVL 22' },
      SL: { name: 'Sleeper Class', fare: 840, available: 45, total: 480, status: 'AVL 45' },
    },
  },
  {
    id: 'tr-12229',
    number: '12229',
    name: 'Lucknow Mail Superfast',
    type: 'Sleeper Express',
    corridor: 'Northern Corridor',
    origin: 'LKO',
    destination: 'NDLS',
    departure: '22:00',
    arrival: '06:55',
    duration: '8h 55m',
    distance: 512,
    status: 'On Time',
    delayMinutes: 0,
    speedKmh: 104,
    maxSpeedKmh: 110,
    occupancy: 88,
    progress: 0.65,
    currentStationIndex: 1,
    nextStation: 'NDLS',
    etaNext: '1h 12m',
    temperatureC: 19,
    coaches: 21,
    powerSource: 'Electric WAP-7',
    days: ['Daily'],
    punctualityScore: 94,
    route: [
      { station: 'LKO', arr: 'Source', dep: '22:00', halt: '—', platform: 1, day: 1, dist: 0, delay: 0, state: 'departed' },
      { station: 'CNB', arr: '23:30', dep: '23:35', halt: '5m', platform: 5, day: 1, dist: 72, delay: 0, state: 'departed' },
      { station: 'NDLS', arr: '06:55', dep: 'Dest', halt: '—', platform: 9, day: 2, dist: 512, delay: 0, state: 'approaching' },
    ],
    classes: {
      '1A': { name: 'First AC', fare: 2150, available: 5, total: 18, status: 'AVL 5' },
      '2A': { name: 'AC 2-Tier', fare: 1320, available: 21, total: 96, status: 'AVL 21' },
      '3A': { name: 'AC 3-Tier', fare: 960, available: 49, total: 240, status: 'AVL 49' },
      SL: { name: 'Sleeper Class', fare: 345, available: 88, total: 420, status: 'AVL 88' },
    },
  },
  {
    id: 'tr-12607',
    number: '12607',
    name: 'Lalbagh Coastal Express',
    type: 'Intercity',
    corridor: 'Southern Spine',
    origin: 'MAS',
    destination: 'SBC',
    departure: '15:30',
    arrival: '21:35',
    duration: '6h 05m',
    distance: 362,
    status: 'On Time',
    delayMinutes: 0,
    speedKmh: 102,
    maxSpeedKmh: 110,
    occupancy: 76,
    progress: 0.58,
    currentStationIndex: 0,
    nextStation: 'SBC',
    etaNext: '2h 18m',
    temperatureC: 27,
    coaches: 18,
    powerSource: 'Electric WAP-7',
    days: ['Daily'],
    punctualityScore: 96,
    route: [
      { station: 'MAS', arr: 'Source', dep: '15:30', halt: '—', platform: 3, day: 1, dist: 0, delay: 0, state: 'departed' },
      { station: 'SBC', arr: '21:35', dep: 'Dest', halt: '—', platform: 4, day: 1, dist: 362, delay: 0, state: 'approaching' },
    ],
    classes: {
      CC: { name: 'AC Chair Car', fare: 590, available: 46, total: 320, status: 'AVL 46' },
      SL: { name: 'Second Sitting', fare: 185, available: 112, total: 640, status: 'AVL 112' },
    },
  },
];

export const INITIAL_ALERTS = [
  {
    id: 'al-1',
    severity: 'warning',
    trainNumber: '12627',
    title: 'Signal Clearance Delay near Itarsi–Bhopal Section',
    detail: 'Temporary speed restriction (65 km/h) due to automated track maintenance. Recovery expected post-Agra.',
    time: '6 min ago',
    status: 'active',
  },
  {
    id: 'al-2',
    severity: 'info',
    trainNumber: '12301',
    title: 'Weather Advisory — Light Fog in Eastern Sector',
    detail: 'Train 12301 running 14 min behind schedule between PNBE and BSB. Anti-fog cab signalling engaged.',
    time: '18 min ago',
    status: 'active',
  },
  {
    id: 'al-3',
    severity: 'success',
    trainNumber: '22436',
    title: 'AI Predictive Routing Cleared Green Wave',
    detail: 'Priority slot granted across Prayagraj junction; zero halt drift predicted through final destination.',
    time: '31 min ago',
    status: 'resolved',
  },
  {
    id: 'al-4',
    severity: 'warning',
    trainNumber: '12975',
    title: 'Minor Crossing Congestion at Kota Junction',
    detail: 'Freight rake clearing north loop. +19 min delay projected at Nagpur.',
    time: '44 min ago',
    status: 'active',
  },
];

export const ANALYTICS_TRENDS = {
  punctuality: [
    { label: 'Mon', value: 91 },
    { label: 'Tue', value: 93 },
    { label: 'Wed', value: 89 },
    { label: 'Thu', value: 94 },
    { label: 'Fri', value: 92 },
    { label: 'Sat', value: 96 },
    { label: 'Sun', value: 95 },
  ],
  passengers: [
    { label: 'Mon', value: 148 },
    { label: 'Tue', value: 152 },
    { label: 'Wed', value: 161 },
    { label: 'Thu', value: 159 },
    { label: 'Fri', value: 184 },
    { label: 'Sat', value: 196 },
    { label: 'Sun', value: 178 },
  ],
  classRevenue: [
    { label: 'AC 3-Tier (3A)', value: 38, color: '#00c2ff' },
    { label: 'AC 2-Tier (2A)', value: 26, color: '#3b82f6' },
    { label: 'Chair Car (CC/EC)', value: 19, color: '#38bdf8' },
    { label: 'Sleeper (SL)', value: 11, color: '#1d4ed8' },
    { label: 'First AC (1A)', value: 6, color: '#7dd3fc' },
  ],
};

export function getStation(code) {
  return STATIONS[code] || { code, name: code, city: code, zone: 'IR', x: 500, y: 280, platforms: 4, major: false };
}

export function getTrainCoordinates(train) {
  const route = train.route;
  if (!route || route.length < 2) {
    const s = getStation(train.origin);
    return { x: s.x, y: s.y, angle: 0 };
  }
  const clamped = Math.max(0, Math.min(1, train.progress ?? 0));
  const scaled = clamped * (route.length - 1);
  const segIndex = Math.min(route.length - 2, Math.floor(scaled));
  const t = scaled - segIndex;
  const from = getStation(route[segIndex].station);
  const to = getStation(route[segIndex + 1].station);
  const x = from.x + (to.x - from.x) * t;
  const y = from.y + (to.y - from.y) * t;
  const angle = Math.atan2(to.y - from.y, to.x - from.x) * (180 / Math.PI);
  return { x, y, angle };
}

export function getRoutePolyline(train) {
  return (train.route || [])
    .map((stop) => {
      const s = getStation(stop.station);
      return `${s.x},${s.y}`;
    })
    .join(' ');
}

export function generateSeatLayout(classCode, seed = 1) {
  // Returns rows of seats for a coach visual preview
  const isChair = classCode === 'EC' || classCode === 'CC';
  const rows = isChair ? 10 : 8;
  const layout = [];
  for (let r = 1; r <= rows; r++) {
    const cols = isChair
      ? classCode === 'EC'
        ? ['A', 'B', null, 'C', 'D']
        : ['A', 'B', 'C', null, 'D', 'E']
      : classCode === '1A'
        ? ['LB', 'UB', null, 'LB', 'UB']
        : ['LB', 'MB', 'UB', null, 'SL', 'SU'];
    const rowSeats = cols.map((col, idx) => {
      if (!col) return null;
      const hash = (r * 17 + idx * 31 + seed * 13) % 10;
      const booked = hash < 4;
      const num = (r - 1) * (isChair ? 5 : 6) + idx + 1;
      return {
        id: `${classCode}-${r}-${col}`,
        label: `${r}${col}`,
        number: num,
        type: col,
        booked,
      };
    });
    layout.push({ row: r, seats: rowSeats });
  }
  return layout;
}
