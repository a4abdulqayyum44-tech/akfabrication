// First content for a new database, taken from the design. Edit it from /admin, not here.
const img = (name) => `/uploads/${name}.webp`;
const quote = { buttonLabel: 'Get a free quote', buttonLink: '#contact' };

export const images = [
  ['hero-welding', 'Welder joining a steel frame, with sparks flying'],
  ['about-gate-building', 'Residential building with a black metal sliding gate'],
  ['svc-gate', 'Patterned black metal double gate at a house entrance'],
  ['svc-railing', 'Glass and steel balcony railing'],
  ['svc-staircase', 'Metal staircase with wooden steps'],
  ['svc-grills', 'Black safety grills on apartment windows'],
  ['svc-shed', 'Steel shed structure on a terrace at sunset'],
  ['svc-custom', 'Steel sections, grinder and drawings on a workbench'],
  ['work-building', 'Apartment building with metal balcony railings at dusk'],
  ['work-bungalow', 'Bungalow with a black metal gate and pergola'],
  ['work-society', 'Housing society entrance gate with a metal canopy'],
].map(([name, alt]) => ({ file: `${name}.webp`, alt }));

export const settings = {
  siteName: 'AK Fabrication', logoMark: 'AK', tagline: 'Mumbai · Since 2016', logo: '', primaryColor: '#ff5b14',
  footerText: 'AK Fabrication provides quality fabrication services in Mumbai since 2016 — gates, railings, staircases, grills, sheds and custom fabrication for homes, bungalows, buildings and housing societies.',
  phone: '+91 XXXXX XXXXX', email: 'hello@yourdomain.com', address: 'Mumbai, Maharashtra, India', hours: 'Mon – Sat · Timings to be confirmed', mapUrl: '',
  facebook: '', instagram: '', linkedin: '', youtube: '', whatsapp: '',
  seoTitle: 'AK Fabrication | Metal fabrication in Mumbai since 2016',
  seoDescription: 'Gates, railings, staircases, window grills, sheds and custom metal fabrication for homes, bungalows, buildings and housing societies across Mumbai.',
};

