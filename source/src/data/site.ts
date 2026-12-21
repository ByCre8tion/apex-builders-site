import { googleReviews, showReviews } from './google';

export const contact = {
  phone: '480.392.1001',
  tel: '+14803921001',
  email: 'info@apexbuildaz.com',
  address: '2225 W Pecos Rd, Suite 2, Chandler, AZ 85224',
  instagram: 'apexbuildersaz',
  roc: '350402',
};

export const nav = [
  /* sec = a home page section the link glides to; page = its own page */
  { label: 'Services', href: 'services.html', page: 'services.html' },
  { label: 'Projects', href: 'projects.html', page: 'projects.html' },
  { label: 'Gallery', href: 'gallery.html', page: 'gallery.html' },
  { label: 'About', href: 'about.html', page: 'about.html' },
  { label: 'FAQ', href: 'faq.html', page: 'faq.html' },
  { label: 'Blog', href: 'blog.html', page: 'blog.html' },
  { label: 'Contact', href: '#contact', sec: 'contact' },
];
export const footerCompany = [
  { label: 'Projects', href: 'projects.html' },
  { label: 'Gallery', href: 'gallery.html' },
  { label: 'About', href: 'about.html' },
  showReviews ? { label: 'Reviews', href: 'index.html#reviews', sec: 'reviews' } : { label: 'Review us on Google', href: googleReviews.profileUrl, ext: true },
  { label: 'FAQ', href: 'faq.html' },
  { label: 'Blog', href: 'blog.html' },
  { label: 'Service areas', href: 'service-areas.html' },
];

export const services = [
  { slug: 'custom-homes', short: 'Your home from the empty lot to the final walkthrough, plans and permits included.', slot: 'svc-custom', title: 'Custom home building', includes: ['Lot review, plans and permits', 'Selections for every room', 'Full construction management', 'Updates the whole way and a final walkthrough'], text: 'You have pictured this house for years. We build it from the ground up, and what goes behind the walls gets the same care as the finishes you see, so it performs as well as it looks.', link: 'Plan your custom home', href: '#contact', alt: 'Framer in a hard hat walking the top plate of a new wood wall frame under a blue sky' },
  { slug: 'renovations', short: 'For the home you love that no longer fits how you live. Kitchens, baths, additions and whole homes.', slot: 'svc-reno', title: 'Custom renovations', includes: ['Kitchens and bathrooms', 'Additions and whole home remodels', 'Structural, electrical and plumbing changes', 'A schedule you can plan around'], text: 'Your home worked once. Now the kitchen feels dated, the baths are tired and the layout fights you every day. We remodel kitchens, baths, additions and whole homes once and properly, so you stop patching and start living in it.', link: 'Start a remodel', href: '#contact', alt: 'Remodeled bathroom with travertine tile, a freestanding tub, wood vanity and brass fixtures' },
  { slug: 'design-build', short: 'One contract, one team and one person to call, from the first sketch to the keys.', slot: 'svc-design', title: 'Design build', includes: ['Design and construction under one contract', 'One point of contact from plans to keys', 'Budget checked against the design as it develops', 'Subs and crew walk the job before pricing is locked'], text: 'No juggling an architect, a designer and a builder who blame each other when something slips. One team takes you from plans to keys. Design, budget and schedule are settled before work starts, and one person answers for all of it.', link: 'Talk through your plans', href: '#contact', alt: 'Open kitchen and dining room with walnut cabinetry, a wood table, pendant lights and a herringbone oak floor' },
  { slug: 'commercial', short: 'Tenant improvements and build outs, scheduled around the business you are running.', slot: 'svc-commercial', title: 'Commercial and TI', includes: ['Tenant improvements and build outs', 'Retail, office and service spaces', 'Work scheduled around your business', 'Coordination with landlords and property managers'], text: 'Every week your space is not ready is a week it is not earning. We build tenant improvements and commercial renovations for business owners, developers and property managers, scheduled around your business and coordinated with your landlord.', link: 'Discuss your space', href: '#contact', alt: 'Modern office build out with glass walled rooms, wood shelving and plants' },
];

