"""Areas for the video small-countries. python small-countries.py <natural-earth countries> <UN population wikitext> <out folder>"""
import json,re,sys
from shapely.geometry import box
from shapely.ops import unary_union
from shapely.geometry import shape
P={m[0]:int(m[1].replace(',','')) for m in re.findall(r'section begin="(\w{3})_1" ?/>([\d,]+)<',open(sys.argv[2]).read())}
UN="AFG ALB DZA AND AGO ATG ARG ARM AUS AUT AZE BHS BHR BGD BRB BLR BEL BLZ BEN BTN BOL BIH BWA BRA BRN BGR BFA BDI CPV KHM CMR CAN CAF TCD CHL CHN COL COM COG COD CRI CIV HRV CUB CYP CZE DNK DJI DMA DOM ECU EGY SLV GNQ ERI EST SWZ ETH FJI FIN FRA GAB GMB GEO DEU GHA GRC GRD GTM GIN GNB GUY HTI HND HUN ISL IND IDN IRN IRQ IRL ISR ITA JAM JPN JOR KAZ KEN KIR PRK KOR KWT KGZ LAO LVA LBN LSO LBR LBY LIE LTU LUX MDG MWI MYS MDV MLI MLT MHL MRT MUS MEX FSM MDA MCO MNG MNE MAR MOZ MMR NAM NRU NPL NLD NZL NIC NER NGA MKD NOR OMN PAK PLW PAN PNG PRY PER PHL POL PRT QAT ROU RUS RWA KNA LCA VCT WSM SMR STP SAU SEN SRB SYC SLE SGP SVK SVN SLB SOM ZAF SSD ESP LKA SDN SUR SWE CHE SYR TJK THA TLS TGO TON TTO TUN TUR TKM TUV UGA UKR ARE GBR TZA USA URY UZB VUT VEN VNM YEM ZMB ZWE VAT PSE".split()
print(len(UN),'missing',[c for c in UN if c not in P])
A={'SDS':'SSD','PSX':'PSE'}
G={}
for f in json.load(open(sys.argv[1]))['features']:
    c=A.get(f['properties']['ADM0_A3'],f['properties']['ADM0_A3'])
    if c in UN: G[c]=shape(f['geometry']).buffer(0)
small=[c for c in UN if P.get(c,0)<1e7]
print('under 10M:',len(small),'left:',195-len(small)); print('near line',sorted([(c,round(P[c]/1e6,2)) for c in UN if c in P and 8.5e6<P[c]<12.5e6],key=lambda x:x[1]))

def save(name,g,tol=.012):
    g=g.simplify(tol).buffer(0)
    ps=[q for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon' and q.area>.0008]
    json.dump({'type':'Feature','properties':{'NAME':name},'geometry':{'type':'MultiPolygon','coordinates':[[[[round(x,3),round(y,3)] for x,y in r.coords] for r in [q.exterior,*q.interiors]] for q in ps]}},open(f'{sys.argv[3]}/small-{name}.geojson','w'))
E=box(0,-90,180,90)
save('gone',unary_union([G[c] for c in small if c in G]))
save('russia',G['RUS'].intersection(E)); save('newzealand',G['NZL'].intersection(E)); save('norway',G['NOR'].intersection(box(0,57,40,82)))
