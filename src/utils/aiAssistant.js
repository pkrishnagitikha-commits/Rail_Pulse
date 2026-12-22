import { getStation, STATIONS } from '../data/railData';

function normalize(str) {
  return (str || '').toLowerCase().trim();
}

function findMatchingTrains(text, trains) {
  const q = normalize(text);
  return trains.filter((t) => {
    const numMatch = q.includes(t.number.toLowerCase());
    const nameMatch = t.name
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3 && !['express', 'superfast', 'mail', 'intercity'].includes(w))
      .some((w) => q.includes(w));
    return numMatch || nameMatch;
  });
}

function findMentionedStations(text) {
  const q = normalize(text);
  const found = [];
  Object.values(STATIONS).forEach((s) => {
    const names = [s.code.toLowerCase(), s.city.toLowerCase(), s.name.toLowerCase()];
    if (names.some((n) => n.length >= 3 && q.includes(n))) {
      found.push(s.code);
    }
  });
  return [...new Set(found)];
}

export function generateAIResponse(prompt, trains, alerts) {
  const q = normalize(prompt);
  const matchedTrains = findMatchingTrains(prompt, trains);
  const stationCodes = findMentionedStations(prompt);

  // 1. Fleet summary / overview / KPI
  if (
    q.includes('summary') ||
    q.includes('overview') ||
    q.includes('fleet') ||
    q.includes('network status') ||
    q.includes('how many trains')
  ) {
    const onTime = trains.filter((t) => t.status === 'On Time' || t.status === 'Boarding').length;
    const delayed = trains.filter((t) => t.status === 'Delayed' || t.status === 'Slight Delay').length;
    const avgSpeed = Math.round(
      trains.filter((t) => t.speedKmh > 0).reduce((acc, t) => acc + t.speedKmh, 0) /
        Math.max(1, trains.filter((t) => t.speedKmh > 0).length)
    );
    const activeAlerts = alerts.filter((a) => a.status === 'active').length;
    const otp = Math.round((onTime / Math.max(1, trains.length)) * 100);

    return {
      text: `Here is the live **RailPulse AI Network Snapshot**:\n\n• **${trains.length} active services** monitored across all trunk corridors.\n• **On-Time Performance:** ${otp}% (${onTime} on schedule / boarding, ${delayed} delayed).\n• **Average Moving Speed:** ${avgSpeed} km/h.\n• **Active Advisories:** ${activeAlerts} operational alert(s) currently tracked.\n\nBelow are the priority trains requiring attention or moving at peak speed.`,
      trains: trains.filter((t) => t.delayMinutes > 0 || t.speedKmh >= 130).slice(0, 3),
      suggestions: ['Which trains are delayed?', 'Track 22436 Vande Bharat', 'Open Admin Analytics'],
      quickLink: { label: 'Open Admin Dashboard', to: '/admin' },
    };
  }

  // 2. Delayed trains query
  if (q.includes('delay') || q.includes('late') || q.includes('behind') || q.includes('alert')) {
    const delayed = [...trains]
      .filter((t) => t.delayMinutes > 0 || t.status.toLowerCase().includes('delay'))
      .sort((a, b) => b.delayMinutes - a.delayMinutes);

    if (delayed.length === 0) {
      return {
        text: 'Great news — every monitored train across the RailPulse network is currently running **On Time** with zero active delay warnings.',
        trains: trains.slice(0, 2),
        suggestions: ['Show fleet summary', 'Fastest train right now'],
      };
    }

    const activeAlerts = alerts.filter((a) => a.status === 'active');
    return {
      text: `I found **${delayed.length} delayed service(s)** and **${activeAlerts.length} active alert(s)**. The largest variance is on **${delayed[0].number} ${delayed[0].name}** (+${delayed[0].delayMinutes} min near ${getStation(delayed[0].nextStation).name}).\n\nAI recovery routing estimates 6–11 minutes can be recaptured on the next double-tracked corridor.`,
      trains: delayed,
      suggestions: [`Track ${delayed[0].number}`, 'Show schedule for ' + delayed[0].number, 'Fleet summary'],
      quickLink: { label: 'Open Live Tracker', to: `/track?train=${delayed[0].number}` },
    };
  }

  // 3. Fastest train query
  if (q.includes('fastest') || q.includes('speed') || q.includes('quickest')) {
    const sorted = [...trains].sort((a, b) => b.speedKmh - a.speedKmh);
    const top = sorted[0];
    return {
      text: `The fastest active service right now is **${top.number} ${top.name}**, cruising at **${top.speedKmh} km/h** (max ${top.maxSpeedKmh} km/h) on the ${top.corridor}. Next approach: **${getStation(top.nextStation).name}** in ${top.etaNext}.`,
      trains: sorted.slice(0, 3),
      suggestions: [`Track ${top.number}`, `Seats on ${top.number}`, 'Show delayed trains'],
      quickLink: { label: `Track ${top.number}`, to: `/track?train=${top.number}` },
    };
  }

  // 4. Specific train matched (by number or name)
  if (matchedTrains.length > 0) {
    const t = matchedTrains[0];
    const origin = getStation(t.origin);
    const dest = getStation(t.destination);
    const next = getStation(t.nextStation);

    if (q.includes('seat') || q.includes('book') || q.includes('fare') || q.includes('ticket') || q.includes('avail')) {
      const classLines = Object.entries(t.classes)
        .map(([code, c]) => `• **${code} (${c.name})** — ${c.status} · ₹${c.fare.toLocaleString()}`)
        .join('\n');
      return {
        text: `Here is the live seat availability and fare breakdown for **${t.number} ${t.name}** (${origin.city} → ${dest.city}):\n\n${classLines}\n\nCurrent train occupancy is **${t.occupancy}%**.`,
        trains: [t],
        suggestions: [`Schedule for ${t.number}`, `Track ${t.number}`, 'Show other trains'],
        quickLink: { label: 'Reserve / Select Seats', to: `/seats?train=${t.number}` },
      };
    }

    if (q.includes('schedule') || q.includes('timing') || q.includes('time') || q.includes('stop') || q.includes('halt') || q.includes('platform')) {
      const stopLines = t.route
        .map((st) => `• **${getStation(st.station).name} (${st.station})** — Arr ${st.arr} / Dep ${st.dep} · Plat ${st.platform}${st.delay > 0 ? ` (+${st.delay}m)` : ''}`)
        .join('\n');
      return {
        text: `Complete timetable for **${t.number} ${t.name}** (${t.duration}, ${t.distance} km):\n\n${stopLines}`,
        trains: [t],
        suggestions: [`Seats on ${t.number}`, `Track ${t.number}`, 'Delayed trains'],
        quickLink: { label: 'View Full Timetable', to: `/schedule?train=${t.number}` },
      };
    }

    return {
      text: `**${t.number} ${t.name}** is currently **${t.status}**${t.delayMinutes > 0 ? ` (+${t.delayMinutes} min)` : ''}.\n\n• **Route:** ${origin.name} → ${dest.name} (${t.distance} km)\n• **Speed:** ${t.speedKmh} km/h (${t.powerSource})\n• **Next Stop:** ${next.name} (ETA ${t.etaNext})\n• **Occupancy:** ${t.occupancy}% · Punctuality Score: ${t.punctualityScore}%`,
      trains: [t],
      suggestions: [`Seats on ${t.number}`, `Schedule for ${t.number}`, 'Check delayed trains'],
      quickLink: { label: `Open Live Map for ${t.number}`, to: `/track?train=${t.number}` },
    };
  }

  // 5. Route search between stations
  if (stationCodes.length >= 2) {
    const [a, b] = stationCodes;
    const direct = trains.filter((t) => {
      const codes = t.route.map((r) => r.station);
      return codes.includes(a) && codes.includes(b);
    });
    if (direct.length > 0) {
      return {
        text: `I found **${direct.length} matching service(s)** connecting **${getStation(a).city}** and **${getStation(b).city}**. Click any train card below to view live telemetry, timetable, or seat availability.`,
        trains: direct,
        suggestions: [`Seats on ${direct[0].number}`, `Schedule for ${direct[0].number}`],
        quickLink: { label: 'Compare in Search', to: `/search?from=${a}&to=${b}` },
      };
    }
    return {
      text: `No single direct train in the current sample schedule links **${getStation(a).name}** and **${getStation(b).name}**, though connecting services exist via major trunk hubs like **New Delhi (NDLS)**, **Bhopal (BPL)**, or **Nagpur (NGP)**.`,
      trains: trains.filter((t) => t.route.some((r) => r.station === a || r.station === b)).slice(0, 3),
      suggestions: ['Fleet summary', 'Fastest train right now', 'Trains from Delhi to Mumbai'],
    };
  }

  // 6. Single station lookup
  if (stationCodes.length === 1) {
    const code = stationCodes[0];
    const st = getStation(code);
    const passing = trains.filter((t) => t.route.some((r) => r.station === code));
    return {
      text: `**${st.name} (${st.code})** — ${st.zone} Zone · ${st.platforms} platforms.\nCurrently tracking **${passing.length} active train(s)** passing through this station.`,
      trains: passing.slice(0, 3),
      suggestions: ['Show delayed trains', 'Fleet summary'],
      quickLink: { label: `Search ${st.city} Trains`, to: `/search?q=${st.city}` },
    };
  }

  // 7. Help / fallback
  return {
    text: `I'm **RailPulse AI**, your live railway operations copilot. I can answer questions using real-time fleet data:\n\n• **Live Tracking:** "Track 12951" or "Status of Vande Bharat"\n• **Delays & Alerts:** "Which trains are delayed?"\n• **Seat Availability:** "Seats on 22436" or "Fare for Howrah Rajdhani"\n• **Timetables:** "Schedule for 12002"\n• **Route Lookup:** "Trains between Delhi and Mumbai"\n• **Operations:** "Give me a fleet summary"`,
    trains: [],
    suggestions: [
      'Give me a fleet summary',
      'Which trains are delayed?',
      'Track 22436 Vande Bharat',
      'Seats on 12951',
    ],
  };
}