export const allProjects = [
  { slug: 'patel', slot: 'proj-patel', title: 'Patel Residence', city: 'Paradise Valley', scope: 'Kitchen, laundry, mudroom and closets', type: 'Residential', year: '2026', alt: 'Patel Residence: kitchen with a black island, plaster hood and stone backsplash', featured: true },
  { slug: 'davis', slot: 'proj-davis', title: 'Davis Residence', city: 'Scottsdale', scope: 'Kitchen, baths and built ins', type: 'Residential', year: '2026', alt: 'Davis Residence: white grooved cabinet doors with brass pulls', featured: true },
  { slug: 'little-princess-spa', slot: 'proj-lps', title: 'Little Princess Spa', city: 'Tempe', scope: 'Commercial TI', type: 'Commercial', year: '[Year]', alt: 'Little Princess Spa finished interior', featured: true },
];
export const projects = allProjects.filter((p) => p.featured);

export const steps = [
  { slot: 'step1', title: 'Call or referral', text: 'Tell us about the project. We take down the details and schedule a site walk.' },
  { slot: 'step2', title: 'Walk the site', text: 'We confirm the day before, meet you on site and listen first. You get ideas if you want them, never a sales pitch.' },
  { slot: 'step3', title: 'Budget and design', text: 'Timeline, budget, plans and design, all on the table from the first meeting.' },
  { slot: 'step4', title: 'Proposal for review', text: 'We put together a detailed proposal so you can review it against your budget.' },
  { slot: 'step5', title: 'Pricing locked', text: 'Our subs and crew walk the job before the final quote, so the number you sign is a number that holds.' },
  { slot: 'step6', title: 'Build and hand over', text: 'You get a schedule and a start date, updates without chasing anyone, and a final walkthrough together.' },
];

export const faq = [
  { q: 'What happens after I call?', a: 'We take down your details and schedule a site walk. The day before, we text or call to confirm the time still works for you.' },
  { q: 'How do you price the work?', a: 'We quote every job in writing. After the site walk you get a detailed proposal to review against your budget. Hidden conditions, selections and design changes can affect cost, so we walk you through those up front. Once our subs and crew walk the job, we send final pricing for approval.' },
  { q: 'What does a project typically cost?', a: 'Across the Valley, a kitchen or bathroom often lands under $75,000, whole home remodels and additions commonly run $75,000 to $500,000, and custom homes can pass $1,000,000. Your number depends on scope, size and finishes, and you get it in writing after a site walk.' },
  { q: 'Will my project finish on time?', a: 'You get a schedule and a start date before work begins, and updates the whole way. Delays can happen, and when they do you hear it from us first, with a plan.' },
  { q: 'Do you handle the design too?', a: 'Yes. As a design build firm we take your project from plans and selections through construction, with one team and one point of contact.' },
  { q: 'Are you licensed and insured?', a: 'Yes. Apex Builders is licensed, bonded and insured under ROC #350402. We work across 18 cities in the Valley and travel 100+ miles for the right project.' },
];

export const cities = ['Paradise Valley', 'Scottsdale', 'Phoenix', 'Chandler', 'Gilbert', 'Queen Creek', 'Tempe', 'Mesa', 'Fountain Hills', 'Cave Creek', 'Anthem', 'Glendale', 'Surprise', 'Goodyear', 'Avondale', 'San Tan Valley', 'Gold Canyon', 'Rio Verde'];

/* quote form choices. Project types follow the services Jason listed in onboarding. Investment ranges were set against
   2026 Valley pricing: baths and kitchens land under $75K, whole home remodels and additions run $75K to $500K, and
   custom homes in Scottsdale and Paradise Valley commonly pass $1M */
export const projectTypes = ['Custom home', 'Whole home remodel', 'Kitchen remodel', 'Bathroom remodel', 'Addition', 'Design build, plans through construction', 'Commercial TI', 'Commercial renovation', 'Something else'];
export const budgets = ['Under $75K', '$75K to $250K', '$250K to $1M', '$1M and up', 'Not sure yet'];
export const timelines = ['Ready now', 'In 1 to 3 months', 'Just planning'];
export const heardFrom = ['Google search', 'Instagram, Facebook or TikTok', 'ChatGPT or another AI tool', 'A friend or family member', 'A contractor, designer or realtor', 'Saw a job site or truck', 'Something else'];
export const sources = ['Google search', 'Google Maps', 'ChatGPT or another AI assistant', 'Instagram', 'Facebook', 'Referred by a friend or family member', 'Referred by a contractor, designer or realtor', 'Saw a job site or truck', 'Other'];

