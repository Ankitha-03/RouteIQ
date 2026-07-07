// BMTC GTFS data — June 2026 verified
// Coordinate field: lng (normalized from GTFS lon)
// Bidirectional: routes include a `directions` object keyed by direction ID.
// Direction "0" is typically outbound (from the listed `longName` first terminus).
// Direction "1" is the reverse.

const BMTC_ROUTES = [

  // ─────────────────────────────────────────────────────────────────
  // 305-C  Bisanahalli ⇔ Tin Factory (via ITPL corridor)
  // ─────────────────────────────────────────────────────────────────
  {
    id: '305-C', shortName: '305-C',
    longName: 'Bisanahalli ⇔ Tin Factory',
    frequency_peak: 15, frequency_offpeak: 25, type: 'Ordinary',
    directions: {
      // dir "1": Bisanahalli → Tin Factory (westbound, 24 stops)
      // Mallasandra at idx 2, Hope Farm at idx 9
      '1': [
        { name: 'Bisanahalli',                   lat: 13.00884, lng: 77.81304 },  // 0
        { name: 'Bisanahalli Cross',              lat: 13.00750, lng: 77.80900 },  // 1
        { name: 'Mallasandra',                    lat: 13.00820, lng: 77.78410 },  // 2 ←
        { name: 'Koraluru',                       lat: 12.99790, lng: 77.78420 },  // 3
        { name: 'Soukya Hospital Junction',       lat: 12.98795, lng: 77.78205 },  // 4
        { name: 'Thirumalashettyhalli Cross',     lat: 12.98620, lng: 77.78110 },  // 5
        { name: 'Channasandra Cross',             lat: 12.98450, lng: 77.77300 },  // 6
        { name: 'Channasandra',                   lat: 12.98347, lng: 77.76803 },  // 7
        { name: 'MVJ College Channasandra',       lat: 12.98283, lng: 77.76082 },  // 8
        { name: 'Hope Farm',                      lat: 12.98430, lng: 77.75148 },  // 9 ←
        { name: 'BPL',                            lat: 12.98525, lng: 77.74828 },  // 10
        { name: 'GR Tech Park ITPL',              lat: 12.98656, lng: 77.74344 },  // 11
        { name: 'ITPL',                           lat: 12.98766, lng: 77.73704 },  // 12
        { name: 'Pattandur Agrahara Gate',        lat: 12.98780, lng: 77.73366 },  // 13
        { name: 'Big Bazar ITPL',                 lat: 12.98823, lng: 77.73197 },  // 14
        { name: 'Hoodi',                          lat: 12.99191, lng: 77.71580 },  // 15
        { name: 'Hoodi Metro Station',            lat: 12.98863, lng: 77.71150 },  // 16
        { name: 'Hoodi Junction',                 lat: 12.99050, lng: 77.71000 },  // 17
        { name: 'Garudacharpalya',                lat: 12.99388, lng: 77.70172 },  // 18
        { name: 'Ramamurthy Nagar Main Road',     lat: 12.99600, lng: 77.69000 },  // 19
        { name: 'KR Pura Railway Station',        lat: 12.99998, lng: 77.67654 },  // 20
        { name: 'KR Pura Bus Stand',              lat: 12.99700, lng: 77.67200 },  // 21
        { name: 'KR Pura Junction',               lat: 12.99650, lng: 77.66950 },  // 22
        { name: 'Tin Factory',                    lat: 12.99698, lng: 77.66937 },  // 23
      ],
      // dir "0": Tin Factory → Bisanahalli (eastbound, same stops reversed)
      '0': [
        { name: 'Tin Factory',                    lat: 12.99698, lng: 77.66937 },  // 0
        { name: 'KR Pura Junction',               lat: 12.99650, lng: 77.66950 },  // 1
        { name: 'KR Pura Bus Stand',              lat: 12.99700, lng: 77.67200 },  // 2
        { name: 'KR Pura Railway Station',        lat: 12.99998, lng: 77.67654 },  // 3
        { name: 'Ramamurthy Nagar Main Road',     lat: 12.99600, lng: 77.69000 },  // 4
        { name: 'Garudacharpalya',                lat: 12.99388, lng: 77.70172 },  // 5
        { name: 'Hoodi Junction',                 lat: 12.99050, lng: 77.71000 },  // 6
        { name: 'Hoodi Metro Station',            lat: 12.98863, lng: 77.71150 },  // 7
        { name: 'Hoodi',                          lat: 12.99191, lng: 77.71580 },  // 8
        { name: 'Big Bazar ITPL',                 lat: 12.98823, lng: 77.73197 },  // 9
        { name: 'Pattandur Agrahara Gate',        lat: 12.98780, lng: 77.73366 },  // 10
        { name: 'ITPL',                           lat: 12.98766, lng: 77.73704 },  // 11
        { name: 'GR Tech Park ITPL',              lat: 12.98656, lng: 77.74344 },  // 12
        { name: 'BPL',                            lat: 12.98525, lng: 77.74828 },  // 13
        { name: 'Hope Farm',                      lat: 12.98430, lng: 77.75148 },  // 14
        { name: 'MVJ College Channasandra',       lat: 12.98283, lng: 77.76082 },  // 15
        { name: 'Channasandra',                   lat: 12.98347, lng: 77.76803 },  // 16
        { name: 'Channasandra Cross',             lat: 12.98450, lng: 77.77300 },  // 17
        { name: 'Thirumalashettyhalli Cross',     lat: 12.98620, lng: 77.78110 },  // 18
        { name: 'Soukya Hospital Junction',       lat: 12.98795, lng: 77.78205 },  // 19
        { name: 'Koraluru',                       lat: 12.99790, lng: 77.78420 },  // 20
        { name: 'Mallasandra',                    lat: 13.00820, lng: 77.78410 },  // 21
        { name: 'Bisanahalli Cross',              lat: 13.00750, lng: 77.80900 },  // 22
        { name: 'Bisanahalli',                    lat: 13.00884, lng: 77.81304 },  // 23
      ],
    },
  },

  // ─────────────────────────────────────────────────────────────────
  // 331  Shivajinagara Bus Station ⇔ Kadugodi Bus Station
  // ─────────────────────────────────────────────────────────────────
  {
    id: '331', shortName: '331',
    longName: 'Shivajinagara Bus Station ⇔ Kadugodi Bus Station',
    frequency_peak: 10, frequency_offpeak: 18, type: 'Ordinary',
    directions: {
      // dir "0": SBS → Kadugodi (36 stops)
      // Marathahalli at idx 19, Hope Farm at idx 33, Kadugodi Bus Station at idx 35
      '0': [
        { name: 'Shivajinagara Bus Station',      lat: 12.98396, lng: 77.60323 },  // 0
        { name: 'Ulsoor Lake',                    lat: 12.97730, lng: 77.61600 },  // 1
        { name: 'Murphy Town',                    lat: 12.97650, lng: 77.63200 },  // 2
        { name: 'Indira Nagar 100ft Road',        lat: 12.97100, lng: 77.63900 },  // 3
        { name: 'Defence Colony',                 lat: 12.96600, lng: 77.63800 },  // 4
        { name: 'Domlur Flyover',                 lat: 12.96400, lng: 77.63700 },  // 5
        { name: 'Domlur',                         lat: 12.96045, lng: 77.63782 },  // 6
        { name: 'HAL Airport Road',               lat: 12.95900, lng: 77.65000 },  // 7
        { name: 'HAL Old Airport Road',           lat: 12.95700, lng: 77.65900 },  // 8
        { name: 'HAL 2nd Stage',                  lat: 12.95500, lng: 77.66600 },  // 9
        { name: 'Sony World Junction',            lat: 12.95200, lng: 77.66900 },  // 10
        { name: 'Koramangala 5th Block',          lat: 12.94800, lng: 77.65800 },  // 11
        { name: 'Koramangala Water Tank',         lat: 12.93900, lng: 77.65300 },  // 12
        { name: 'Sarjapur ORR Junction',          lat: 12.93300, lng: 77.65500 },  // 13
        { name: 'Kadubeesanahalli',               lat: 12.93600, lng: 77.67400 },  // 14
        { name: 'Bellandur',                      lat: 12.93700, lng: 77.68500 },  // 15
        { name: 'Outer Ring Road',                lat: 12.94200, lng: 77.69500 },  // 16
        { name: 'Marathahalli Flyover',           lat: 12.95500, lng: 77.70000 },  // 17
        { name: 'Marathahalli Bridge',            lat: 12.95690, lng: 77.70215 },  // 18
        { name: 'Marathahalli',                   lat: 12.95626, lng: 77.69409 },  // 19 ←
        { name: 'Marathahalli Pipeline',          lat: 12.95700, lng: 77.70600 },  // 20
        { name: 'Spice Garden',                   lat: 12.95800, lng: 77.71100 },  // 21
        { name: 'Kundalahalli Gate',              lat: 12.95593, lng: 77.71574 },  // 22
        { name: 'Panathur Road',                  lat: 12.96100, lng: 77.72100 },  // 23
        { name: 'Panathur Main Road',             lat: 12.97000, lng: 77.72500 },  // 24
        { name: 'Hoodi Junction',                 lat: 12.99050, lng: 77.71000 },  // 25
        { name: 'Hoodi',                          lat: 12.99191, lng: 77.71580 },  // 26
        { name: 'Hoodi Metro Station',            lat: 12.98863, lng: 77.71150 },  // 27
        { name: 'Big Bazar ITPL',                 lat: 12.98823, lng: 77.73197 },  // 28
        { name: 'Pattandur Agrahara Gate',        lat: 12.98780, lng: 77.73366 },  // 29
        { name: 'ITPL',                           lat: 12.98766, lng: 77.73704 },  // 30
        { name: 'GR Tech Park ITPL',              lat: 12.98656, lng: 77.74344 },  // 31
        { name: 'BPL',                            lat: 12.98525, lng: 77.74828 },  // 32
        { name: 'Hope Farm',                      lat: 12.98430, lng: 77.75148 },  // 33 ←
        { name: 'Kadugodi Bridge',                lat: 12.99439, lng: 77.75775 },  // 34
        { name: 'Kadugodi Bus Station',           lat: 12.99563, lng: 77.75855 },  // 35
      ],
    },
  },

  // ─────────────────────────────────────────────────────────────────
  // KBS-1K  Kempegowda Bus Station ⇔ Kadugodi Bus Station
  // ─────────────────────────────────────────────────────────────────
  {
    id: 'KBS-1K', shortName: 'KBS-1K',
    longName: 'Kempegowda Bus Station ⇔ Kadugodi Bus Station',
    frequency_peak: 8, frequency_offpeak: 15, type: 'Ordinary',
    directions: {
      // dir "0": KBS → Kadugodi (39 stops)
      // Marathahalli at idx 23, Hope Farm at idx 36, Kadugodi Bus Station at idx 38
      '0': [
        { name: 'Kempegowda Bus Station',         lat: 12.97751, lng: 77.57141 },  // 0
        { name: 'KR Market',                      lat: 12.96437, lng: 77.57736 },  // 1
        { name: 'City Market',                    lat: 12.96300, lng: 77.58000 },  // 2
        { name: 'Gandhi Nagar',                   lat: 12.96200, lng: 77.58300 },  // 3
        { name: 'Corporation',                    lat: 12.96820, lng: 77.58936 },  // 4
        { name: 'Cubbon Park',                    lat: 12.97500, lng: 77.59700 },  // 5
        { name: 'Richmond Circle',                lat: 12.96580, lng: 77.60433 },  // 6
        { name: 'Halasuru',                       lat: 12.97793, lng: 77.62830 },  // 7
        { name: 'Ulsoor Road',                    lat: 12.97500, lng: 77.63500 },  // 8
        { name: 'Murphy Town',                    lat: 12.97200, lng: 77.63800 },  // 9
        { name: 'Indira Nagar 100ft Road',        lat: 12.97100, lng: 77.63900 },  // 10
        { name: 'Defence Colony',                 lat: 12.96600, lng: 77.63800 },  // 11
        { name: 'Domlur Layout',                  lat: 12.96400, lng: 77.63500 },  // 12
        { name: 'Domlur',                         lat: 12.96045, lng: 77.63782 },  // 13
        { name: 'HAL Airport Road',               lat: 12.95900, lng: 77.65000 },  // 14
        { name: 'HAL Old Airport Road',           lat: 12.95700, lng: 77.65900 },  // 15
        { name: 'HAL 2nd Stage',                  lat: 12.95500, lng: 77.66600 },  // 16
        { name: 'Sony World Junction',            lat: 12.95200, lng: 77.66900 },  // 17
        { name: 'Koramangala',                    lat: 12.93800, lng: 77.64500 },  // 18
        { name: 'Outer Ring Road',                lat: 12.94200, lng: 77.67500 },  // 19
        { name: 'Kadubeesanahalli',               lat: 12.93600, lng: 77.68500 },  // 20
        { name: 'Bellandur',                      lat: 12.93700, lng: 77.69500 },  // 21
        { name: 'Marathahalli Bridge',            lat: 12.95690, lng: 77.70215 },  // 22
        { name: 'Marathahalli',                   lat: 12.95626, lng: 77.69409 },  // 23 ←
        { name: 'Marathahalli Pipeline',          lat: 12.95700, lng: 77.70600 },  // 24
        { name: 'SLV Complex Marathahalli',       lat: 12.95800, lng: 77.71000 },  // 25
        { name: 'Kundalahalli Gate',              lat: 12.95593, lng: 77.71574 },  // 26
        { name: 'Panathur Road',                  lat: 12.96100, lng: 77.72100 },  // 27
        { name: 'Panathur Main Road',             lat: 12.97000, lng: 77.72500 },  // 28
        { name: 'Hoodi Junction',                 lat: 12.99050, lng: 77.71000 },  // 29
        { name: 'Hoodi',                          lat: 12.99191, lng: 77.71580 },  // 30
        { name: 'Hoodi Metro Station',            lat: 12.98863, lng: 77.71150 },  // 31
        { name: 'Big Bazar ITPL',                 lat: 12.98823, lng: 77.73197 },  // 32
        { name: 'Pattandur Agrahara Gate',        lat: 12.98780, lng: 77.73366 },  // 33
        { name: 'ITPL',                           lat: 12.98766, lng: 77.73704 },  // 34
        { name: 'GR Tech Park ITPL',              lat: 12.98656, lng: 77.74344 },  // 35
        { name: 'Hope Farm',                      lat: 12.98430, lng: 77.75148 },  // 36 ←
        { name: 'Kadugodi Bridge',                lat: 12.99439, lng: 77.75775 },  // 37
        { name: 'Kadugodi Bus Station',           lat: 12.99563, lng: 77.75855 },  // 38
      ],
    },
  },

  // ─────────────────────────────────────────────────────────────────
  // 305-S  Naduvatti ⇔ Kempegowda Bus Station
  // ─────────────────────────────────────────────────────────────────
  {
    id: '305-S', shortName: '305-S',
    longName: 'Naduvatti ⇔ Kempegowda Bus Station',
    frequency_peak: 12, frequency_offpeak: 20, type: 'Ordinary',
    directions: {
      // dir "1": Mallasandra → KBS (26 stops)
      // Mallasandra at idx 0, Hope Farm at idx 6
      '1': [
        { name: 'Mallasandra',                    lat: 13.00810, lng: 77.78412 },  // 0 ←
        { name: 'Koraluru',                       lat: 12.99790, lng: 77.78420 },  // 1
        { name: 'Soukya Hospital Junction',       lat: 12.98795, lng: 77.78205 },  // 2
        { name: 'Thirumalashettyhalli Cross',     lat: 12.98620, lng: 77.78110 },  // 3
        { name: 'Channasandra',                   lat: 12.98347, lng: 77.76803 },  // 4
        { name: 'MVJ College Channasandra',       lat: 12.98283, lng: 77.76082 },  // 5
        { name: 'Hope Farm',                      lat: 12.98430, lng: 77.75148 },  // 6 ←
        { name: 'BPL',                            lat: 12.98525, lng: 77.74828 },  // 7
        { name: 'GR Tech Park ITPL',              lat: 12.98656, lng: 77.74344 },  // 8
        { name: 'ITPL',                           lat: 12.98766, lng: 77.73704 },  // 9
        { name: 'Pattandur Agrahara Gate',        lat: 12.98780, lng: 77.73366 },  // 10
        { name: 'Hoodi',                          lat: 12.99191, lng: 77.71580 },  // 11
        { name: 'Hoodi Metro Station',            lat: 12.98863, lng: 77.71150 },  // 12
        { name: 'Hoodi Junction',                 lat: 12.99050, lng: 77.71000 },  // 13
        { name: 'Garudacharpalya',                lat: 12.99388, lng: 77.70172 },  // 14
        { name: 'KR Pura Railway Station',        lat: 12.99998, lng: 77.67654 },  // 15
        { name: 'KR Pura Bus Stand',              lat: 12.99700, lng: 77.67200 },  // 16
        { name: 'Tin Factory',                    lat: 12.99645, lng: 77.66857 },  // 17
        { name: 'Benniganahalli',                 lat: 12.99406, lng: 77.66320 },  // 18
        { name: 'Bayyappanahalli Metro Station',  lat: 12.98967, lng: 77.65404 },  // 19
        { name: 'Swamy Vivekananda Metro Station',lat: 12.98507, lng: 77.64340 },  // 20
        { name: 'Halasuru',                       lat: 12.97793, lng: 77.62830 },  // 21
        { name: 'Richmond Circle',                lat: 12.96580, lng: 77.60433 },  // 22
        { name: 'Corporation',                    lat: 12.96820, lng: 77.58936 },  // 23
        { name: 'KR Market',                      lat: 12.96437, lng: 77.57736 },  // 24
        { name: 'Kempegowda Bus Station',         lat: 12.97751, lng: 77.57141 },  // 25
      ],
    },
  },

];

module.exports = { BMTC_ROUTES };
