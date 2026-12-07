/* Mock data ported verbatim from the static prototype (js/data.js).
   ALL PRICES, DATES, SEATS AND POLICIES ARE ILLUSTRATIVE SAMPLE DATA. */
import type { Airport, PlaceOption } from '@/types';

/* ---------- Airports and places (worldwide search for flights, hotels, insurance) ----------
   Flights are an airfare-only quotation, so travelers can search any major airport by
   3-letter code, city or country. Format: CODE|City|Country|Airport. Add rows freely. */
export const airports: Airport[] = `
MNL|Manila|Philippines|Ninoy Aquino International
CEB|Cebu|Philippines|Mactan-Cebu International
CRK|Clark|Philippines|Clark International
DVO|Davao|Philippines|Francisco Bangoy International
ILO|Iloilo|Philippines|Iloilo International
BCD|Bacolod|Philippines|Bacolod-Silay
MPH|Caticlan (Boracay)|Philippines|Godofredo P. Ramos
KLO|Kalibo (Boracay)|Philippines|Kalibo International
PPS|Puerto Princesa|Philippines|Puerto Princesa International
ENI|El Nido|Philippines|El Nido Airport
USU|Coron (Busuanga)|Philippines|Francisco B. Reyes
IAO|Siargao|Philippines|Sayak Airport
TAG|Panglao (Bohol)|Philippines|Bohol-Panglao International
DGT|Dumaguete|Philippines|Sibulan Airport
CGY|Cagayan de Oro|Philippines|Laguindingan
ZAM|Zamboanga|Philippines|Zamboanga International
TAC|Tacloban|Philippines|Daniel Z. Romualdez
LAO|Laoag|Philippines|Laoag International
GES|General Santos|Philippines|General Santos International
NRT|Tokyo|Japan|Narita International
HND|Tokyo|Japan|Haneda
KIX|Osaka|Japan|Kansai International
ITM|Osaka|Japan|Itami
NGO|Nagoya|Japan|Chubu Centrair
FUK|Fukuoka|Japan|Fukuoka
CTS|Sapporo|Japan|New Chitose
OKA|Okinawa|Japan|Naha
ICN|Seoul|South Korea|Incheon International
GMP|Seoul|South Korea|Gimpo International
PUS|Busan|South Korea|Gimhae International
CJU|Jeju|South Korea|Jeju International
TPE|Taipei|Taiwan|Taoyuan International
TSA|Taipei|Taiwan|Songshan
KHH|Kaohsiung|Taiwan|Kaohsiung International
HKG|Hong Kong|Hong Kong SAR|Hong Kong International
MFM|Macau|Macau SAR|Macau International
PEK|Beijing|China|Capital International
PKX|Beijing|China|Daxing International
PVG|Shanghai|China|Pudong International
CAN|Guangzhou|China|Baiyun International
SZX|Shenzhen|China|Bao'an International
XMN|Xiamen|China|Gaoqi International
CTU|Chengdu|China|Tianfu International
HAN|Hanoi|Vietnam|Noi Bai International
SGN|Ho Chi Minh City|Vietnam|Tan Son Nhat International
DAD|Da Nang|Vietnam|Da Nang International
PQC|Phu Quoc|Vietnam|Phu Quoc International
CXR|Nha Trang|Vietnam|Cam Ranh International
BKK|Bangkok|Thailand|Suvarnabhumi
DMK|Bangkok|Thailand|Don Mueang
HKT|Phuket|Thailand|Phuket International
CNX|Chiang Mai|Thailand|Chiang Mai International
KBV|Krabi|Thailand|Krabi International
USM|Koh Samui|Thailand|Samui
SIN|Singapore|Singapore|Changi
KUL|Kuala Lumpur|Malaysia|Kuala Lumpur International
BKI|Kota Kinabalu|Malaysia|Kota Kinabalu International
PEN|Penang|Malaysia|Penang International
CGK|Jakarta|Indonesia|Soekarno-Hatta International
DPS|Bali (Denpasar)|Indonesia|Ngurah Rai International
PNH|Phnom Penh|Cambodia|Techo International
SAI|Siem Reap|Cambodia|Siem Reap-Angkor International
BWN|Bandar Seri Begawan|Brunei|Brunei International
RGN|Yangon|Myanmar|Yangon International
VTE|Vientiane|Laos|Wattay International
DEL|Delhi|India|Indira Gandhi International
BOM|Mumbai|India|Chhatrapati Shivaji Maharaj International
MLE|Malé|Maldives|Velana International
CMB|Colombo|Sri Lanka|Bandaranaike International
KTM|Kathmandu|Nepal|Tribhuvan International
DXB|Dubai|United Arab Emirates|Dubai International
AUH|Abu Dhabi|United Arab Emirates|Zayed International
DOH|Doha|Qatar|Hamad International
RUH|Riyadh|Saudi Arabia|King Khalid International
JED|Jeddah|Saudi Arabia|King Abdulaziz International
KWI|Kuwait City|Kuwait|Kuwait International
BAH|Manama|Bahrain|Bahrain International
MCT|Muscat|Oman|Muscat International
IST|Istanbul|Turkey|Istanbul Airport
TLV|Tel Aviv|Israel|Ben Gurion
AMM|Amman|Jordan|Queen Alia International
LHR|London|United Kingdom|Heathrow
LGW|London|United Kingdom|Gatwick
CDG|Paris|France|Charles de Gaulle
AMS|Amsterdam|Netherlands|Schiphol
FRA|Frankfurt|Germany|Frankfurt
MUC|Munich|Germany|Munich
ZRH|Zurich|Switzerland|Zurich
GVA|Geneva|Switzerland|Geneva
VIE|Vienna|Austria|Vienna International
FCO|Rome|Italy|Fiumicino
MXP|Milan|Italy|Malpensa
VCE|Venice|Italy|Marco Polo
MAD|Madrid|Spain|Barajas
BCN|Barcelona|Spain|El Prat
LIS|Lisbon|Portugal|Humberto Delgado
ATH|Athens|Greece|Athens International
PRG|Prague|Czech Republic|Václav Havel
BUD|Budapest|Hungary|Ferenc Liszt International
CPH|Copenhagen|Denmark|Kastrup
ARN|Stockholm|Sweden|Arlanda
OSL|Oslo|Norway|Gardermoen
HEL|Helsinki|Finland|Helsinki-Vantaa
DUB|Dublin|Ireland|Dublin
BRU|Brussels|Belgium|Brussels
KEF|Reykjavik|Iceland|Keflavík International
WAW|Warsaw|Poland|Chopin
LAX|Los Angeles|United States|Los Angeles International
SFO|San Francisco|United States|San Francisco International
SEA|Seattle|United States|Seattle-Tacoma International
SAN|San Diego|United States|San Diego International
LAS|Las Vegas|United States|Harry Reid International
JFK|New York|United States|John F. Kennedy International
EWR|New York (Newark)|United States|Newark Liberty International
ORD|Chicago|United States|O'Hare International
IAD|Washington, D.C.|United States|Dulles International
BOS|Boston|United States|Logan International
ATL|Atlanta|United States|Hartsfield-Jackson International
DFW|Dallas|United States|Dallas/Fort Worth International
IAH|Houston|United States|George Bush Intercontinental
MCO|Orlando|United States|Orlando International
MIA|Miami|United States|Miami International
HNL|Honolulu|United States|Daniel K. Inouye International
GUM|Guam|Guam (United States)|Antonio B. Won Pat International
SPN|Saipan|Northern Mariana Islands|Saipan International
YVR|Vancouver|Canada|Vancouver International
YYC|Calgary|Canada|Calgary International
YYZ|Toronto|Canada|Pearson International
YUL|Montreal|Canada|Trudeau International
MEX|Mexico City|Mexico|Benito Juárez International
CUN|Cancún|Mexico|Cancún International
GRU|São Paulo|Brazil|Guarulhos International
EZE|Buenos Aires|Argentina|Ezeiza International
LIM|Lima|Peru|Jorge Chávez International
SCL|Santiago|Chile|Arturo Merino Benítez International
BOG|Bogotá|Colombia|El Dorado International
SYD|Sydney|Australia|Kingsford Smith
MEL|Melbourne|Australia|Tullamarine
BNE|Brisbane|Australia|Brisbane
PER|Perth|Australia|Perth
AKL|Auckland|New Zealand|Auckland
CHC|Christchurch|New Zealand|Christchurch
ZQN|Queenstown|New Zealand|Queenstown
NAN|Nadi|Fiji|Nadi International
JNB|Johannesburg|South Africa|O. R. Tambo International
CPT|Cape Town|South Africa|Cape Town International
CAI|Cairo|Egypt|Cairo International
NBO|Nairobi|Kenya|Jomo Kenyatta International
CMN|Casablanca|Morocco|Mohammed V International
RAK|Marrakech|Morocco|Menara
MRU|Mauritius|Mauritius|Sir Seewoosagur Ramgoolam International
SEZ|Mahé|Seychelles|Seychelles International`.trim().split('\n').map(r => { const [code, city, country, name] = r.split('|'); return { code, city, country, name }; });
// Hotel and corporate destinations: every airport city plus resort areas with no airport of their own
const pair = (k: string, v: string): [string, string] => [k, v];
export const places: PlaceOption[] = [...new Map<string, string>([
  ...airports.map(a => pair(`${a.city.replace(/ \(.*\)$/, '')}, ${a.country}`, a.country)),
  ...['Boracay', 'Coron', 'Panglao, Bohol', 'Baguio', 'Tagaytay', 'Vigan', 'Batanes'].map(c => pair(`${c}, Philippines`, 'Philippines')),
  ...['Kyoto', 'Hakone', 'Nara'].map(c => pair(`${c}, Japan`, 'Japan')), pair('Hoi An, Vietnam', 'Vietnam'), pair('Ha Long Bay, Vietnam', 'Vietnam'), pair('Nami Island, South Korea', 'South Korea'),
]).keys()].map(label => ({ label }));
// Insurance cover is priced by where you go: countries plus the common multi-country areas
export const countries: PlaceOption[] = ['Schengen area (Europe)', 'Multiple countries', ...[...new Set(airports.map(a => a.country))].sort()].map(label => ({ label }));