export const faqGroups = [
  { title: 'Getting started', items: [
    { q: 'What happens after I call?', a: 'We take down your details and schedule a site walk. The day before, we text or call to confirm the time still works for you.' },
    { q: 'What areas do you serve?', a: 'Paradise Valley, Scottsdale, Phoenix and 15 more cities across the Valley. For the right project we travel 100+ miles.' },
    { q: 'Do you handle the design too?', a: 'Yes. As a design build firm we take your project from plans and selections through construction, with one team and one point of contact.' },
  ] },
  { title: 'Pricing', items: [
    { q: 'How do you price the work?', a: 'We quote every job in writing. After the site walk you get a detailed proposal to review against your budget. Once our subs and crew walk the job, we send updated pricing for approval.' },
    { q: 'What does a project typically cost?', a: 'Across the Valley, a kitchen or bathroom often lands under $75,000, whole home remodels and additions commonly run $75,000 to $500,000, and custom homes can pass $1,000,000. Your number depends on scope, size and finishes, and you get it in writing after a site walk.' },
    { q: 'Can the final price change?', a: 'Hidden conditions, material selections and design changes can affect cost. We walk you through those possibilities up front, so nothing shows up as a surprise.' },
    { q: 'Why not go with the lowest bid?', a: 'Because the low number is rarely the real number. Unusually low bids often leave out costs, use cheaper materials or skip steps that come back as expensive repairs. Compare what is included, not just the total.' },
  ] },
  { title: 'During the build', items: [
    { q: 'Will my project finish on time?', a: 'You get a schedule and a start date before work begins, and updates the whole way. Delays can happen, and when they do you hear it from us first, with a plan.' },
    { q: 'Who do I talk to during the project?', a: 'One person, from the first call to the final walkthrough. You will always know who to ask, and you will not have to ask twice.' },
    { q: 'Can I make changes once work starts?', a: 'You can, but late changes affect the schedule, material orders, labor and cost. Making the big decisions before construction begins keeps your project organized and on budget.' },
    { q: 'When is the job finished?', a: 'Not when the crew leaves. We finish with a final walkthrough, complete the punch list, hand over the documentation and set clear expectations for warranty and follow up.' },
  ] },
  { title: 'Licensing', items: [
    { q: 'Are you licensed and insured?', a: 'Yes. Apex Builders is licensed, bonded and insured under ROC #350402.' },
  ] },
];