export const sections = [
  { key: 'hero', label: 'Home', content: {
    eyebrow: 'Metal fabrication · Mumbai, Maharashtra', heading: 'Reliable fabrication work for homes, buildings &', highlight: 'housing societies',
    text: 'Delivering quality fabrication solutions across Mumbai since 2016. Specializing in residential buildings, housing societies, houses and bungalows.',
    ...quote, button2Label: 'Contact us', button2Link: '#contact', image: img('hero-welding'),
    facts: 'Established | Since 2016\nBased in | Mumbai, MH\nFocus | Residential & Building',
    cardImage: img('svc-gate'), cardLabel: 'Residential gates', listTitle: 'We fabricate for',
    list: 'Residential Buildings\nHousing Societies\nIndependent Houses\nBungalows\nResidential Construction',
  } },
  { key: 'about', label: 'About Us', content: {
    eyebrow: 'About us', heading: 'Your trusted fabrication partner in Mumbai since 2016',
    text: 'At AK Fabrication, we believe in delivering fabrication work that combines strength, durability and a clean finish. Since 2016, we have been involved in various fabrication projects across Mumbai, working with housing societies, residential buildings, homeowners and bungalow owners.',
    text2: 'Over the years, we have gained practical experience in handling different types of fabrication requirements, from small residential projects to larger building and society-related work.',
    quote: 'Our approach is simple: understand the customer’s requirements, use quality materials, maintain proper workmanship and complete every project with attention to detail.',
    image: img('about-gate-building'), image2: img('svc-custom'), badgeTop: 'Established', badgeNumber: '2016', badgeBottom: 'Mumbai, India',
    listTitle: 'We work with', list: 'Housing Societies\nResidential Buildings\nHomeowners\nBungalow Owners', buttonLabel: 'Discuss your project', buttonLink: '#contact',
  } },
  { key: 'services', label: 'Services', content: {
    eyebrow: 'Our services', heading: 'Complete fabrication solutions for residential & building projects',
    text: 'From gates and railings to staircases, grills and structural sheds — fabrication designed around your property, measurements and requirements.',
    buttonLabel: 'Request a quote', buttonLink: '#contact', linkLabel: 'Enquire about this service',
  }, items: [
    { title: 'Gate Fabrication', details: 'Main entrance gates\nSliding and swing gates\nSociety and compound gates\nDecorative panel designs', body: 'Strong and well-designed metal gates for residential buildings, houses, bungalows and societies.', image: img('svc-gate') },
    { title: 'Railing Fabrication', details: 'Balcony railings\nStaircase railings\nTerrace railings\nSafety railings', body: 'Durable balcony, staircase, terrace and safety railing fabrication.', image: img('svc-railing') },
    { title: 'Staircase Fabrication', details: 'Internal staircases\nExternal staircases\nMetal frames with wooden steps\nMatching handrails', body: 'Custom metal staircase solutions designed for residential and building requirements.', image: img('svc-staircase') },
    { title: 'Window & Safety Grills', details: 'Window grills\nBalcony grills\nDoor safety grills\nGrills made to match your building', body: 'Reliable metal grills to improve safety and security for homes and buildings.', image: img('svc-grills') },
    { title: 'Shed & Structural Fabrication', details: 'Terrace sheds\nParking sheds\nEntrance canopies\nMetal support structures', body: 'Fabricated metal structures and shed solutions for different project requirements.', image: img('svc-shed') },
    { title: 'Custom Fabrication Work', details: 'Work from your own drawing\nPergolas and frames\nNon-standard sizes\nAdditions to existing metalwork', body: 'Customized fabrication solutions based on your project design, measurements and requirements.', image: img('svc-custom') },
  ] },
  { key: 'why', label: 'Why Us', content: {
    eyebrow: 'Why us', heading: 'Why choose AK Fabrication?', highlight: 'Quality workmanship. Reliable service. Lasting results.',
    text: 'Every project is handled with practical experience, quality materials and careful finishing — whether it is a single gate for a home or fabrication work for a housing society.',
    image: img('hero-welding'), imageLabel: 'Workshop · Mumbai',
  }, items: [
    { title: 'Experience Since 2016', body: 'Years of practical experience in fabrication work across Mumbai.', icon: 'calendar' },
    { title: 'Quality Workmanship', body: 'Focus on strength, durability and reliable materials in every job.', icon: 'shield' },
    { title: 'Customized Solutions', body: 'Fabrication work according to your project requirements and measurements.', icon: 'ruler' },
    { title: 'Residential Project Experience', body: 'Worked on houses, bungalows, buildings and housing society projects.', icon: 'building' },
    { title: 'Attention to Detail', body: 'Careful workmanship and a clean finish on every piece we fabricate.', icon: 'target' },
    { title: 'Customer Satisfaction', body: 'Focus on delivering work that meets customer expectations.', icon: 'badge' },
  ] },
  { key: 'portfolio', label: 'Our Work', content: {
    eyebrow: 'Our work', heading: 'Serving residential buildings & housing societies across Mumbai',
    text: 'Since starting in 2016, AK Fabrication has been involved in different types of residential fabrication projects. We understand the requirements of homeowners, builders and housing societies and work to provide practical, durable and suitable fabrication solutions.',
    buttonLabel: 'Discuss your project', buttonLink: '#contact',
  }, items: [
    { title: 'Building Fabrication', subtitle: 'Residential buildings', category: 'Buildings', body: '', image: img('work-building') },
    { title: 'Residential Gates', subtitle: 'Independent houses', category: 'Gates', body: '', image: img('svc-gate') },
    { title: 'Balcony Railings', subtitle: 'Apartments', category: 'Railings', body: '', image: img('svc-railing') },
    { title: 'Metal Staircases', subtitle: 'Interiors', category: 'Staircases', body: '', image: img('svc-staircase') },
    { title: 'Bungalow Gates', subtitle: 'Bungalows', category: 'Bungalows', body: '', image: img('work-bungalow') },
    { title: 'Society Entrance Gates', subtitle: 'Housing societies', category: 'Housing Societies', body: '', image: img('work-society') },
  ] },
  { key: 'process', label: 'Process', content: {
    eyebrow: 'Our work process', heading: 'Simple & hassle-free fabrication process',
    text: 'From the first conversation to the final inspection, every step is clear — so you always know what happens next on your project.',
  }, items: [
    { title: 'Understand Your Requirements', body: 'We discuss your project and fabrication needs.' },
    { title: 'Site Visit & Measurements', body: 'Understand the site conditions and required dimensions.' },
    { title: 'Planning & Quotation', body: 'Discuss the work details and provide an estimate.' },
    { title: 'Fabrication & Installation', body: 'Carry out the fabrication work as per the agreed requirements.' },
    { title: 'Final Inspection', body: 'Review the completed work and finishing.' },
  ] },
  { key: 'cta', label: 'Start Your Project', content: {
    eyebrow: 'Start your project', heading: 'Looking for reliable fabrication work', highlight: 'in Mumbai?',
    text: 'Whether you need fabrication work for your house, bungalow, residential building or housing society, AK Fabrication is ready to help. Get in touch to discuss your project requirements and receive a quotation.',
    ...quote, button2Label: 'Contact us today', button2Link: '#contact', circleLabel: 'Free quote', note: 'AK Fabrication – Quality fabrication you can rely on.', image: img('svc-shed'),
  } },
  { key: 'contact', label: 'Contact Us', content: {
    eyebrow: 'Contact us', heading: "Let's discuss your fabrication project",
    text: 'Get in touch with us to discuss your project requirements and receive a quotation. We serve homes, bungalows, residential buildings and housing societies across Mumbai.',
    infoTitle: 'Contact information', formTitle: 'Request a free quote', formText: 'Share a few details and we will get back to you to discuss your requirements.',
    propertyTypes: 'House\nBungalow\nBuilding\nHousing Society', privacy: 'We respect your privacy. Your details are only used to respond to your enquiry.',
  } },

  // About Us page
  { key: 'about_intro', page: 'about', label: 'About Us', content: {
    eyebrow: 'About us', heading: 'Metalwork made for the places', highlight: 'people live',
    text: 'AK Fabrication makes gates, railings, staircases, grills and sheds for homes, bungalows, buildings and housing societies across Mumbai.',
    buttonLabel: 'Discuss your project', buttonLink: '#contact', image: img('work-bungalow'),
    facts: 'Working since | 2016\nBased in | Mumbai\nOur focus | Residential work',
    seoTitle: 'About AK Fabrication | Metal fabricators in Mumbai since 2016', seoDescription: 'AK Fabrication has worked with homeowners, buildings and housing societies across Mumbai since 2016. See how we work and who we work with.',
  } },
  { key: 'about_story', page: 'about', label: 'Our Story', content: {
    eyebrow: 'Our story', heading: 'We started in 2016. The work is still measured on site.',
    text: 'AK Fabrication began in Mumbai in 2016. Since then we have worked on single gates for family homes as well as larger jobs for buildings and housing societies.\n\nHomes in this city are rarely standard. Openings are uneven, access is tight and every building has its own rules. So we look at the site and take measurements before we plan the work or give a quotation.\n\nThat habit has stayed the same whatever the size of the job.',
    quote: 'Understand the requirement, use quality materials, and finish the work with care.', image: img('svc-custom'),
  } },
  { key: 'about_values', page: 'about', label: 'What to Expect', content: {
    eyebrow: 'What to expect', heading: 'How we treat your project', text: '',
  }, items: [
    { title: 'We listen first', body: 'You tell us what you need, how the space is used and what you would like it to look like.' },
    { title: 'We measure on site', body: 'We check the site conditions and dimensions ourselves before planning the work.' },
    { title: 'You get an estimate', body: 'We discuss the details of the work and provide an estimate before fabrication begins.' },
    { title: 'We check the finish', body: 'We review the completed work and its finishing with a final inspection.' },
  ] },
  { key: 'about_clients', page: 'about', label: 'Who We Work With', content: {
    eyebrow: 'Who we work with', heading: 'From one front door to a whole society', text: 'Each kind of property needs something different from its metalwork.',
  }, items: [
    { title: 'Homeowners', body: 'Gates, grills and staircases that suit the house and the family using them.', image: img('svc-staircase') },
    { title: 'Bungalow owners', body: 'Entrance gates, railings and pergolas designed to look right together.', image: img('work-bungalow') },
    { title: 'Residential buildings', body: 'Balcony railings and safety grills with a matching look on every floor.', image: img('work-building') },
    { title: 'Housing societies', body: 'Main gates, compound work and sheds for shared areas used every day.', image: img('work-society') },
  ] },

  // Services page. It lists the same services as the home page.
  { key: 'services_intro', page: 'services', label: 'Services', content: {
    eyebrow: 'Our services', heading: 'Six kinds of metalwork,', highlight: 'made to measure',
    text: 'Choose a service to see the work it covers, or tell us what you need and we will suggest an approach.',
    buttonLabel: 'Request a quote', buttonLink: '#contact',
    seoTitle: 'Fabrication services in Mumbai | Gates, railings, grills and sheds', seoDescription: 'Gate, railing, staircase, window grill, shed and custom metal fabrication for homes, buildings and housing societies in Mumbai.',
  } },
  { key: 'services_list', page: 'services', label: 'Service Details', content: {
    eyebrow: 'In detail', heading: 'What each service covers', text: '', listTitle: 'Typical work', linkLabel: 'Enquire about this service',
  } },
  { key: 'services_prepare', page: 'services', label: 'Before You Enquire', content: {
    eyebrow: 'Before you enquire', heading: 'Four things that help us quote', text: 'Send what you have. If something is missing, we can work it out together.', image: img('about-gate-building'),
  }, items: [
    { title: 'Photos of the site', body: 'A few phone photos of the area where the work will go.' },
    { title: 'Rough measurements', body: 'Approximate width and height. We take exact measurements ourselves.' },
    { title: 'Your location', body: 'The area of Mumbai, so we can plan a site visit.' },
    { title: 'A design you like', body: 'A picture, drawing or link that shows the style you want.' },
  ] },
  { key: 'services_faq', page: 'services', label: 'Questions', content: {
    eyebrow: 'Questions', heading: 'Asked before most projects', text: '',
  }, items: [
    { title: 'How do I get a quotation?', body: 'Send the enquiry form on this page or call us. We discuss your needs, visit the site to measure, then provide an estimate.' },
    { title: 'What does the work cost?', body: 'It depends on the size, design and material. We give an estimate once we have seen the site and agreed the details with you.' },
    { title: 'Can you work from my own design?', body: 'Yes. Share a drawing, photo or sketch and we will plan the fabrication around it and your measurements.' },
    { title: 'Which areas do you cover?', body: 'We work across Mumbai. Add your location to the enquiry form and we will confirm.' },
    { title: 'Do you take on small jobs?', body: 'Yes. We handle small residential work, such as a single gate, as well as larger building and society projects.' },
  ] },
];
