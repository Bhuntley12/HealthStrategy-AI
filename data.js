// QuickFacts V2025 population, change from 2020 estimates base, under-18 share.
const cities=[
 ['Provo',114527,-0.6,18.7,'provocity','https://reverehealth.com/departments/provo-family-medicine/'],
 ['Orem',95214,-2.9,26.3,'oremcity','https://reverehealth.com/departments/orem-family-medicine-2/'],
 ['Vineyard',16092,28.1,27.9,'vineyardtown','https://intermountainhealthcare.org/locations/vineyard-clinic']
]
// Illustrative equipment/buildout, annual fixed cost, collections, supplies, visits per 100 residents, annual capacity
const services={
 'Urgent care center':[550000,890000,155,32,9,11000],
 'Primary care clinic':[350000,630000,135,20,7,8500],
 'Outpatient surgery center':[4500000,2400000,4100,1550,1.5,2100],
 'Diagnostic imaging center':[2300000,1200000,480,90,5,6400],
 'Specialty orthopedic clinic':[900000,1060000,285,60,6,7500]
}
// Regional examples only. No inference about available appointments or market share.
const providers={
 'Urgent care center':['Revere Health · Provo Urgent Care','https://reverehealth.com/departments/provo-urgent-care/'],
 'Primary care clinic':['Revere Health · Orem Family Medicine',cities[1][5]],
 'Outpatient surgery center':['Central Utah Surgical Center · Provo','https://centralutahsurgical.com/about/'],
 'Diagnostic imaging center':['Revere Health · Provo Imaging','https://reverehealth.com/departments/provo-imaging-2/'],
 'Specialty orthopedic clinic':['Revere Health · Provo Orthopedic Surgery','https://reverehealth.com/departments/provo-orthopedic-surgery/']
}