export const galleryCats = ['Kitchens', 'Bathrooms', 'Living spaces', 'Storage and laundry', 'Exteriors', 'Commercial'];
/* the five tiles on the home page. Each opens the full gallery on its room */
export const galleryCovers = [
  { slot: 'cover-kitchens', cat: 'Kitchens', label: 'Kitchen and island' },
  { slot: 'cover-exteriors', cat: 'Exteriors', label: 'Stucco home with black framed folding doors' },
  { slot: 'cover-bathrooms', cat: 'Bathrooms', label: 'Powder room with a stone sink and white oak vanity' },
  { slot: 'cover-living', cat: 'Living spaces', label: 'Fireplace and built ins' },
  { slot: 'cover-commercial', cat: 'Commercial', label: 'Kids spa salon with pink styling chairs' },
];
/* the full gallery: real project photos from Frame.io, sorted by room */
export const gallery = [
  { slot: 'gal-1', cat: 'Kitchens', label: 'Range wall and stone hood', shape: 'wide' },
  { slot: 'gal-2', cat: 'Kitchens', label: 'Kitchen with waterfall island', shape: '' },
  { slot: 'gal-4', cat: 'Kitchens', label: 'White oak kitchen and island', shape: '' },
  { slot: 'gal-5', cat: 'Kitchens', label: 'Island and paneled fridge', shape: '' },
  { slot: 'gal-6', cat: 'Kitchens', label: 'Island under glass pendants', shape: '' },
  { slot: 'gal-7', cat: 'Kitchens', label: 'Dark kitchen with paneled fridge', shape: 'wide' },
  { slot: 'gal-8', cat: 'Kitchens', label: 'Range and quartzite backsplash', shape: '' },
  { slot: 'gal-9', cat: 'Kitchens', label: 'Wet bar and wine fridge', shape: '' },
  { slot: 'gal-10', cat: 'Bathrooms', label: 'Primary bath with lit mirrors', shape: '' },
  { slot: 'gal-12', cat: 'Bathrooms', label: 'Walk in shower', shape: '' },
  { slot: 'gal-13', cat: 'Bathrooms', label: 'Terrazzo shower and vanity', shape: '' },
  { slot: 'gal-14', cat: 'Bathrooms', label: 'Vanity and glass shower', shape: '' },
  { slot: 'gal-15', cat: 'Bathrooms', label: 'White oak vanity', shape: '' },
  { slot: 'gal-16', cat: 'Bathrooms', label: 'Green tile tub and shower', shape: '' },
  { slot: 'gal-17', cat: 'Living spaces', label: 'Fireplace and built ins', shape: 'wide' },
  { slot: 'gal-18', cat: 'Living spaces', label: 'Bedroom with a mountain view', shape: '' },
  { slot: 'gal-19', cat: 'Living spaces', label: 'Media wall with slat panels', shape: '' },
  { slot: 'gal-20', cat: 'Living spaces', label: 'Primary bedroom', shape: '' },
  { slot: 'gal-21', cat: 'Living spaces', label: 'Home office built ins', shape: '' },
  { slot: 'gal-22', cat: 'Storage and laundry', label: 'Mudroom lockers', shape: 'wide' },
  { slot: 'gal-23', cat: 'Storage and laundry', label: 'Laundry room', shape: '' },
  { slot: 'gal-24', cat: 'Storage and laundry', label: 'Walk in closet', shape: '' },
  { slot: 'gal-25', cat: 'Storage and laundry', label: 'Laundry and linen storage', shape: '' },
  { slot: 'gal-26', cat: 'Storage and laundry', label: 'Laundry with sink', shape: '' },
  { slot: 'gal-27', cat: 'Exteriors', label: 'Stucco exterior and folding doors', shape: '' },
  { slot: 'gal-28', cat: 'Exteriors', label: 'Garage opening to the yard', shape: 'wide' },
  { slot: 'gal-29', cat: 'Commercial', label: 'Princess spa salon', shape: 'wide' },
  { slot: 'gal-30', cat: 'Commercial', label: 'Spa mural and stage', shape: '' },
  { slot: 'gal-31', cat: 'Commercial', label: 'Spa party room', shape: '' },
  { slot: 'gal-32', cat: 'Commercial', label: 'Spa treatment room', shape: '' },
  { slot: 'gal-33', cat: 'Commercial', label: 'Spa boutique', shape: '' },
  { slot: 'gal-34', cat: 'Commercial', label: 'Spa lounge', shape: '' },
];

export const values = [
  { title: 'Every detail counts', text: 'What is behind the walls matters as much as what you see. We build it right, not just make it look right.' },
  { title: 'Make it right', text: 'We are not perfect. When something goes wrong you hear it from us first, with a plan to fix it.' },
  { title: 'No chasing', text: 'One point of contact, regular updates and answers before you have to ask for them.' },
];

export const roles = [
  { title: '[Role title]', type: '[Full time]', where: '[Valley wide]', text: '[A short description of the role and what a good week looks like.]' },
  { title: '[Role title]', type: '[Full time]', where: '[Valley wide]', text: '[A short description of the role and what a good week looks like.]' },
];
export const perks = [
  { title: 'Steady work', text: 'Projects across 18 cities in the Valley, scheduled ahead.' },
  { title: 'Clear plans', text: 'Every job starts with a written scope and a schedule, so you know what the week holds.' },
  { title: 'Craft that is respected', text: 'We would rather do it once and properly. Good work is noticed here.' },
];

/* service area pages: one per city, linked from the map, the footer and the service areas page */
export const areaRegions = [
  { title: 'Scottsdale and the northeast', cities: ['Paradise Valley', 'Scottsdale', 'Fountain Hills', 'Cave Creek', 'Rio Verde'] },
  { title: 'East Valley', cities: ['Chandler', 'Gilbert', 'Mesa', 'Tempe', 'Queen Creek', 'San Tan Valley', 'Gold Canyon'] },
  { title: 'Phoenix and the West Valley', cities: ['Phoenix', 'Glendale', 'Anthem', 'Surprise', 'Goodyear', 'Avondale'] },
];
export const areaSlug = (c: string) => 'custom-home-builder-' + c.toLowerCase().replace(/\s+/g, '-');
export const areaHref = (c: string) => areaSlug(c) + '.html';

