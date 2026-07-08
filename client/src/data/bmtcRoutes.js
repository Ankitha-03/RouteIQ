// BMTC GTFS — June 2026 verified
// Derived from server/data/gtfsRoutes.js (authoritative source).
// lon normalized to lng. Display direction chosen per route.
// When gtfsRoutes.js changes, mirror those changes here.

const ROUTE_DEFS = [

  // ── KBS-1I  Kempegowda Bus Station ⇔ BEML Factory ──────────────────────
  {
    id: 'KBS-1I', number: 'KBS-1I',
    name: 'Kempegowda Bus Station ⇔ BEML Factory',
    from: 'Kempegowda Bus Station', to: 'Kadugodi Bus Station',
    type: 'Ordinary', frequency: { peak: 10, offPeak: 18 },
    stops: [
      { name: 'Kempegowda Bus Station', lat: 12.97751, lng: 77.57141 },
      { name: 'Maharani College', lat: 12.97703, lng: 77.5858 },
      { name: 'KR Circle', lat: 12.97386, lng: 77.58661 },
      { name: 'St Marthas Hospital', lat: 12.96945, lng: 77.58716 },
      { name: 'Corporation', lat: 12.9682, lng: 77.58936 },
      { name: 'Richmond Circle', lat: 12.96738, lng: 77.59946 },
      { name: 'St Joseph College', lat: 12.97036, lng: 77.60368 },
      { name: 'Mayohall', lat: 12.97349, lng: 77.61051 },
      { name: 'Hosmat Hospital', lat: 12.96879, lng: 77.61333 },
      { name: 'Military Accounts Office', lat: 12.96694, lng: 77.62089 },
      { name: 'Indiranagar', lat: 12.9784, lng: 77.6408 },
      { name: 'Commando Hospital', lat: 12.96364, lng: 77.62641 },
      { name: 'Domlur', lat: 12.96111, lng: 77.63809 },
      { name: 'Domlur Flyover', lat: 12.96048, lng: 77.64352 },
      { name: 'Kodihalli', lat: 12.96, lng: 77.64758 },
      { name: 'NAL/Manipal Hospital', lat: 12.95964, lng: 77.65076 },
      { name: 'Murugeshpalya', lat: 12.95936, lng: 77.65618 },
      { name: 'Konena Agrahara', lat: 12.95914, lng: 77.65962 },
      { name: 'HAL Main Gate', lat: 12.95821, lng: 77.66821 },
      { name: 'HAL Admin Gate', lat: 12.95813, lng: 77.66949 },
      { name: 'Helicopter Division', lat: 12.95582, lng: 77.67735 },
      { name: 'HAL Kalyana Mantap', lat: 12.9546, lng: 77.68215 },
      { name: 'Yamalur Cross', lat: 12.95525, lng: 77.68829 },
      { name: 'Marathahalli', lat: 12.95626, lng: 77.69409 },
      { name: 'Marathahalli Bridge', lat: 12.9569, lng: 77.70215 },
      { name: 'Munnekolalu Cross (Spice Garden)', lat: 12.9564, lng: 77.70927 },
      { name: 'Kundalahalli Gate', lat: 12.95593, lng: 77.71574 },
      { name: 'Kundalahalli', lat: 12.95695, lng: 77.71822 },
      { name: 'BEML Layout Gate', lat: 12.96044, lng: 77.71998 },
      { name: 'AECS Layout Cross', lat: 12.96523, lng: 77.72018 },
      { name: 'CMRIT College', lat: 12.96789, lng: 77.72134 },
      { name: 'Kundalahalli Colony', lat: 12.9718, lng: 77.7102 },
      { name: 'Graphite India', lat: 12.97513, lng: 77.72406 },
      { name: 'SAP Labs', lat: 12.97755, lng: 77.72795 },
      { name: 'Kundalahalli Metro Station', lat: 12.97949, lng: 77.73122 },
      { name: 'I Gate', lat: 12.98211, lng: 77.73266 },
      { name: 'KTPO', lat: 12.98464, lng: 77.73344 },
      { name: 'White Field Bus Station (Vydehi Hospital)', lat: 12.97056, lng: 77.75 },
      { name: 'Sathya Sai Hospital', lat: 12.98823, lng: 77.73197 },
      { name: 'Big Bazzar ITPL', lat: 12.98823, lng: 77.73197 },
      { name: 'Pattandur Agrahara Gate', lat: 12.9878, lng: 77.73366 },
      { name: 'ITPL', lat: 12.98766, lng: 77.73704 },
      { name: 'GR Tech Park ITPL', lat: 12.98656, lng: 77.74344 },
      { name: 'BPL', lat: 12.98531, lng: 77.74768 },
      { name: 'Hope Farm', lat: 12.98382, lng: 77.75189 },
      { name: 'Kadugodi Bridge', lat: 12.99448, lng: 77.75769 },
      { name: 'Kadugodi Bus Station', lat: 12.99563, lng: 77.75855 },
    ],
  },

  // ── KBS-1K  Kempegowda Bus Station ⇔ Kadugodi Bus Station ───────────────
  {
    id: 'KBS-1K', number: 'KBS-1K',
    name: 'Kempegowda Bus Station ⇔ Kadugodi Bus Station',
    from: 'Kempegowda Bus Station', to: 'Kadugodi Bus Station',
    type: 'Ordinary', frequency: { peak: 8, offPeak: 15 },
    stops: [
      { name: 'Kempegowda Bus Station', lat: 12.97751, lng: 77.57141 },
      { name: 'Maharani College', lat: 12.97703, lng: 77.5858 },
      { name: 'KR Circle', lat: 12.97386, lng: 77.58661 },
      { name: 'Corporation', lat: 12.9682, lng: 77.58936 },
      { name: 'Richmond Circle', lat: 12.96738, lng: 77.59946 },
      { name: 'MG Road Metro Station', lat: 12.97521, lng: 77.60659 },
      { name: 'Mayohall', lat: 12.97349, lng: 77.61051 },
      { name: 'Hosmat Hospital', lat: 12.96879, lng: 77.61333 },
      { name: 'Military Accounts Office', lat: 12.96694, lng: 77.62089 },
      { name: 'Commando Hospital', lat: 12.96364, lng: 77.62641 },
      { name: 'Domlur', lat: 12.96111, lng: 77.63809 },
      { name: 'Domlur Flyover', lat: 12.96048, lng: 77.64352 },
      { name: 'Kodihalli', lat: 12.96, lng: 77.64758 },
      { name: 'NAL/Manipal Hospital', lat: 12.95964, lng: 77.65076 },
      { name: 'Murugeshpalya', lat: 12.95936, lng: 77.65618 },
      { name: 'Konena Agrahara', lat: 12.95914, lng: 77.65962 },
      { name: 'HAL Main Gate', lat: 12.95821, lng: 77.66821 },
      { name: 'HAL Admin Gate', lat: 12.95813, lng: 77.66949 },
      { name: 'Helicopter Division', lat: 12.95582, lng: 77.67735 },
      { name: 'HAL Kalyana Mantap', lat: 12.9546, lng: 77.68215 },
      { name: 'Yamalur Cross', lat: 12.95525, lng: 77.68829 },
      { name: 'Marathahalli', lat: 12.95626, lng: 77.69409 },
      { name: 'Marathahalli Bridge', lat: 12.9569, lng: 77.70215 },
      { name: 'Munnekolalu Cross (Spice Garden)', lat: 12.9564, lng: 77.70927 },
      { name: 'Kundalahalli Gate', lat: 12.95593, lng: 77.71574 },
      { name: 'Thubarahalli', lat: 12.95592, lng: 77.72057 },
      { name: 'Siddapura', lat: 12.95634, lng: 77.73191 },
      { name: 'Ramagondanahalli', lat: 12.95704, lng: 77.74039 },
      { name: 'Varthur kodi', lat: 12.95897, lng: 77.74642 },
      { name: 'Forum Mall', lat: 12.95977, lng: 77.74683 },
      { name: 'Brooke Bond', lat: 12.96392, lng: 77.74833 },
      { name: 'White Field Post Office', lat: 12.97056, lng: 77.75 },
      { name: 'Sai Baba General Hospital', lat: 12.97383, lng: 77.75042 },
      { name: 'Munish Singh Hospital', lat: 12.97703, lng: 77.75104 },
      { name: 'Coffee Day Hope Farm', lat: 12.97998, lng: 77.75162 },
      { name: 'Hope Farm', lat: 12.98429, lng: 77.75261 },
      { name: 'Kadugodi Bridge', lat: 12.99448, lng: 77.75769 },
      { name: 'Kadugodi Bus Station', lat: 12.99563, lng: 77.75855 },
    ],
  },

  // ── KBS-13K  KBS ⇔ Kadugodi via Tin Factory ────────────────────────────
  {
    id: 'KBS-13K', number: 'KBS-13K',
    name: 'Kempegowda Bus Station ⇔ Kadugodi via Tin Factory',
    from: 'Kempegowda Bus Station', to: 'Kadugodi Bus Station',
    type: 'Ordinary', frequency: { peak: 12, offPeak: 20 },
    stops: [
      { name: 'Kempegowda Bus Station', lat: 12.97751, lng: 77.57141 },
      { name: 'Maharani College', lat: 12.97703, lng: 77.5858 },
      { name: 'KR Circle', lat: 12.97386, lng: 77.58661 },
      { name: 'Corporation', lat: 12.9682, lng: 77.58936 },
      { name: 'Richmond Circle', lat: 12.96738, lng: 77.59946 },
      { name: 'Mayohall', lat: 12.97349, lng: 77.61051 },
      { name: 'Lido Talkies', lat: 12.97277, lng: 77.62141 },
      { name: 'Halasuru', lat: 12.97793, lng: 77.6283 },
      { name: 'Depot-06 Gate', lat: 12.98255, lng: 77.63434 },
      { name: 'Binnamangala', lat: 12.98331, lng: 77.63834 },
      { name: 'Swamy Vivekananda Metro Station', lat: 12.98507, lng: 77.6434 },
      { name: 'NGEF', lat: 12.98657, lng: 77.64924 },
      { name: 'Bayyappanahalli Metro Station', lat: 12.98967, lng: 77.65404 },
      { name: 'Benniganahalli', lat: 12.99406, lng: 77.6632 },
      { name: 'Tin Factory', lat: 12.99645, lng: 77.66857 },
      { name: 'KR Pura Railway Station', lat: 12.99998, lng: 77.67654 },
      { name: 'B Narayanapura', lat: 13.0002, lng: 77.68443 },
      { name: 'Mahadevapura', lat: 12.99737, lng: 77.69066 },
      { name: 'Singaianapalya Phoenix', lat: 12.99554, lng: 77.69541 },
      { name: 'Garudacharpalya', lat: 12.99403, lng: 77.70158 },
      { name: 'ESI Hospital/Brook Steel', lat: 12.9931, lng: 77.70535 },
      { name: 'Hoodi', lat: 12.99191, lng: 77.71576 },
      { name: 'Rajapalya', lat: 12.99129, lng: 77.72123 },
      { name: 'Prestige Shantiniketana', lat: 12.98872, lng: 77.72844 },
      { name: 'Big Bazzar ITPL', lat: 12.98823, lng: 77.73197 },
      { name: 'Pattandur Agrahara Gate', lat: 12.9878, lng: 77.73366 },
      { name: 'ITPL', lat: 12.98766, lng: 77.73704 },
      { name: 'GR Tech Park ITPL', lat: 12.98656, lng: 77.74344 },
      { name: 'BPL', lat: 12.98531, lng: 77.74768 },
      { name: 'Hope Farm', lat: 12.98382, lng: 77.75189 },
      { name: 'Kadugodi Bridge', lat: 12.99448, lng: 77.75769 },
      { name: 'Kadugodi Bus Station', lat: 12.99563, lng: 77.75855 },
    ],
  },

  // ── 335-E  KBS ⇔ Kadugodi via CMRIT ────────────────────────────────────
  {
    id: '335-E', number: '335-E',
    name: 'Kempegowda Bus Station ⇔ Kadugodi via CMRIT',
    from: 'Kempegowda Bus Station', to: 'Kadugodi Bus Station',
    type: 'Ordinary', frequency: { peak: 10, offPeak: 18 },
    stops: [
      { name: 'Kempegowda Bus Station', lat: 12.97751, lng: 77.57141 },
      { name: 'Corporation', lat: 12.9682, lng: 77.58936 },
      { name: 'Richmond Circle', lat: 12.96738, lng: 77.59946 },
      { name: 'Mayohall', lat: 12.97349, lng: 77.61051 },
      { name: 'Hosmat Hospital', lat: 12.96879, lng: 77.61333 },
      { name: 'Military Accounts Office', lat: 12.96694, lng: 77.62089 },
      { name: 'Indiranagar', lat: 12.9784, lng: 77.6408 },
      { name: 'Commando Hospital', lat: 12.96364, lng: 77.62641 },
      { name: 'Domlur', lat: 12.96111, lng: 77.63809 },
      { name: 'NAL/Manipal Hospital', lat: 12.95964, lng: 77.65076 },
      { name: 'HAL Main Gate', lat: 12.95821, lng: 77.66821 },
      { name: 'Marathahalli', lat: 12.95626, lng: 77.69409 },
      { name: 'Marathahalli Bridge', lat: 12.9569, lng: 77.70215 },
      { name: 'Kundalahalli Gate', lat: 12.95593, lng: 77.71574 },
      { name: 'Kundalahalli', lat: 12.95695, lng: 77.71822 },
      { name: 'BEML Layout Gate', lat: 12.96044, lng: 77.71998 },
      { name: 'AECS Layout Cross', lat: 12.96523, lng: 77.72018 },
      { name: 'CMRIT College', lat: 12.96789, lng: 77.72134 },
      { name: 'Kundalahalli Colony', lat: 12.9718, lng: 77.7102 },
      { name: 'Graphite India', lat: 12.97513, lng: 77.72406 },
      { name: 'SAP Labs', lat: 12.97755, lng: 77.72795 },
      { name: 'Kundalahalli Metro Station', lat: 12.97949, lng: 77.73122 },
      { name: 'I Gate', lat: 12.98211, lng: 77.73266 },
      { name: 'KTPO', lat: 12.98464, lng: 77.73344 },
      { name: 'White Field Bus Station (Vydehi Hospital)', lat: 12.97056, lng: 77.75 },
      { name: 'Big Bazzar ITPL', lat: 12.98823, lng: 77.73197 },
      { name: 'Pattandur Agrahara Gate', lat: 12.9878, lng: 77.73366 },
      { name: 'ITPL', lat: 12.98766, lng: 77.73704 },
      { name: 'GR Tech Park ITPL', lat: 12.98656, lng: 77.74344 },
      { name: 'BPL', lat: 12.98531, lng: 77.74768 },
      { name: 'Hope Farm', lat: 12.98382, lng: 77.75189 },
      { name: 'Kadugodi Bridge', lat: 12.99448, lng: 77.75769 },
      { name: 'Kadugodi Bus Station', lat: 12.99563, lng: 77.75855 },
    ],
  },

  // ── 319  KR Market ⇔ Khaji Sonnenahalli via Kannamangala ───────────────
  {
    id: '319', number: '319',
    name: 'KR Market ⇔ Khaji Sonnenahalli via Kannamangala',
    from: 'KR Market', to: 'Khaji Sonnenahalli',
    type: 'Ordinary', frequency: { peak: 12, offPeak: 20 },
    stops: [
      { name: 'KR Market', lat: 12.96437, lng: 77.57736 },
      { name: 'Town Hall', lat: 12.96355, lng: 77.58375 },
      { name: 'Corporation', lat: 12.9682, lng: 77.58936 },
      { name: 'Richmond Circle', lat: 12.96738, lng: 77.59946 },
      { name: 'Mayohall', lat: 12.97349, lng: 77.61051 },
      { name: 'Lido Talkies', lat: 12.97277, lng: 77.62141 },
      { name: 'Halasuru', lat: 12.97793, lng: 77.6283 },
      { name: 'Depot-06 Gate', lat: 12.98255, lng: 77.63434 },
      { name: 'Binnamangala', lat: 12.98331, lng: 77.63834 },
      { name: 'Swamy Vivekananda Metro Station', lat: 12.98507, lng: 77.6434 },
      { name: 'NGEF', lat: 12.98657, lng: 77.64924 },
      { name: 'Bayyappanahalli Metro Station', lat: 12.98967, lng: 77.65404 },
      { name: 'Benniganahalli', lat: 12.99406, lng: 77.6632 },
      { name: 'Tin Factory', lat: 12.99645, lng: 77.66857 },
      { name: 'KR Pura Railway Station', lat: 12.99998, lng: 77.67654 },
      { name: 'B Narayanapura', lat: 13.0002, lng: 77.68443 },
      { name: 'Mahadevapura', lat: 12.99737, lng: 77.69066 },
      { name: 'Garudacharpalya', lat: 12.99403, lng: 77.70158 },
      { name: 'Hoodi', lat: 12.99191, lng: 77.71576 },
      { name: 'Rajapalya', lat: 12.99129, lng: 77.72123 },
      { name: 'Big Bazzar ITPL', lat: 12.98823, lng: 77.73197 },
      { name: 'Pattandur Agrahara Gate', lat: 12.9878, lng: 77.73366 },
      { name: 'ITPL', lat: 12.98766, lng: 77.73704 },
      { name: 'GR Tech Park ITPL', lat: 12.98656, lng: 77.74344 },
      { name: 'BPL', lat: 12.98531, lng: 77.74768 },
      { name: 'Hope Farm', lat: 12.98382, lng: 77.75189 },
      { name: 'Kadugodi Bridge', lat: 12.99448, lng: 77.75769 },
      { name: 'Sathya Sai Baba Mandir', lat: 12.99938, lng: 77.76123 },
      { name: 'Bellathur', lat: 13.00245, lng: 77.76456 },
      { name: 'Seegehalli Gate Kadugodi', lat: 13.00532, lng: 77.77009 },
      { name: 'Shell Petrol Bunk', lat: 12.99338, lng: 77.76852 },
      { name: 'Chaithanya Samarpan Apartment', lat: 13.0089, lng: 77.77234 },
      { name: 'Sai Lakshmi Industries', lat: 13.01134, lng: 77.77456 },
      { name: 'Bevinamara Kannamangala', lat: 13.01234, lng: 77.77634 },
      { name: 'Kannamangala Gate', lat: 13.01456, lng: 77.77912 },
      { name: 'Kannamangala', lat: 13.0089, lng: 77.7734 },
      { name: 'Khaji Sonnenahalli', lat: 13.0198, lng: 77.7923 },
    ],
  },

  // ── 331  Shivajinagara Bus Station ⇔ Kadugodi Bus Station ───────────────
  {
    id: '331', number: '331',
    name: 'Shivajinagara Bus Station ⇔ Kadugodi Bus Station',
    from: 'Shivajinagara Bus Station', to: 'Kadugodi Bus Station',
    type: 'Ordinary', frequency: { peak: 10, offPeak: 18 },
    stops: [
      { name: 'Shivajinagara Bus Station', lat: 12.98396, lng: 77.60323 },
      { name: 'Indian Express', lat: 12.98393, lng: 77.5974 },
      { name: 'Maniksha Parade Ground', lat: 12.97773, lng: 77.60747 },
      { name: 'Manipal Centre', lat: 12.97493, lng: 77.61436 },
      { name: 'Trinity Metro Station', lat: 12.97315, lng: 77.61685 },
      { name: 'Trinity Circle', lat: 12.97093, lng: 77.6197 },
      { name: 'MG Road Metro Station', lat: 12.97521, lng: 77.60659 },
      { name: 'Brigade Road', lat: 12.97249, lng: 77.60613 },
      { name: 'Military Accounts Office', lat: 12.96694, lng: 77.62089 },
      { name: 'Commando Hospital', lat: 12.96364, lng: 77.62641 },
      { name: 'Domlur', lat: 12.96111, lng: 77.63809 },
      { name: 'Domlur Flyover', lat: 12.96048, lng: 77.64352 },
      { name: 'Kodihalli', lat: 12.96, lng: 77.64758 },
      { name: 'NAL/Manipal Hospital', lat: 12.95964, lng: 77.65076 },
      { name: 'Murugeshpalya', lat: 12.95936, lng: 77.65618 },
      { name: 'Konena Agrahara', lat: 12.95914, lng: 77.65962 },
      { name: 'HAL Main Gate', lat: 12.95821, lng: 77.66821 },
      { name: 'HAL Admin Gate', lat: 12.95813, lng: 77.66949 },
      { name: 'Helicopter Division', lat: 12.95582, lng: 77.67735 },
      { name: 'HAL Kalyana Mantap', lat: 12.9546, lng: 77.68215 },
      { name: 'Yamalur Cross', lat: 12.95525, lng: 77.68829 },
      { name: 'Marathahalli', lat: 12.95626, lng: 77.69409 },
      { name: 'Marathahalli Bridge', lat: 12.9569, lng: 77.70215 },
      { name: 'Munnekolalu Cross (Spice Garden)', lat: 12.9564, lng: 77.70927 },
      { name: 'Kundalahalli Gate', lat: 12.95593, lng: 77.71574 },
      { name: 'Thubarahalli', lat: 12.95592, lng: 77.72057 },
      { name: 'Siddapura', lat: 12.95634, lng: 77.73191 },
      { name: 'Ramagondanahalli', lat: 12.95704, lng: 77.74039 },
      { name: 'Varthur kodi', lat: 12.95897, lng: 77.74642 },
      { name: 'Forum Mall', lat: 12.95977, lng: 77.74683 },
      { name: 'Brooke Bond', lat: 12.96392, lng: 77.74833 },
      { name: 'White Field Post Office', lat: 12.97056, lng: 77.75 },
      { name: 'Sai Baba General Hospital', lat: 12.97383, lng: 77.75042 },
      { name: 'Munish Singh Hospital', lat: 12.97703, lng: 77.75104 },
      { name: 'Coffee Day Hope Farm', lat: 12.97998, lng: 77.75162 },
      { name: 'Hope Farm', lat: 12.98429, lng: 77.75261 },
      { name: 'Kadugodi Bridge', lat: 12.99448, lng: 77.75769 },
      { name: 'Kadugodi Bus Station', lat: 12.99563, lng: 77.75855 },
    ],
  },

  // ── 305-C  Bisanahalli ⇔ Tin Factory (showing dir 1: Bisanahalli → Tin Factory)
  {
    id: '305-C', number: '305-C',
    name: 'Bisanahalli ⇔ Tin Factory',
    from: 'Bisanahalli', to: 'Tin Factory',
    type: 'Ordinary', frequency: { peak: 15, offPeak: 25 },
    stops: [
      { name: 'Bisanahalli', lat: 13.00884, lng: 77.81304 },
      { name: 'Naduvatti', lat: 13.0061, lng: 77.79657 },
      { name: 'Mallasandra', lat: 13.0081, lng: 77.78412 },
      { name: 'Koraluru', lat: 12.9979, lng: 77.7842 },
      { name: 'Koraluru Railway Gate', lat: 12.99608, lng: 77.78371 },
      { name: 'Soukya Hospital Junction', lat: 12.98795, lng: 77.78205 },
      { name: 'Thirumalashettyhalli Cross', lat: 12.9862, lng: 77.7811 },
      { name: 'Channasandra', lat: 12.98328, lng: 77.76704 },
      { name: 'MVJ College Channasandra', lat: 12.98286, lng: 77.76121 },
      { name: 'Hope Farm', lat: 12.98382, lng: 77.75189 },
      { name: 'BPL', lat: 12.98531, lng: 77.74768 },
      { name: 'GR Tech Park ITPL', lat: 12.98656, lng: 77.74344 },
      { name: 'ITPL', lat: 12.98766, lng: 77.73704 },
      { name: 'Pattandur Agrahara Gate', lat: 12.9878, lng: 77.73366 },
      { name: 'Big Bazzar ITPL', lat: 12.98823, lng: 77.73197 },
      { name: 'Prestige Shantiniketana', lat: 12.98872, lng: 77.72844 },
      { name: 'Rajapalya', lat: 12.99129, lng: 77.72123 },
      { name: 'Hoodi', lat: 12.99191, lng: 77.71576 },
      { name: 'Garudacharpalya', lat: 12.99403, lng: 77.70158 },
      { name: 'Singaianapalya Phoenix', lat: 12.99554, lng: 77.69541 },
      { name: 'Mahadevapura', lat: 12.99737, lng: 77.69066 },
      { name: 'B Narayanapura', lat: 13.0002, lng: 77.68443 },
      { name: 'KR Pura Railway Station', lat: 12.99998, lng: 77.67654 },
      { name: 'Tin Factory', lat: 12.99645, lng: 77.66857 },
    ],
  },

  // ── 305  KR Market ⇔ Naduvatti via Mallasandra ──────────────────────────
  {
    id: '305', number: '305',
    name: 'KR Market ⇔ Naduvatti via Mallasandra',
    from: 'KR Market', to: 'Naduvatti',
    type: 'Ordinary', frequency: { peak: 15, offPeak: 25 },
    stops: [
      { name: 'KR Market', lat: 12.96437, lng: 77.57736 },
      { name: 'Town Hall', lat: 12.96355, lng: 77.58375 },
      { name: 'Corporation', lat: 12.9682, lng: 77.58936 },
      { name: 'Richmond Circle', lat: 12.96738, lng: 77.59946 },
      { name: 'Mayohall', lat: 12.97349, lng: 77.61051 },
      { name: 'Trinity Metro Station', lat: 12.97315, lng: 77.61685 },
      { name: 'Lido Talkies', lat: 12.97277, lng: 77.62141 },
      { name: 'Halasuru', lat: 12.97793, lng: 77.6283 },
      { name: 'Depot-06 Gate', lat: 12.98255, lng: 77.63434 },
      { name: 'Binnamangala', lat: 12.98331, lng: 77.63834 },
      { name: 'Swamy Vivekananda Metro Station', lat: 12.98507, lng: 77.6434 },
      { name: 'Bayyappanahalli Metro Station', lat: 12.98967, lng: 77.65404 },
      { name: 'Benniganahalli', lat: 12.99406, lng: 77.6632 },
      { name: 'Tin Factory', lat: 12.99645, lng: 77.66857 },
      { name: 'KR Pura Railway Station', lat: 12.99998, lng: 77.67654 },
      { name: 'Mahadevapura', lat: 12.99737, lng: 77.69066 },
      { name: 'Garudacharpalya', lat: 12.99403, lng: 77.70158 },
      { name: 'Hoodi', lat: 12.99191, lng: 77.71576 },
      { name: 'Rajapalya', lat: 12.99129, lng: 77.72123 },
      { name: 'ITPL', lat: 12.98766, lng: 77.73704 },
      { name: 'Hope Farm', lat: 12.98382, lng: 77.75189 },
      { name: 'MVJ College Channasandra', lat: 12.98286, lng: 77.76121 },
      { name: 'Channasandra', lat: 12.98328, lng: 77.76704 },
      { name: 'Thirumalashettyhalli Cross', lat: 12.9862, lng: 77.7811 },
      { name: 'Soukya Hospital Junction', lat: 12.98795, lng: 77.78205 },
      { name: 'Koraluru Railway Gate', lat: 12.99608, lng: 77.78371 },
      { name: 'Koraluru', lat: 12.9979, lng: 77.7842 },
      { name: 'Mallasandra', lat: 13.0081, lng: 77.78412 },
      { name: 'Naduvatti', lat: 13.0061, lng: 77.79657 },
    ],
  },

  // ── 305-A  KR Market ⇔ Bhaktharahalli via Mallasandra ───────────────────
  {
    id: '305-A', number: '305-A',
    name: 'KR Market ⇔ Bhaktharahalli via Mallasandra',
    from: 'KR Market', to: 'Bhaktharahalli',
    type: 'Ordinary', frequency: { peak: 20, offPeak: 30 },
    stops: [
      { name: 'KR Market', lat: 12.96437, lng: 77.57736 },
      { name: 'Town Hall', lat: 12.96355, lng: 77.58375 },
      { name: 'Corporation', lat: 12.9682, lng: 77.58936 },
      { name: 'Richmond Circle', lat: 12.96738, lng: 77.59946 },
      { name: 'Mayohall', lat: 12.97349, lng: 77.61051 },
      { name: 'Trinity Metro Station', lat: 12.97315, lng: 77.61685 },
      { name: 'Lido Talkies', lat: 12.97277, lng: 77.62141 },
      { name: 'Halasuru', lat: 12.97793, lng: 77.6283 },
      { name: 'Depot-06 Gate', lat: 12.98255, lng: 77.63434 },
      { name: 'Swamy Vivekananda Metro Station', lat: 12.98507, lng: 77.6434 },
      { name: 'Bayyappanahalli Metro Station', lat: 12.98967, lng: 77.65404 },
      { name: 'Tin Factory', lat: 12.99645, lng: 77.66857 },
      { name: 'KR Pura Railway Station', lat: 12.99998, lng: 77.67654 },
      { name: 'Mahadevapura', lat: 12.99737, lng: 77.69066 },
      { name: 'Hoodi', lat: 12.99191, lng: 77.71576 },
      { name: 'ITPL', lat: 12.98766, lng: 77.73704 },
      { name: 'Hope Farm', lat: 12.98382, lng: 77.75189 },
      { name: 'MVJ College Channasandra', lat: 12.98286, lng: 77.76121 },
      { name: 'Channasandra', lat: 12.98328, lng: 77.76704 },
      { name: 'Soukya Hospital Junction', lat: 12.98795, lng: 77.78205 },
      { name: 'Mallasandra', lat: 13.0081, lng: 77.78412 },
      { name: 'Bhaktharahalli Cross', lat: 13.01123, lng: 77.79234 },
      { name: 'Bhaktharahalli', lat: 13.01456, lng: 77.79567 },
    ],
  },

  // ── 305-B  KR Market ⇔ Makanahalli via Mallasandra ──────────────────────
  {
    id: '305-B', number: '305-B',
    name: 'KR Market ⇔ Makanahalli via Mallasandra',
    from: 'KR Market', to: 'Makanahalli',
    type: 'Ordinary', frequency: { peak: 25, offPeak: 35 },
    stops: [
      { name: 'KR Market', lat: 12.96437, lng: 77.57736 },
      { name: 'Corporation', lat: 12.9682, lng: 77.58936 },
      { name: 'Richmond Circle', lat: 12.96738, lng: 77.59946 },
      { name: 'Lido Talkies', lat: 12.97277, lng: 77.62141 },
      { name: 'Halasuru', lat: 12.97793, lng: 77.6283 },
      { name: 'Swamy Vivekananda Metro Station', lat: 12.98507, lng: 77.6434 },
      { name: 'Bayyappanahalli Metro Station', lat: 12.98967, lng: 77.65404 },
      { name: 'Tin Factory', lat: 12.99645, lng: 77.66857 },
      { name: 'KR Pura Railway Station', lat: 12.99998, lng: 77.67654 },
      { name: 'Hoodi', lat: 12.99191, lng: 77.71576 },
      { name: 'ITPL', lat: 12.98766, lng: 77.73704 },
      { name: 'Hope Farm', lat: 12.98382, lng: 77.75189 },
      { name: 'Channasandra', lat: 12.98328, lng: 77.76704 },
      { name: 'Mallasandra', lat: 13.0081, lng: 77.78412 },
      { name: 'Naduvatti', lat: 13.0061, lng: 77.79657 },
      { name: 'Bisanahalli', lat: 13.00884, lng: 77.81304 },
      { name: 'Makanahalli', lat: 13.01234, lng: 77.82456 },
    ],
  },

];

