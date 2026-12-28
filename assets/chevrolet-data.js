const officialPhotos={
 "NKR 615": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-nkr-eurovi-camion/versiones/versiones-camiones-chevrolet-nkr-615.png?imwidth=1200",
 "NPR 718": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-npr-eurovi-camion/versiones/version-npr-718.png?imwidth=1200",
 "NPR 818": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-npr-eurovi-camion/versiones/version-npr-818.png?imwidth=1200",
 "NPR 818 AMT": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-npr-eurovi-camion/versiones/version-npr--818-amt.png?imwidth=1200",
 "NPR 818 DC": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-npr-eurovi-camion/versiones/version-npr-818-dc.png?imwidth=1200",
 "NPS 818 4x4": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-nps-4x4-eurovi-camion/versiones/chevrolet-nps-818.png?imwidth=1200",
 "NQR 919": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-nqr-eurovi-camion/versiones/chevrolet-nqr-919.png?imwidth=1200",
 "FRR 1121": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-frr-eurovi/versiones/chevrolet-frr-1121.png?imwidth=1200",
 "FRR 1121 EXT": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-frr-eurovi/versiones/chevrolet-frr-1121-ext.png?imwidth=1200",
 "FRR 1121 AMT": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-frr-eurovi/versiones/chevrolet-frr-1121-amt.png?imwidth=1200",
 "FRR 1121 AMT EXT": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-frr-eurovi/versiones/chevrolet-frr-1121-ext-amt.png?imwidth=1200",
 "FVR 1828 SWB": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-fvr-euro-vi/versiones/fvr-1828-swb.png?imwidth=1200",
 "FVR 1828 SWB AT": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-fvr-euro-vi/versiones/fvr-1828-swb-at.png?imwidth=1200",
 "FVR 1828 LWB": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-fvr-euro-vi/versiones/fvr-1828-lwb.png?imwidth=1200",
 "FVR 1828 X-LWB": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-fvr-euro-vi/versiones/fvr-1828-x-lwb.png?imwidth=1200",
 "FVZ MT": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-fvz-eurovi-camion/versiones/camion-chevrolet-fvz-mt.png?imwidth=1200",
 "FVZ AT": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-fvz-eurovi-camion/versiones/camion-chevrolet-fvz-at.png?imwidth=1200"
}
const intervals=[5000,20000,40000,60000,80000,100000]
const rates={
 "NKR 615": [
  238934,
  399089,
  731893,
  557816,
  791293,
  566340
 ],
 "NPR 718": [
  238934,
  399089,
  475007,
  574225,
  793648,
  566340
 ],
 "NPR 818": [
  238934,
  399089,
  475007,
  574225,
  793648,
  566340
 ],
 "NPR 818 DC": [
  238934,
  399089,
  475007,
  574225,
  793648,
  566340
 ],
 "NPR 818 AMT": [
  233534,
  399089,
  556381,
  556647,
  875022,
  566340
 ],
 "NPS 818 4X4": [
  238934,
  399089,
  512629,
  612596,
  892345,
  566340
 ],
 "NQR 919": [
  285980,
  442221,
  479211,
  627714,
  802605,
  895727
 ],
 "FRR 1121": [
  303829,
  438847,
  587034,
  726773,
  742726,
  1151808
 ],
 "FRR 1121 AMT": [
  298429,
  438847,
  587034,
  858082,
  742726,
  1151808
 ],
 "FVR 1828": [
  374133,
  530037,
  651030,
  799820,
  845277,
  1343465
 ],
 "FVR 1828 AT": [
  368733,
  530037,
  645630,
  793695,
  758310,
  1343465
 ],
 "FVZ 2728 MT": [
  381667,
  542971,
  663964,
  993180,
  858211,
  1429556
 ],
 "FVZ 2728 AT": [
  376267,
  542971,
  658564,
  987055,
  771244,
  1429556
 ]
}
const ranges={"NKR 615":{"1":[4000,4800],"2":[4000,4800],"3":[4200,4800],"5":[4000,4800]},"NPR 718":{"1":[4800,5500],"3":[4800,5500],"5":[4800,5500],"6":[5000,5500]},"NPR 818":{"1":[5000,5500],"3":[5000,5500],"5":[5000,5500],"6":[5000,5500]},"NPR 818 AMT":{"1":[5000,5500],"5":[5000,5500],"6":[5000,5500]},"NPR 818 DC":{"1":[3800,4300],"3":[3800,4300],"7":[3600,4300]},"NPS 818 4X4":{"1":[3800,4300],"2":[3800,4300],"3":[3800,4300],"7":[3600,4300]},"NQR 919":{"1":[5500,6000],"3":[5500,6000],"5":[5500,6000],"6":[5500,6000],"8":[5000,6000],"10":[5000,6000]},"FRR 1121":{"1":[6200,6800],"5":[6200,6800],"6":[6200,6800],"9":[6000,6800],"10":[6000,6800]},"FRR 1121 AMT":{"1":[6200,6800],"5":[6200,6800],"6":[6200,6800]},"FRR 1121 EXT":{"1":[6200,6800]},"FRR 1121 AMT EXT":{"1":[6200,6800]},"FVR 1828 SWB":{"2":[5800,6300],"11":[5600,6300],"12":[5600,6300]},"FVR 1828 LWB":{"1":[6500,7600],"9":[6500,7600],"11":[6500,7600]},"FVR 1828 X-LWB":{"1":[7600,8800],"2":[7600,8800],"4":[7600,8800]},"FVZ MT":{"9":[5600,6149],"11":[5600,6149],"12":[5600,6149]},"FVZ AT":{"4":[5600,6149],"9":[5600,6149],"11":[5600,6149]}}
