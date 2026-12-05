/* Blog posts. Every claim comes from the Apex onboarding doc (myths, mistakes, how a project goes)
   or from site.ts. No em dashes or hyphens in the copy. cover = a media slot from media.json */
export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  date: string; /* ISO */
  topic: string;
  cover: string;
  coverAlt: string;
  body: { h?: string; p?: string[]; list?: string[] }[];
}

export const posts: Post[] = [
  {
    slug: 'lowest-bid',
    title: 'Why the lowest bid is rarely the best deal',
    excerpt: 'That low number can cost you more than the high one. What cheap bids leave out, and the five things to compare instead.',
    date: '2026-12-04',
    topic: 'Hiring a builder',
    cover: 'blog-lowest-bid',
    coverAlt: 'Fresh drywall in an open room on an Apex job, floors covered for paint',
    body: [
      { p: ['You got three bids. One is a lot lower than the others, and it is tempting. Before you sign anything, read this. In our experience the lowest bid is one of the most expensive mistakes a homeowner can make.'] },
      { h: 'What a low bid can leave out', p: ['An unusually low number usually means something is missing. It can be costs the contractor overlooked, cheaper materials, less experienced labor or steps that get skipped to finish faster. Those gaps tend to come back later as change orders or as repairs.'] },
      { h: 'The work you cannot see matters most', p: ['Some of the most important work in a house sits behind walls, under floors and above ceilings: structure, waterproofing, electrical and plumbing. A project can look beautiful on the surface and still have serious problems underneath. Cutting corners there is never harmless, because those details decide how well the house performs over time.'] },
      { h: 'What to compare instead', list: [
        'A written scope that says exactly what is included',
        'How the builder handles hidden conditions and changes',
        'Who your point of contact is, and how often you will hear from them',
        'Whether the trades walk the job before the price is locked',
        'What happens at the end: walkthrough, punch list and warranty',
      ] },
      { h: 'How we price', p: ['We quote every job in writing. After a site walk you get a detailed proposal to review against your budget, and once our subs and crew have walked the job we send final pricing for approval. It takes a little longer than a number over the phone, and it is a number you can plan around.'] },
    ],
  },
  {
    slug: 'construction-myths',
    title: 'Construction myths that cost homeowners money',
    excerpt: 'Six things homeowners believe about building and remodeling that quietly cost them money, and what is actually true.',
    date: '2026-12-04',
    topic: 'Planning',
    cover: 'blog-myths',
    coverAlt: 'Open ceiling joists after demolition, with a full dumpster in the driveway',
    body: [
      { p: ['Most of these sound sensible. That is exactly what makes them expensive. Here are the beliefs we correct most often on site walks across the Valley.'] },
      { h: 'The original estimate is always the final price', p: ['Hidden conditions, material selections, design changes and issues nobody could see before demolition can all affect the final cost. A good builder tells you about those possibilities up front, so nothing shows up as a surprise.'] },
      { h: 'Projects always take twice as long as promised', p: ['Delays can happen. Proper planning, scheduling, communication and project management make a big difference in keeping a project on track, and when something does slip you should hear it from your builder first, with a plan.'] },
      { h: 'More expensive materials always mean better quality', p: ['Price alone does not decide performance. The right material depends on where it goes, how durable it needs to be, how much upkeep it asks for, the Arizona climate and its long term value.'] },
      { h: 'Permits and inspections are just red tape', p: ['Permits and inspections make sure the work meets building codes and safety standards. Skipping required approvals can create major problems down the road, including when you sell.'] },
      { h: 'Hiring separate trades saves money', p: ['Hiring several trades on your own without coordination often brings scheduling conflicts, miscommunication and finger pointing when something goes wrong. Good project management brings the whole job together under one plan.'] },
      { h: 'A detailed contract is not really needed', p: ['Verbal agreements and vague expectations create misunderstandings. A clear written scope, payment schedule, allowances and expectations protect you and the builder.'] },
    ],
  },
  {
    slug: 'plan-before-you-build',
    title: 'Plan before you build: four mistakes to avoid',
    excerpt: 'Most project stress is locked in before the first day on site. The four planning mistakes we see most, and how to dodge every one.',
    date: '2026-12-04',
    topic: 'Planning',
    cover: 'blog-plan',
    coverAlt: 'New wall framing for a home addition on a concrete slab',
    body: [
      { p: ['Ask anyone who lived through a bad remodel when it went wrong. Usually it was before construction even started. These are the four early mistakes we see most, and they are all avoidable.'] },
      { h: '1. Choosing a builder on price alone', p: ['The cheapest estimate is not always the best value. Low bids can leave out important details, use lower quality materials or lead to unexpected costs. Quality work and transparency are worth paying for.'] },
      { h: '2. Starting without a clear plan', p: ['Beginning without finished plans, selections, a budget and clear expectations leads to costly changes and delays. Preparation is one of the most important parts of a successful project.'] },
      { h: '3. Not setting a realistic budget', p: ['Many people underestimate the true cost of construction or forget to allow for conditions nobody can see yet. Honest budgeting, with room for the unexpected, prevents a lot of unnecessary stress.'] },
      { h: '4. Changing too much once work starts', p: ['Late design changes affect the schedule, material orders, labor and overall cost. Making the big decisions early keeps the project organized and efficient.'] },
      { h: 'Where to start', p: ['Call or text us with what you have in mind. We take down the details, walk the site with you and put the timeline, budget, plans and design on the table from the first meeting.'] },
    ],
  },
  {
    slug: 'how-a-project-goes',
    title: 'How a project goes, from the first call to the final walkthrough',
    excerpt: 'Do not know where to start? Start here. The six steps of every Apex build, and who you talk to at each one.',
    date: '2026-12-04',
    topic: 'Working with Apex',
    cover: 'blog-process',
    coverAlt: 'Finished primary bath with a glass shower, freestanding tub and lit mirrors',
    body: [
      { p: ['People often tell us they do not know where to start. This is how every Apex project runs, whether it is a custom home, a remodel or a commercial space.'] },
      { h: '1. Call or referral', p: ['Tell us about the project. We take down the details and schedule a site walk.'] },
      { h: '2. Walk the site', p: ['We confirm the day before, meet you on site and listen to your vision. Ideas if you want them.'] },
      { h: '3. Budget and design', p: ['Timeline, budget, plans and design, all on the table from the first meeting.'] },
      { h: '4. Proposal for review', p: ['We put together a detailed proposal so you can review it against your budget.'] },
      { h: '5. Pricing locked', p: ['Our subs and crew walk the job so the final quote is accurate. Then we sign the contract.'] },
      { h: '6. Build and hand over', p: ['You get a schedule and a start date, updates the whole way and a final walkthrough.'] },
      { h: 'The job is not finished when the crew leaves', p: ['We finish with a final walkthrough, complete the punch list, hand over the documentation and set clear expectations for warranty and follow up. The job is finished when you are proud of the result and confident in the company you hired.'] },
    ],
  },
];

export const postHref = (p: Post) => `blog-${p.slug}.html`;
export const fmtDate = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