// ── Stop dictionary ───────────────────────────────────────────────────────────

function nameToKey(name) {
  return name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
}

export const STOPS = {};
ROUTE_DEFS.forEach(r =>
  r.stops.forEach(s => {
    const key = nameToKey(s.name);
    if (!STOPS[key]) STOPS[key] = { name: s.name, lat: s.lat, lng: s.lng };
  })
);

export const ROUTES = ROUTE_DEFS;

// ── Helpers ───────────────────────────────────────────────────────────────────

export function getStopsForRoute(route) {
  return route.stops.map(s => ({ id: nameToKey(s.name), ...s }));
}

// One bus per route, starting at stop 3 (past the terminal, visible on map).
export function generateBusInstances(route) {
  const maxIdx = route.stops.length - 2;
  return [{
    id:            `${route.id}-bus-0`,
    routeId:       route.id,
    currentStopIdx: Math.min(3, maxIdx),
    progress:      0,
    occupancy:     ['Empty', 'Moderate', 'Crowded'][Math.floor(Math.random() * 3)],
  }];
}

export function advanceBus(bus, route) {
  const maxIdx = route.stops.length - 1;
  const newIdx = bus.currentStopIdx >= maxIdx ? 0 : bus.currentStopIdx + 1;
  return { ...bus, currentStopIdx: newIdx, progress: 0 };
}

