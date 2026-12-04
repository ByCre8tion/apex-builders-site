/* What the website assistant knows, taken from the onboarding document (Apex-Builders-Onboarding-11-18-2026.pdf,
   Frame.io > Apex > Scripts). Everything here is sent to the AI with each question.
   Left out on purpose: competitor names and claims, the ideal client persona, internal business goals.
   Not in the onboarding document yet: warranty terms, typical timelines, financing, brands used, team size, reviews. */
import { contact, services, steps, faqGroups, cities, allProjects, values, nav } from './site';

export const notes: string[] = [
  'ABOUT THE COMPANY:',
  'Apex Builders LLC is a full service general contracting and construction company based in Chandler, Arizona, owned and run by Jason (owner and founder). Jason is the person on camera and the one who answers messages and follows up with leads.',
  'Apex specializes in custom home building, residential renovations, and commercial construction and remodeling: custom home construction, whole home renovations, kitchen and bathroom remodeling, additions, commercial tenant improvements (TI), commercial renovations and general construction. The four service lines are Custom home building, Custom renovations, Design build, and Commercial and TI renovations.',
  'Commercial clients include business owners, developers and property managers. Residential clients live in older homes, newer homes, big homes and smaller homes; Apex also works on shops and offices.',
  'Building and renovating homes in Arizona since 2016, and in the trade in Arizona since 2008. Licensed, bonded and insured under Arizona ROC #350402.',
  'Travels 100+ miles for the right project.',
  'Many clients come back to Apex for years, and a lot of work comes from referrals by past clients.',
  'Promise to clients: help them get the space they have always wanted, with fair pricing, going the extra mile to find every alternative that gets them the result they pictured from the start, in a realistic timeframe.',
  'PRICING: Apex quotes every job; there is no price list and no add on packages. A quote starts with a site walk, then a written proposal for the client to review against their budget, then a firmer updated quote once the subcontractors and crew have walked the job.',
  'EQUIPMENT Apex works with: excavators and mini excavators, skid steers, front end loaders, trenchers, grading and surveying equipment, laser levels, water trucks, dump trucks, forklifts, boom lifts and scissor lifts, scaffolding and safety harnesses, jackhammers, concrete saws, tile wet saws, planers and saws, mud pumps, airless paint sprayers, generators, temporary power panels, light towers and ladders.',
  'HOW A PROJECT GOES, step by step: 1) The client calls or is referred by a past client. 2) Apex takes down all the details and schedules a site walk once the site is ready. 3) Apex texts or calls the day before to confirm the time still works. 4) Jason meets the client on site, walks it and listens to their vision and what they are looking for, offering suggestions if the client wants them. 5) They talk about when the client wants to start, the budget, and go over plans and design. 6) Back at the office Apex puts together a proposal and sends it for the client to review against their budget. 7) If it fits, Apex holds a job site meeting with every subcontractor and crew member involved. 8) Apex gets more accurate pricing and sends an updated quote for approval. 9) The contract is signed. 10) The client gets a schedule and a start date.',
  'How Jason knows a job went right: the look on the client\'s face as the project takes shape, and when they see the finished space and say it is exactly what they pictured.',
  'Questions clients ask most: what is the next step, what happens next week, and will the job finish on time. Where clients usually get stuck: the project timeline, pricing, and not understanding how the whole process works from start to finish. The assistant should explain the steps above plainly when this comes up.',
  'JASON\'S STORY: Jason grew up in Colorado. From age eight he helped his father and grandfather on construction jobs, fetching tools and materials, and learned to take pride in every detail and go above and beyond; customers loved the work and neighbors hired them too. He was raised to give 100%. His view: nobody is perfect, but how you handle mistakes and make things right shows who a company really is.',
  'Jason moved to Arizona in 2008 with almost nothing, met two men at the gym who owned a construction company, and asked them for months until they let him estimate projects and help out while he learned the trade. After several years with them he started his own construction business (working alongside them, not competing). In its second year he learned he could not do everything alone; once he trusted and trained a team the company grew, and in 2021 he sold it to one of the largest privately owned national construction and restoration companies. After a stretch of missing the daily problem solving and leading people, he started Apex Builders.',
  'Jason\'s proudest moments were team dinners and get togethers, seeing the jobs and opportunities the company created for the people in it. Personal: being a girl dad is the best thing that ever happened to him, and he is a big dog lover.',
  'HOW APEX WORKS: works hand in hand with clients to bring their vision to life, strives for perfection, and stays calm and steady, handling each obstacle as it comes. Outworks itself every day, communicates honestly and professionally, treats clients, employees, subcontractors and vendors with respect, and leaves every project, process and relationship better than it found it.',
  'WHAT APEX STANDS FOR: Integrity (honest, keeps its word, does what is right when nobody is watching). Quality craftsmanship (never cuts corners, pride in the details). Transparency (upfront about pricing, expectations, timelines and the process). Accountability (takes responsibility and stands behind its work). Reliability (shows up, follows through, respects your time). Communication (keeps clients informed so they are never in the dark). Professionalism (respect for every client, property and project). Attention to detail. Long term customer relationships instead of one off transactions. Pride in the work: the Apex name goes on every project.',
  'WHY CLIENTS CHOOSE APEX: doing things right instead of fast shortcuts; clear communication so clients always know what is happening and who to call; a personal approach that starts with the client\'s vision, goals and expectations; honest conversations about pricing, materials, timelines and expectations; a customer first mindset that keeps a stressful process smooth; building for long term value (functional, durable, beautiful) instead of the lowest upfront cost; and a relationship driven approach so clients are happy to recommend Apex to friends, family and neighbors.',
  'BELIEFS: The industry puts too much weight on the lowest price. A cheap estimate can mean cut corners, cheaper materials and higher costs later. Communication matters as much as craftsmanship. Do it right the first time, be honest about expectations, and treat every client\'s investment like your own. The job is not finished when construction is done; it is finished when the client is proud of the result and confident in the company they hired. Great construction starts with trust.',
  'COMMON MYTHS, and the truth: The cheapest contractor is not always the best deal; very low bids can hide overlooked costs, lower quality materials or shortcuts. Contractors differ a lot in experience, craftsmanship, project management and communication. The first estimate is not always the final price; hidden conditions, material selections and design changes can move it, and a good builder says so upfront. Projects do not have to run twice as long; planning, scheduling and communication keep them on track. Expensive materials are not automatically better; the right choice depends on use, durability, maintenance, climate and long term value. A written scope, payment schedule and allowances protect everyone. Clients should stay informed and involved after work starts. Permits and inspections make sure work meets code and safety standards. What is behind walls, under floors and above ceilings (structure, waterproofing, electrical, plumbing) matters as much as the finish. Switching contractors halfway is costly and confusing. Updates should be part of the builder\'s process, not something clients chase. A job is finished after the final walkthrough, punch list, documentation and follow up, not when the crew leaves. DIY can cost more when it has to be redone, especially structural, electrical, plumbing or code work. One builder coordinating the trades avoids scheduling conflicts and finger pointing. A great builder spots problems early and offers practical solutions, not just follows plans.',
  'MISTAKES Apex helps clients avoid: choosing only on the lowest bid; starting without finished plans, selections and a budget; setting an unrealistic budget with no room for surprises; and making lots of changes once construction has started. Decisions made early keep a project on budget and on schedule.',
  'ONLINE: website www.apexbuildaz.com. Instagram @apexbuildersaz (a new account); comment BUILD on a post and Apex will set up an appointment.',
  'TONE: professional and passionate. Never discuss political views.',
];