/* the FAQ page: every question tagged by who it is for, so the page can show one audience at a time */
export const faqAudiences = ['Residential', 'Commercial and TI'];
export const faqPage = [
  { title: 'Getting started', items: [
    { q: 'What happens after I call?', a: 'We take down your details and schedule a site walk. The day before, we text or call to confirm the time still works for you.', for: ['Residential', 'Commercial and TI'] },
    { q: 'What areas do you serve?', a: 'Paradise Valley, Scottsdale, Phoenix and 15 more cities across the Valley. For the right project we travel 100+ miles.', for: ['Residential', 'Commercial and TI'] },
    { q: 'Do you handle the design too?', a: 'Yes. As a design build firm we take your project from plans and selections through construction, with one team and one point of contact.', for: ['Residential', 'Commercial and TI'] },
    { q: 'What should I have ready before construction starts?', a: 'Finished plans, your selections, a realistic budget and clear expectations. Starting without them leads to costly changes and delays, so we settle them with you before work begins.', for: ['Residential', 'Commercial and TI'] },
  ] },
  { title: 'Commercial and tenant improvements', items: [
    { q: 'Do you build commercial spaces?', a: 'Yes. We handle tenant improvements, commercial renovations and general construction for business owners, developers and property managers.', for: ['Commercial and TI'] },
    { q: 'What is a tenant improvement?', a: 'A tenant improvement, or TI, is the work that turns a leased space into one that fits the business moving in: walls, finishes, lighting and the layout your team needs. Retail, office and service spaces are the most common.', for: ['Commercial and TI'] },
    { q: 'Can you work around my business?', a: 'Yes. Commercial work is scheduled around your business, so you can plan your days around the build instead of the other way round.', for: ['Commercial and TI'] },
    { q: 'Will you deal with my landlord or property manager?', a: 'Yes. We coordinate with landlords and property managers so the work, the access and the approvals line up.', for: ['Commercial and TI'] },
    { q: 'Have you built commercial interiors before?', a: 'Yes. One example is the Little Princess Spa in Tempe, a commercial TI you can see on our projects page.', for: ['Commercial and TI'] },
    { q: 'Do commercial projects need permits?', a: 'Most do. Permits and inspections make sure the work meets building codes and safety standards, and skipping required approvals creates major problems later.', for: ['Commercial and TI', 'Residential'] },
  ] },
  { title: 'Pricing', items: [
    { q: 'How do you price the work?', a: 'We quote every job in writing. After the site walk you get a detailed proposal to review against your budget. Once our subs and crew walk the job, we send updated pricing for approval.', for: ['Residential', 'Commercial and TI'] },
    { q: 'What does a project typically cost?', a: 'Across the Valley, a kitchen or bathroom often lands under $75,000, whole home remodels and additions commonly run $75,000 to $500,000, and custom homes can pass $1,000,000. Your number depends on scope, size and finishes, and you get it in writing after a site walk.', for: ['Residential'] },
    { q: 'Can the final price change?', a: 'Hidden conditions, material selections and design changes can affect cost. We walk you through those possibilities up front, so nothing shows up as a surprise.', for: ['Residential', 'Commercial and TI'] },
    { q: 'Why not go with the lowest bid?', a: 'Because the low number is rarely the real number. Unusually low bids often leave out costs, use cheaper materials or skip steps that come back as expensive repairs. Compare what is included, not just the total.', for: ['Residential', 'Commercial and TI'] },
  ] },
  { title: 'During the build', items: [
    { q: 'Will my project finish on time?', a: 'You get a schedule and a start date before work begins, and updates the whole way. Delays can happen, and when they do you hear it from us first, with a plan.', for: ['Residential', 'Commercial and TI'] },
    { q: 'Who do I talk to during the project?', a: 'One person, from the first call to the final walkthrough. You will always know who to ask, and you will not have to ask twice.', for: ['Residential', 'Commercial and TI'] },
    { q: 'Can I make changes once work starts?', a: 'You can, but late changes affect the schedule, material orders, labor and cost. Making the big decisions before construction begins keeps your project organized and on budget.', for: ['Residential', 'Commercial and TI'] },
    { q: 'When is the job finished?', a: 'Not when the crew leaves. We finish with a final walkthrough, complete the punch list, hand over the documentation and set clear expectations for warranty and follow up.', for: ['Residential', 'Commercial and TI'] },
  ] },
  { title: 'Licensing', items: [
    { q: 'Are you licensed and insured?', a: 'Yes. Apex Builders is licensed, bonded and insured under ROC #350402.', for: ['Residential', 'Commercial and TI'] },
  ] },
];