export function interpolatePosition(route, stopIdx, progress) {
  const stops = route.stops;
  const from  = stops[stopIdx];
  const to    = stops[Math.min(stopIdx + 1, stops.length - 1)];
  if (!from) return { lat: 0, lng: 0 };
  if (!to || stopIdx >= stops.length - 1) return { lat: from.lat, lng: from.lng };
  return {
    lat: from.lat + (to.lat - from.lat) * progress,
    lng: from.lng + (to.lng - from.lng) * progress,
  };
}

export function etaToStopIdx(bus, targetStopIdx) {
  const diff = targetStopIdx - bus.currentStopIdx;
  if (diff < 0) return null;
  if (diff === 0) return Math.max(0, Math.round((1 - bus.progress) * 2));
  return Math.max(1, Math.round(diff * 3 - bus.progress * 3));
}

export function searchStops(query) {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return Object.entries(STOPS)
    .filter(([, s]) => s.name.toLowerCase().includes(q))
    .map(([id, s]) => ({ id, ...s }))
    .sort((a, b) => {
      const aStart = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStart = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      return aStart - bStart;
    });
}

export function getRoutesForStop(stopId) {
  const stopName = STOPS[stopId]?.name;
  if (!stopName) return [];
  const nameLower = stopName.toLowerCase();
  return ROUTES.filter(r => r.stops.some(s => s.name.toLowerCase() === nameLower));
}

export function stopIndexInRoute(route, stopId) {
  const stopName = STOPS[stopId]?.name;
  if (!stopName) return -1;
  const nameLower = stopName.toLowerCase();
  return route.stops.findIndex(s => s.name.toLowerCase() === nameLower);
}

export function searchRoutes(query) {
  const q     = query.toLowerCase().trim();
  const qNorm = q.replace(/[-\s]/g, '');   // "KBS1I" → matches "KBS-1I"
  if (!q) return ROUTES;
  return ROUTES.filter(r => {
    const numNorm = r.number.toLowerCase().replace(/[-\s]/g, '');
    return (
      r.number.toLowerCase().includes(q) ||
      numNorm.includes(qNorm)            ||
      r.name.toLowerCase().includes(q)   ||
      r.from.toLowerCase().includes(q)   ||
      r.to.toLowerCase().includes(q)     ||
      r.stops.some(s => s.name.toLowerCase().includes(q))
    );
  });
}