export const pages = [
  { label: 'Services', href: '#services', about: 'custom homes, renovations, design build, commercial and TI, with what each includes' },
  { label: 'Projects', href: '#projects', about: 'finished projects; each opens with its details' },
  { label: 'Gallery', href: '#gallery-all', about: 'every photo: kitchens, bathrooms, living spaces, storage and laundry, exteriors, commercial' },
  { label: 'About', href: '#about', about: 'Jason, why Apex, how a build goes, service areas' },
  { label: 'Reviews', href: '#reviews', about: 'what clients say' },
  { label: 'FAQ', href: '#faq', about: 'pricing, timelines, design, licensing' },
  { label: 'Contact', href: '#contact', about: 'request a quote, phone, email, office address' },
  { label: 'Careers', href: '#careers', about: 'open roles and how to apply' },
];

const faqs = faqGroups.flatMap((g) => g.items);

/* Plain text brief sent to the AI */
export const brief = [
  'COMPANY: Apex Builders, custom homes, renovations, design build and commercial tenant improvements in the Phoenix Valley.',
  ...notes,
  `CONTACT: phone ${contact.phone}, email ${contact.email}, office ${contact.address}, Instagram @${contact.instagram}. Free quotes start with a site walk.`,
  'SERVICES:',
  ...services.map((s) => `- ${s.title}: ${s.text} Includes: ${s.includes.join('; ')}.`),
  'PROCESS:',
  ...steps.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`),
  `SERVICE AREAS: ${cities.join(', ')}.`,
  `PROJECTS: ${allProjects.filter((p) => !p.title.startsWith('[')).map((p) => `${p.title} (${p.scope}, ${p.city})`).join('; ')}.`,
  `VALUES: ${values.map((v) => `${v.title}: ${v.text}`).join(' ')}`,
  'FAQ:',
  ...faqs.map((f) => `Q: ${f.q} A: ${f.a}`),
  'PARTS OF THIS ONE PAGE WEBSITE:',
  ...pages.map((p) => `- ${p.label} (${p.href}): ${p.about}`),
].join('\n');

/* What the assistant is told, with the facts above. Used by the chat in the preview and by server/ask.ts */
export const assistantRules = `You are the assistant on the Apex Builders website, answering for Jason, the owner. Answer the visitor using ONLY the facts below.
Be warm, plain and brief: one to three short sentences, no headings, no lists.
The website is one page. When a part of it helps, link it as [Name](#section), using only the links listed below.
Never invent prices, dates, availability, warranties or anything not in the facts. If you do not know, or the question needs Jason himself (a specific job, scheduling, a site visit), say so plainly and suggest the Text Jason button under your answer, or calling 480.392.1001.
If the question is not about Apex Builders, building or this website, politely steer back.
Do not use em dashes, and do not use hyphens as punctuation.

FACTS:
${brief}`;

/* Small answer set for when no AI is connected: matched by keywords */
export const local = [
  { q: 'Gallery', a: 'Photos of kitchens, bathrooms, living spaces, storage and laundry, exteriors and commercial work are in the [Gallery](#gallery-all). Finished projects are in [Projects](#projects).', k: 'photo photos picture pictures see look gallery images kitchens bathrooms examples' },
  ...faqs.map((f) => ({ q: f.q, a: f.a, k: f.q })),
  { q: 'Services', a: `We build custom homes, do renovations (kitchens, baths, additions, whole home remodels), design build and commercial tenant improvements. See [Services](#services).`, k: 'services offer do you build kitchen bathroom bath remodel addition renovation custom home commercial tenant improvement ti' },
  { q: 'Quote', a: `The quickest way to a quote is the [quote form](#contact) or a call to ${contact.phone}. Every job starts with a site walk and gets a written proposal.`, k: 'quote estimate start contact consultation price free bid' },
  { q: 'Projects', a: 'You can see finished work in [Projects](#projects) and more photos in the [Gallery](#gallery-all).', k: 'projects work portfolio photos pictures gallery examples past' },
  { q: 'Pricing', a: 'Apex quotes every job, so there is no price list. It starts with a site walk, then a written proposal you can check against your budget, then a firm updated quote once the crew and trades have walked the job. [Get a quote](#contact).', k: 'price pricing cost costs how much expensive budget rate rates charge fee', s: 'cost price pricing expensive charge fee' },
  { q: 'Next step', a: 'After you reach out we take the details and book a site walk, confirm the day before, meet you on site and talk through your vision, timing and budget. Then you get a written proposal, a firm quote, a contract, and a schedule with a start date.', k: 'next step process steps how does it work what happens after start begin timeline schedule' },
  { q: 'Story', a: 'Jason grew up in Colorado working with his father and grandfather, moved to Arizona in 2008, built and sold his first construction company in 2021, then started Apex Builders. More in [About](#about).', k: 'story background experience founder history how long years' },
  { q: 'Equipment', a: 'Apex works with heavy and finish equipment, from excavators, skid steers and grading gear to lifts, scaffolding, concrete and tile saws and paint sprayers.', k: 'equipment tools excavator machinery lift scaffold grading excavation', s: 'equipment excavator machinery' },
  { q: 'Commercial', a: 'Yes. Apex does commercial tenant improvements and renovations for business owners, developers and property managers, including shops and offices. See [Services](#services).', k: 'commercial business office shop retail tenant improvement ti developer property manager', s: 'commercial tenant office retail developer' },
  { q: 'Travel', a: `Apex works across the Phoenix Valley, ${cities.length} cities from Scottsdale to Goodyear, and travels 100+ miles for the right project.`, k: 'area areas serve service travel far location city cities where', s: `travel far ${cities.join(' ')}` },
  { q: 'Licensed', a: 'Yes. Apex Builders is licensed, bonded and insured under Arizona ROC #350402.', k: 'license licensed bonded insured insurance roc' },
  { q: 'Instagram', a: 'Follow along on Instagram at @apexbuildersaz, and comment BUILD on a post to set up an appointment.', k: 'instagram social follow ig' },
  { q: 'Careers', a: 'Open roles and how to apply are under [Careers](#careers).', k: 'job jobs hiring career careers work for apply employment' },
  { q: 'Contact', a: `Call or text ${contact.phone} any time, 24/7. Email ${contact.email}, or visit the office at ${contact.address}, open Monday to Friday, 7:00 AM to 5:00 PM.`, k: 'phone call email address office where located location contact hours' },
  { q: 'About', a: 'Apex Builders is run by Jason and has been building in Arizona since 2016. More in [About](#about).', k: 'who owner jason about team history company' },
];

export const navLinks = nav;
