// Real BMTC stops from official GTFS feed
// Do not modify names or coordinates without verification against source data

const BMTC_STOPS = {
  "33774": { name: "Mallasandra",                      lat: 13.0082,   lng: 77.7841  },
  "33775": { name: "Mallasandra",                      lat: 13.0081,   lng: 77.78412 },
  "22090": { name: "Koraluru",                         lat: 12.9979,   lng: 77.7842  },
  "22091": { name: "Soukya Hospital Junction",         lat: 12.98795,  lng: 77.78205 },
  "22092": { name: "Thirumalashettyhalli Cross",       lat: 12.9862,   lng: 77.7811  },
  "38634": { name: "Channasandra",                     lat: 12.98347,  lng: 77.76803 },
  "34701": { name: "MVJ College Channasandra",         lat: 12.98283,  lng: 77.76082 },
  "37509": { name: "Hope Farm",                        lat: 12.9843,   lng: 77.75148 },
  "22053": { name: "BPL",                              lat: 12.98525,  lng: 77.74828 },
  "22052": { name: "GR Tech Park ITPL",                lat: 12.98656,  lng: 77.74344 },
  "22049": { name: "ITPL",                             lat: 12.98766,  lng: 77.73704 },
  "22050": { name: "Pattandur Agrahara Gate",          lat: 12.9878,   lng: 77.73366 },
  "22051": { name: "Big Bazzar ITPL",                  lat: 12.98823,  lng: 77.73197 },
  "22063": { name: "Hoodi",                            lat: 12.99191,  lng: 77.7158  },
  "22064": { name: "Hoodi Metro Station",              lat: 12.98863,  lng: 77.7115  },
  "22065": { name: "Garudacharpalya",                  lat: 12.99388,  lng: 77.70172 },
  "22062": { name: "Kundalahalli Gate",                lat: 12.95593,  lng: 77.71574 },
  "22061": { name: "Marathahalli Bridge",              lat: 12.9569,   lng: 77.70215 },
  "22060": { name: "Marathahalli",                     lat: 12.95626,  lng: 77.69409 },
  "22071": { name: "KR Pura Railway Station",          lat: 12.99998,  lng: 77.67654 },
  "22070": { name: "Tin Factory",                      lat: 12.99645,  lng: 77.66857 },
  "22072": { name: "Benniganahalli",                   lat: 12.99406,  lng: 77.6632  },
  "22073": { name: "Bayyappanahalli Metro Station",    lat: 12.98967,  lng: 77.65404 },
  "22074": { name: "Swamy Vivekananda Metro Station",  lat: 12.98507,  lng: 77.6434  },
  "22080": { name: "Halasuru",                         lat: 12.97793,  lng: 77.6283  },
  "22085": { name: "Town Hall",                        lat: 12.96355,  lng: 77.58375 },
  "22086": { name: "Richmond Circle",                  lat: 12.9658,   lng: 77.60433 },
  "22081": { name: "Corporation",                      lat: 12.9682,   lng: 77.58936 },
  "22082": { name: "KR Market",                        lat: 12.96437,  lng: 77.57736 },
  "22083": { name: "Kempegowda Bus Station",           lat: 12.97751,  lng: 77.57141 },
  "22084": { name: "Shivajinagara Bus Station",        lat: 12.98396,  lng: 77.60323 },
  "20902": { name: "Kadugodi Bus Station",             lat: 12.99563,  lng: 77.75855 },
  "20900": { name: "Kadugodi Bridge",                  lat: 12.99439,  lng: 77.75775 },
  "36763": { name: "Kadugodi Metro Station",           lat: 12.99532,  lng: 77.75796 },
};

const stopList = Object.entries(BMTC_STOPS).map(([id, s]) => ({ id, name: s.name, lat: s.lat, lng: s.lng }));

module.exports = { BMTC_STOPS, stopList };
