export interface PortfolioTopicSpec {
  slug: string;
  topic: string;
  metaTitle: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  audience: string;
  problemStatement: string;
  solutionSummary: string;
  stack: string;
  deliverables: [string, string, string];
  step1: { title: string; desc: string };
  step2: { title: string; desc: string };
  step3: { title: string; desc: string };
  faqQuestion: string;
  faqAnswer: string;
  ctaLabel: string;
  ctaHref: string;
  portraitIndex: 0 | 1 | 2 | 3;
}

export const PORTFOLIO_TOPIC_SPECS: PortfolioTopicSpec[] = [
  {
    slug: 'diagnostic-center-lab-report-portal-developer-bangladesh-nabil-rahman',
    topic: 'Diagnostic Center Online Lab Report & Patient Booking Portal Development',
    metaTitle: 'Diagnostic Center Portal Developer in Bangladesh | Nabil Rahman',
    primaryKeyword: 'diagnostic center website developer bangladesh',
    secondaryKeywords: ['online lab report portal bangladesh', 'Nabil Rahman healthcare software'],
    audience: 'diagnostic centers, pathology labs, and private clinics in Barishal and Dhaka',
    problemStatement:
      'Patients still wait hours in crowded reception lines just to collect printed blood test or ultrasound PDFs, while clinic staff lose appointment calls during peak morning shifts.',
    solutionSummary:
      'Nabil Rahman builds fast mobile-first diagnostic portals where patients book test slots, pay deposits, and download password-protected PDF lab reports from home using a phone number or invoice ID.',
    stack: 'Next.js, TypeScript, PostgreSQL, Firebase Auth, and n8n SMS/WhatsApp alerts',
    deliverables: [
      'Instant patient report lookup with secure PDF download and QR verification',
      'Doctor chamber scheduling and automated WhatsApp appointment reminders via n8n',
      'Local SEO landing pages targeting city-specific medical test searches',
    ],
    step1: {
      title: 'Map test catalog & patient report workflow',
      desc: 'Review lab departments, home-sample collection zones, and report privacy rules directly with Nabil Rahman.',
    },
    step2: {
      title: 'Build portal, staff upload desk & WhatsApp alerts',
      desc: 'Lab technicians upload signed report PDFs in one click while patients receive instant notification links.',
    },
    step3: {
      title: 'Launch with Local Google Map & medical SEO',
      desc: 'Publish schema-structured service pages so local families find your diagnostic center first on Google.',
    },
    faqQuestion: 'Can patients download pathology reports safely on mobile phones?',
    faqAnswer:
      'Yes. Nabil Rahman secures report downloads behind OTP or invoice verification over encrypted HTTPS.',
    ctaLabel: 'Build Your Diagnostic Portal with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'edtech-coaching-center-online-exam-app-developer-bangladesh-nabil-rahman',
    topic: 'Coaching Center, LMS & Online MCQ Exam App Development in Bangladesh',
    metaTitle: 'EdTech & Coaching Center App Developer in Bangladesh | Nabil Rahman',
    primaryKeyword: 'edtech app developer bangladesh',
    secondaryKeywords: ['online exam app developer bangladesh', 'coaching center website Nabil Rahman'],
    audience: 'coaching centers, university admission mentors, and skill academies across Bangladesh',
    problemStatement:
      'Sharing recorded class links in secret Facebook groups leads to easy video leaks, manual attendance tracking, and disorganized PDF lecture sheets.',
    solutionSummary:
      'Nabil Rahman engineers branded web and Flutter mobile learning apps featuring timed MCQ exams, instant leaderboards, batch-locked recorded classes, and downloadable PDF notes.',
    stack: 'Flutter, React, Next.js, Node.js, PostgreSQL, and Firebase',
    deliverables: [
      'Timed live & practice MCQ exams with negative marking and instant result sheets',
      'Batch-wise student enrollment, fee reminders, and guardian SMS/WhatsApp alerts',
      'Clean Bengali & English student interface tested on budget Android phones',
    ],
    step1: {
      title: 'Structure courses, batches & exam rules',
      desc: 'Define admission, BCS, HSC, or skill-course modules and enrollment pricing with Nabil Rahman.',
    },
    step2: {
      title: 'Develop web LMS + Android/iOS Flutter app',
      desc: 'Build smooth video playback, PDF note viewers, and automated quiz grading connected to one cloud database.',
    },
    step3: {
      title: 'Automate student onboarding & SEO enrollment',
      desc: 'Connect admission forms with n8n WhatsApp follow-ups and course landing pages ranked on Google.',
    },
    faqQuestion: 'Can students take timed MCQ exams from both web browsers and Android phones?',
    faqAnswer:
      'Yes. Both web and Flutter mobile apps sync answers in real time to prevent duplicate attempts.',
    ctaLabel: 'Launch Your EdTech Platform with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 1,
  },
  {
    slug: 'real-estate-property-listing-website-developer-bangladesh-nabil-rahman',
    topic: 'Real Estate, Land Developer & Apartment Booking Website Development',
    metaTitle: 'Real Estate Website & Map App Developer Bangladesh | Nabil Rahman',
    primaryKeyword: 'real estate website developer bangladesh',
    secondaryKeywords: ['property portal developer dhaka barishal', 'ToLetMap BD developer'],
    audience: 'real estate companies, housing societies, and land developers in Dhaka and Barishal',
    problemStatement:
      'Static PDF brochures sent on Messenger fail to show exact plot availability, interactive neighborhood maps, or installment calculators to serious buyers.',
    solutionSummary:
      'Drawing from his live map-based property platform ToLetMap BD, Nabil Rahman creates interactive real-estate portals with live unit availability, EMI calculators, and instant lead capture.',
    stack: 'Next.js, React, interactive map APIs, PostgreSQL, and n8n CRM routing',
    deliverables: [
      'Interactive project map pins showing nearby schools, hospitals, and highways',
      'Live flat/plot availability table with downloadable floor-plan PDFs',
      'Instant WhatsApp & CRM routing whenever a buyer requests a site visit',
    ],
    step1: {
      title: 'Organize housing projects & buyer filters',
      desc: 'Plan location filters, price brackets, floor plans, and inquiry touchpoints with Nabil Rahman.',
    },
    step2: {
      title: 'Engineer fast map & gallery showcase',
      desc: 'Build crisp mobile photo galleries, EMI estimators, and instant brochure downloads.',
    },
    step3: {
      title: 'Capture high-intent Google & Meta Ad buyers',
      desc: 'Pair fast landing pages with Local SEO and Facebook/Google Ads tracking for site-visit bookings.',
    },
    faqQuestion: 'Has Nabil Rahman built live map-based property platforms before?',
    faqAnswer:
      'Yes—ToLetMap BD (toletmapbd.com) is a live interactive map-based rental and property platform built by Nabil Rahman.',
    ctaLabel: 'Build Your Real Estate Platform',
    ctaHref: '/nabil-rahman#projects',
    portraitIndex: 2,
  },
  {
    slug: 'fashion-and-boutique-direct-ecommerce-storefront-developer-nabil-rahman',
    topic: 'Fashion, Apparel & Boutique Brand Direct E-Commerce Storefront Development',
    metaTitle: 'Fashion & Boutique E-Commerce Developer Bangladesh | Nabil Rahman',
    primaryKeyword: 'fashion ecommerce website developer bangladesh',
    secondaryKeywords: ['clothing brand website developer dhaka', 'Nabil Rahman ecommerce'],
    audience: 'D2C clothing labels, boutique shops, and lifestyle brands scaling Facebook and TikTok sales',
    problemStatement:
      'Managing hundreds of inbox size-and-color messages every night leads to wrong parcel dispatches, high return rates, and exhausted moderators.',
    solutionSummary:
      'Nabil Rahman builds sleek, fast mobile storefronts with size charts, variant stock counters, one-page Cash-on-Delivery checkout, and automated courier booking.',
    stack: 'Next.js, TypeScript, Tailwind CSS, PostgreSQL, and n8n courier webhooks',
    deliverables: [
      'Sub-second mobile lookbooks optimized for Instagram and Facebook in-app browsers',
      'Live size/color inventory tracking that prevents overselling viral items',
      'Automated order confirmation messages and Steadfast/Pathao parcel sync',
    ],
    step1: {
      title: 'Curate brand typography & mobile lookbook layout',
      desc: 'Design a clean editorial storefront matching your clothing aesthetic rather than a cluttered template.',
    },
    step2: {
      title: 'Configure variants, coupons & 1-screen checkout',
      desc: 'Remove login friction so impulse buyers complete orders in under 25 seconds.',
    },
    step3: {
      title: 'Connect Meta CAPI & automated courier tracking',
      desc: 'Track true ROAS on Facebook/TikTok Ads while syncing confirmed orders to your dispatch desk.',
    },
    faqQuestion: 'Will customers be forced to create an account before buying?',
    faqAnswer:
      'No. Guest 1-screen checkout lets shoppers place Cash-on-Delivery or digital payment orders immediately.',
    ctaLabel: 'Launch Your Fashion Storefront',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 3,
  },
  {
    slug: 'pharmacy-medicine-home-delivery-flutter-app-developer-nabil-rahman',
    topic: 'Pharmacy & Medicine Home Delivery Mobile App & Prescription Upload System',
    metaTitle: 'Pharmacy Delivery App Developer in Bangladesh | Nabil Rahman',
    primaryKeyword: 'pharmacy delivery app developer bangladesh',
    secondaryKeywords: ['medicine ecommerce app flutter bangladesh', 'Nabil Rahman Flutter'],
    audience: 'retail pharmacy chains, healthcare startups, and local medical stores',
    problemStatement:
      'Patients struggle to type complex medicine spellings accurately, while pharmacies waste time transcribing blurry prescription photos over chat.',
    solutionSummary:
      'Nabil Rahman develops Flutter Android/iOS apps and web stores featuring 1-tap camera prescription upload, monthly chronic-care refill reminders, and pharmacist verification dashboards.',
    stack: 'Flutter, Kotlin/Swift, Next.js admin panel, Firebase, and PostgreSQL',
    deliverables: [
      'Camera & gallery prescription upload with instant pharmacist quote notification',
      'Recurring monthly refill schedules for diabetes, blood pressure, and cardiac patients',
      'Delivery rider status updates from packing to doorstep handoff',
    ],
    step1: {
      title: 'Design prescription-first customer flow',
      desc: 'Make uploading a doctor’s prescription and selecting delivery area effortless for older family members.',
    },
    step2: {
      title: 'Build pharmacist pricing & inventory panel',
      desc: 'Let staff review prescriptions, confirm generic/brand items, and send total bills in seconds.',
    },
    step3: {
      title: 'Publish on Google Play & optimize local search',
      desc: 'Deploy signed Android/iOS builds and rank for local medicine delivery keywords.',
    },
    faqQuestion: 'Can users upload a photo of a handwritten prescription directly in the app?',
    faqAnswer:
      'Yes. Patients can snap a photo or select one from their gallery and receive an itemized confirmation.',
    ctaLabel: 'Build a Pharmacy App with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'travel-agency-tour-and-visa-booking-website-developer-nabil-rahman',
    topic: 'Travel Agency, Tour Package & Visa Consultancy Website Development',
    metaTitle: 'Travel Agency & Visa Website Developer Bangladesh | Nabil Rahman',
    primaryKeyword: 'travel agency website developer bangladesh',
    secondaryKeywords: ['visa consultancy website dhaka barishal', 'Nabil Rahman web development'],
    audience: 'travel agencies, Hajj & Umrah operators, and student/tourist visa consultants',
    problemStatement:
      'Prospective travelers bounce when package itineraries are buried inside unsearchable social posts with unclear pricing and document checklists.',
    solutionSummary:
      'Nabil Rahman builds trust-focused travel portals displaying day-by-day tour timelines, dynamic package filters, checklist PDFs, and instant WhatsApp inquiry routing.',
    stack: 'Next.js, TypeScript, PostgreSQL, PDF tools integration, and n8n lead CRM',
    deliverables: [
      'Filterable domestic, international, and Umrah packages with clear inclusion badges',
      'Country-wise visa checklist pages engineered for Google search traffic',
      'Automated n8n lead capture routing passport & travel dates to consultants',
    ],
    step1: {
      title: 'Structure package categories & visa checklists',
      desc: 'Organize destinations, departure dates, hotel tiers, and FAQ answers clearly for travelers.',
    },
    step2: {
      title: 'Build fast inquiry & document checklist flows',
      desc: 'Let applicants submit travel preferences cleanly on mobile and trigger instant consultant alerts.',
    },
    step3: {
      title: 'Rank destination guides on Google Search',
      desc: 'Target high-intent visa and tour search phrases with schema-rich SEO landing pages.',
    },
    faqQuestion: 'Can our staff update seasonal package prices and departure dates without coding?',
    faqAnswer:
      'Yes. A simple admin panel lets your travel consultants edit prices, dates, and itineraries anytime.',
    ctaLabel: 'Create Your Travel Website with Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 1,
  },
  {
    slug: 'wholesale-distributor-inventory-and-b2b-billing-software-nabil-rahman',
    topic: 'Wholesale Distributor Inventory, Due Ledger & B2B Billing Web Software',
    metaTitle: 'Inventory & B2B Billing Software Developer Bangladesh | Nabil Rahman',
    primaryKeyword: 'inventory and billing software developer bangladesh',
    secondaryKeywords: ['b2b wholesale software bangladesh', 'Nabil Rahman custom software'],
    audience: 'wholesalers, dealership networks, hardware suppliers, and FMCG distributors',
    problemStatement:
      'Paper khata ledgers and disconnected spreadsheets cause stock mismatches, uncollected dealer dues, and delayed invoice reconciliation across warehouses.',
    solutionSummary:
      'Nabil Rahman builds cloud-accessible B2B inventory and billing software tracking warehouse stock, dealer credit limits, partial payments, and instant printable PDF chalans.',
    stack: 'React, Next.js, Node.js, PostgreSQL, and automated n8n due reminders',
    deliverables: [
      'Real-time multi-godown stock ledger with low-stock threshold alerts',
      'Customer/dealer baki (due) tracking with itemized payment history',
      'One-click printable A4 and POS thermal invoices plus daily profit summaries',
    ],
    step1: {
      title: 'Audit SKU units, cartons & dealer pricing tiers',
      desc: 'Capture real wholesale workflows including cartoon/piece conversions and dealer discounts.',
    },
    step2: {
      title: 'Deploy role-based warehouse & accounts dashboards',
      desc: 'Give owners live financial visibility while restricting staff permissions safely.',
    },
    step3: {
      title: 'Automate WhatsApp due statements & daily reports',
      desc: 'Use n8n to send evening sales digests to the owner and polite invoice reminders to dealers.',
    },
    faqQuestion: 'Can field sales officers take dealer orders from their Android phones?',
    faqAnswer:
      'Yes. Responsive web portals and companion Flutter apps let field reps submit orders live from shops.',
    ctaLabel: 'Build Custom Inventory Software',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 2,
  },
  {
    slug: 'salon-spa-and-home-service-appointment-booking-app-nabil-rahman',
    topic: 'Salon, Grooming & Home-Service Appointment Booking Website & App',
    metaTitle: 'Appointment Booking Website & App Developer BD | Nabil Rahman',
    primaryKeyword: 'appointment booking website developer bangladesh',
    secondaryKeywords: ['salon booking app bangladesh', 'service booking app Nabil Rahman'],
    audience: 'beauty salons, aesthetics clinics, appliance repair teams, and home-cleaning services',
    problemStatement:
      'Double-booked time slots and forgotten customer appointments waste staff hours and frustrate paying clients.',
    solutionSummary:
      'Nabil Rahman creates visual time-slot booking systems where customers choose a service, pick a specialist and hour, and get automated WhatsApp confirmations.',
    stack: 'Next.js, Flutter, PostgreSQL, Google Calendar/n8n sync, and Local SEO',
    deliverables: [
      'Real-time calendar slot availability preventing double bookings',
      'Service duration, add-on pricing, and specialist assignment rules',
      'Automated 2-hour pre-appointment WhatsApp reminders reducing no-shows',
    ],
    step1: {
      title: 'Define service menu, durations & staff shifts',
      desc: 'Structure packages, peak-hour rules, and home-visit service zones cleanly.',
    },
    step2: {
      title: 'Launch 3-tap mobile booking flow',
      desc: 'Let busy customers reserve slots from Instagram or Google Maps in under 30 seconds.',
    },
    step3: {
      title: 'Grow repeat visits with Local SEO & Meta Ads',
      desc: 'Capture local "near me" Google searches and retarget past visitors automatically.',
    },
    faqQuestion: 'Can we collect a small booking advance via mobile payment before confirming a slot?',
    faqAnswer:
      'Yes. Optional booking fee verification can be integrated into the reservation step to prevent fake bookings.',
    ctaLabel: 'Launch Your Booking System with Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 3,
  },
  {
    slug: 'courier-and-parcel-delivery-tracking-portal-developer-nabil-rahman',
    topic: 'Local Courier, Rider Dispatch & Live Parcel Tracking Portal Development',
    metaTitle: 'Courier & Parcel Tracking Software Developer BD | Nabil Rahman',
    primaryKeyword: 'courier software developer bangladesh',
    secondaryKeywords: ['parcel tracking web app bangladesh', 'rider delivery app Nabil Rahman'],
    audience: 'regional delivery startups, merchant fulfillment hubs, and e-commerce fleets',
    problemStatement:
      'Merchants constantly call support asking where their Cash-on-Delivery parcels are, while riders juggle paper manifest sheets.',
    solutionSummary:
      'Nabil Rahman builds merchant booking portals, QR-scanned hub manifests, Flutter rider status apps, and live public tracking pages.',
    stack: 'Next.js, Flutter, Node.js, PostgreSQL, and Redis live status caching',
    deliverables: [
      'Public consignment tracking page with live hub-to-doorstep timeline',
      'Merchant COD payout ledger and automated invoice settlement reports',
      'Lightweight Flutter rider app with OTP delivery confirmation',
    ],
    step1: {
      title: 'Map pickup, hub sorting & COD settlement flow',
      desc: 'Design exact status transitions from merchant pickup to rider delivery and return handling.',
    },
    step2: {
      title: 'Build merchant, admin & rider interfaces',
      desc: 'Unify parcel creation, barcode labels, and rider updates over one PostgreSQL backend.',
    },
    step3: {
      title: 'Enable automated SMS/WhatsApp tracking alerts',
      desc: 'Reduce support calls by sending tracking links automatically at dispatch.',
    },
    faqQuestion: 'Can e-commerce stores connect to the courier system via API?',
    faqAnswer:
      'Yes. Nabil Rahman builds clean REST API endpoints and n8n connectors so merchants push orders automatically.',
    ctaLabel: 'Build Logistics Software with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'hospital-doctor-chamber-appointment-system-barishal-dhaka-nabil-rahman',
    topic: 'Hospital & Doctor Chamber Serial Booking Web App (Barishal & Dhaka)',
    metaTitle: 'Doctor Serial & Hospital Web App Developer BD | Nabil Rahman',
    primaryKeyword: 'doctor appointment website developer bangladesh',
    secondaryKeywords: ['hospital serial app barishal', 'Nabil Rahman medical web app'],
    audience: 'specialist doctors, polyclinics, and hospital networks in Barishal and Dhaka',
    problemStatement:
      'Patients travel hours from rural upazilas only to find a specialist doctor absent or serial queues closed for the day.',
    solutionSummary:
      'Nabil Rahman builds live serial-number booking portals showing real-time chamber schedules, daily serial caps, and instant queue updates.',
    stack: 'React, Next.js, Node.js, PostgreSQL, and automated n8n SMS alerts',
    deliverables: [
      'Department-wise doctor profiles with chamber hours and live serial availability',
      'Assistant desk dashboard to call next serial and mark emergency leaves',
      'Fast 3G-optimized mobile pages accessible for rural patients and families',
    ],
    step1: {
      title: 'Configure doctor chambers & daily serial limits',
      desc: 'Set visiting days, consultation slots, and emergency pause controls.',
    },
    step2: {
      title: 'Deploy patient serial booking & assistant screen',
      desc: 'Issue instant digital serial tokens with estimated visit times.',
    },
    step3: {
      title: 'Publish Bengali/English doctor SEO profiles',
      desc: 'Help patients searching specialist doctors in Barishal or Dhaka book directly on Google.',
    },
    faqQuestion: 'Does the serial system support Bengali language for patients?',
    faqAnswer:
      'Yes. Full Bengali (বাংলা) and English interface support is included with clean Hind Siliguri typography.',
    ctaLabel: 'Create a Doctor Booking Portal',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 1,
  },
  {
    slug: 'ngo-charity-donation-and-volunteer-portal-developer-nabil-rahman',
    topic: 'NGO, Foundation & Charity Donation Portal Development in Bangladesh',
    metaTitle: 'NGO & Charity Donation Website Developer BD | Nabil Rahman',
    primaryKeyword: 'ngo website developer bangladesh',
    secondaryKeywords: ['charity donation portal bangladesh', 'Nabil Rahman web designer'],
    audience: 'humanitarian foundations, youth volunteer organizations, and community charities',
    problemStatement:
      'Donors hesitate to contribute when campaigns lack transparent progress counters, verified project photos, and instant donation receipts.',
    solutionSummary:
      'Nabil Rahman builds transparent, fast-loading charity portals with campaign progress bars, volunteer registration, and automated thank-you receipts.',
    stack: 'Next.js, TypeScript, PostgreSQL, Vercel Blob, and n8n donor receipts',
    deliverables: [
      'Campaign impact pages with live goal trackers and verified photo updates',
      'Volunteer application forms sorted automatically by district and skills',
      'High-speed mobile pages built to convert social media shares cleanly',
    ],
    step1: {
      title: 'Structure impact stories & transparency metrics',
      desc: 'Present completed relief drives, financial clarity, and donor trust badges.',
    },
    step2: {
      title: 'Build fast campaign & volunteer workflows',
      desc: 'Make donating or joining as a district volunteer effortless on any phone.',
    },
    step3: {
      title: 'Maximize organic & social campaign reach',
      desc: 'Optimize OpenGraph sharing cards so Facebook and WhatsApp shares attract higher clicks.',
    },
    faqQuestion: 'Can our foundation publish new emergency relief campaigns anytime?',
    faqAnswer:
      'Yes. Staff can launch new campaign pages, update raised amounts, and post field photos via the admin dashboard.',
    ctaLabel: 'Build Your Foundation Portal',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 2,
  },
  {
    slug: 'law-firm-and-tax-consultancy-lead-website-developer-nabil-rahman',
    topic: 'Law Firm, VAT/Tax Consultancy & Corporate Advisory Website Development',
    metaTitle: 'Law Firm & Tax Consultancy Website Developer BD | Nabil Rahman',
    primaryKeyword: 'law firm website developer bangladesh',
    secondaryKeywords: ['tax consultancy website dhaka', 'corporate website Nabil Rahman'],
    audience: 'advocates, corporate law chambers, CA firms, and company registration advisors',
    problemStatement:
      'Outdated generic websites fail to communicate legal credibility or capture corporate retainer inquiries from Google search.',
    solutionSummary:
      'Nabil Rahman designs authoritative Swiss-editorial advisory websites paired with consultation booking forms and practice-area SEO guides.',
    stack: 'Next.js, TypeScript, Tailwind CSS, Schema.org LegalService markup, and n8n intake',
    deliverables: [
      'Refined typography and calm editorial credibility instead of flashy gimmicks',
      'Practice-area pages targeting RJSC, VAT, trademark, and corporate queries',
      'Encrypted client document intake and consultation scheduling',
    ],
    step1: {
      title: 'Craft authoritative editorial messaging',
      desc: 'Position partner credentials, practice specialties, and clear client process steps.',
    },
    step2: {
      title: 'Engineer fast SEO-structured practice pages',
      desc: 'Build clean URLs and FAQ schema for high-value business legal searches.',
    },
    step3: {
      title: 'Route qualified consultation leads privately',
      desc: 'Deliver client inquiries straight to partner email and WhatsApp without third-party leaks.',
    },
    faqQuestion: 'Can clients book paid initial legal or tax consultations through the site?',
    faqAnswer:
      'Yes. Calendar slot selection and consultation intake forms can be integrated seamlessly.',
    ctaLabel: 'Design an Advisory Website with Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 3,
  },
  {
    slug: 'gym-fitness-club-membership-and-trainer-app-developer-nabil-rahman',
    topic: 'Gym, Fitness Studio Membership Billing & Trainer App Development',
    metaTitle: 'Gym Membership Software & App Developer BD | Nabil Rahman',
    primaryKeyword: 'gym management software developer bangladesh',
    secondaryKeywords: ['fitness studio app bangladesh', 'Nabil Rahman custom software'],
    audience: 'fitness clubs, martial arts academies, and personal training studios',
    problemStatement:
      'Tracking monthly renewals, locker fees, and trainer attendance in notebooks leads to missed renewal revenue every month.',
    solutionSummary:
      'Nabil Rahman builds gym membership portals with QR check-in, automated renewal WhatsApp reminders, and personal training package logs.',
    stack: 'Next.js, Flutter, PostgreSQL, QR check-in, and n8n billing alerts',
    deliverables: [
      'Member QR pass scanning at front desk with instant expiry status',
      'Automated 3-day-before-expiry WhatsApp renewal reminders via n8n',
      'Trainer session tracking and monthly revenue analytics for owners',
    ],
    step1: {
      title: 'Set membership plans, freezes & trainer tiers',
      desc: 'Model monthly, quarterly, and annual fitness plans plus personal coaching add-ons.',
    },
    step2: {
      title: 'Deploy front-desk QR check-in & member portal',
      desc: 'Speed up gym entry while giving owners live active-member counts.',
    },
    step3: {
      title: 'Automate renewals & local gym SEO',
      desc: 'Recover expiring memberships automatically while attracting local Google Maps sign-ups.',
    },
    faqQuestion: 'Does the system send automatic reminders before a gym membership expires?',
    faqAnswer:
      'Yes. Integrated n8n workflows message members automatically 3 days before and on expiry day.',
    ctaLabel: 'Build Gym Software with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'garments-buying-house-b2b-showroom-website-developer-nabil-rahman',
    topic: 'Garments Buying House & Export Manufacturer B2B Showroom Website',
    metaTitle: 'Garments Buying House Website Developer BD | Nabil Rahman',
    primaryKeyword: 'garments buying house website developer bangladesh',
    secondaryKeywords: ['rmg exporter website bangladesh', 'Nabil Rahman web developer'],
    audience: 'RMG buying houses, knitwear exporters, and textile sourcing agents in Bangladesh',
    problemStatement:
      'International apparel buyers in Europe and North America judge factory reliability within seconds of opening a sluggish or broken website.',
    solutionSummary:
      'Nabil Rahman builds crisp, internationally fast B2B showroom websites highlighting compliance certifications, production capacity, fabric catalogs, and RFQ forms.',
    stack: 'Next.js, Edge CDN, compressed lookbook optimization, and CRM lead routing',
    deliverables: [
      'Sub-second global loading across US, UK, EU, and Asian buyer networks',
      'Structured compliance, OEKO-TEX/BSCI badge showcase & factory capacity specs',
      'Private buyer sample-request forms routed straight to merchandising teams',
    ],
    step1: {
      title: 'Organize product lines & factory certifications',
      desc: 'Showcase knit, woven, denim, and sweater capabilities with crisp photography.',
    },
    step2: {
      title: 'Engineer global edge-cached Next.js site',
      desc: 'Guarantee 95+ Lighthouse speed for overseas buyers inspecting catalogs on mobile.',
    },
    step3: {
      title: 'Capture & qualify overseas RFQ inquiries',
      desc: 'Collect MOQ, target FOB, and tech-pack links cleanly into your merchandising inbox.',
    },
    faqQuestion: 'Can international buyers view a password-protected seasonal collection?',
    faqAnswer:
      'Yes. Nabil Rahman can add gated buyer showroom pages accessible only with approved client credentials.',
    ctaLabel: 'Build an Export B2B Website',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 1,
  },
  {
    slug: 'hotel-resort-direct-room-booking-website-developer-nabil-rahman',
    topic: 'Hotel, Eco-Resort & Cottage Direct Room Booking Website Development',
    metaTitle: 'Hotel & Resort Booking Website Developer BD | Nabil Rahman',
    primaryKeyword: 'hotel booking website developer bangladesh',
    secondaryKeywords: ['resort website design bangladesh', 'Kuakata Coxs Bazar resort web developer'],
    audience: 'hotels, Kuakata/Sylhet/Cox’s Bazar resorts, and boutique eco-cottages',
    problemStatement:
      'Online travel OTAs charge 15%–22% commission on every booking while guests who find you on Facebook struggle to see live room dates.',
    solutionSummary:
      'Nabil Rahman creates high-conversion resort websites featuring live room availability calendars, seasonal weekend rates, and commission-free direct reservations.',
    stack: 'Next.js, TypeScript, PostgreSQL, image optimization, and n8n booking alerts',
    deliverables: [
      'Live room-type calendar preventing weekend overbooking',
      'Rich resort gallery optimized to load fast without blurring scenic photos',
      'Direct advance booking flow + Google Travel & Local Map SEO',
    ],
    step1: {
      title: 'Configure room categories & weekend pricing',
      desc: 'Set off-peak, weekend, and Eid holiday tariffs plus couple/family package options.',
    },
    step2: {
      title: 'Launch visual booking engine & admin calendar',
      desc: 'Sync phone bookings and online reservations inside one clean dashboard.',
    },
    step3: {
      title: 'Drive direct bookings via SEO & Facebook/TikTok Ads',
      desc: 'Convert travel reel viewers into commission-free direct room reservations.',
    },
    faqQuestion: 'Can front-desk staff block rooms booked via phone calls instantly?',
    faqAnswer:
      'Yes. Staff can block or release any room date from their phone or reception PC in two clicks.',
    ctaLabel: 'Build Your Direct Resort Booking Site',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 2,
  },
  {
    slug: 'cloud-kitchen-and-tiffin-subscription-app-developer-nabil-rahman',
    topic: 'Cloud Kitchen & Daily Meal Subscription Web & Mobile App Development',
    metaTitle: 'Cloud Kitchen & Meal Subscription App Developer BD | Nabil Rahman',
    primaryKeyword: 'cloud kitchen website developer bangladesh',
    secondaryKeywords: ['tiffin subscription app bangladesh', 'Nabil Rahman restaurant app'],
    audience: 'office lunch tiffin services, healthy meal-prep kitchens, and cloud kitchens',
    problemStatement:
      'Tracking daily meal skips, address changes, and weekly menu choices across hundreds of WhatsApp chats breaks down fast as orders grow.',
    solutionSummary:
      'Nabil Rahman builds meal-subscription apps letting subscribers pick weekly menus, pause individual days before cutoff time, and pay monthly plans seamlessly.',
    stack: 'Flutter, Next.js, Node.js, PostgreSQL, and n8n kitchen prep summaries',
    deliverables: [
      'Subscriber self-service meal pause/skip before daily kitchen cutoff',
      'Automated morning kitchen prep count & rider route sheet generation',
      'Corporate lunch group ordering and wallet balance tracking',
    ],
    step1: {
      title: 'Model subscription plans & cutoff rules',
      desc: 'Define 7-day, 15-day, and 30-day meal packs plus skip-day credit logic.',
    },
    step2: {
      title: 'Build subscriber portal & kitchen prep dashboard',
      desc: 'Eliminate manual spreadsheet counting every morning.',
    },
    step3: {
      title: 'Automate menu announcements & renewals',
      desc: 'Send weekly menu previews and renewal links automatically via n8n.',
    },
    faqQuestion: 'Can subscribers pause lunch for a single day without messaging support?',
    faqAnswer:
      'Yes. Subscribers tap Pause inside their dashboard before your configured cutoff hour and the kitchen count updates automatically.',
    ctaLabel: 'Launch a Meal Subscription Platform',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 3,
  },
  {
    slug: 'car-rental-and-fleet-booking-platform-developer-nabil-rahman',
    topic: 'Car Rental, Ambulance & Inter-City Fleet Booking Website & App',
    metaTitle: 'Car Rental & Fleet Booking Website Developer BD | Nabil Rahman',
    primaryKeyword: 'car rental website developer bangladesh',
    secondaryKeywords: ['rent a car software bangladesh', 'Nabil Rahman web app'],
    audience: 'rent-a-car agencies, corporate fleet providers, and airport transfer operators',
    problemStatement:
      'Customers want instant transparent pricing for Dhaka–Barishal or airport trips without calling five different brokers.',
    solutionSummary:
      'Nabil Rahman builds route-based car booking platforms with vehicle category comparison, instant fare estimates, and driver dispatch tracking.',
    stack: 'React, Next.js, PostgreSQL, Flutter driver app, and WhatsApp n8n alerts',
    deliverables: [
      'Sedan, Noah, HiAce, and luxury SUV fleet comparison with transparent package rules',
      'One-way vs. round-trip fare calculator and instant booking token',
      'Driver assignment alerts and customer trip confirmation messages',
    ],
    step1: {
      title: 'Organize fleet tiers, routes & toll/fuel rules',
      desc: 'Eliminate hidden-charge confusion with clear package cards.',
    },
    step2: {
      title: 'Build instant fare request & dispatch panel',
      desc: 'Let dispatchers assign drivers and track trip confirmations cleanly.',
    },
    step3: {
      title: 'Rank city-to-city rental keywords on Google',
      desc: 'Target high-intent airport transfer and corporate rent-a-car searches.',
    },
    faqQuestion: 'Can customers select hourly vs. out-of-city day packages?',
    faqAnswer:
      'Yes. Separate calculators handle inside-city hourly rentals, airport pickups, and district round-trips.',
    ctaLabel: 'Build Your Fleet Booking Site',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 0,
  },
  {
    slug: 'digital-agency-client-portal-and-automated-reporting-nabil-rahman',
    topic: 'Marketing Agency Client Portal & Automated Weekly Ads Reporting System',
    metaTitle: 'Agency Client Portal & Reporting Software Developer | Nabil Rahman',
    primaryKeyword: 'client portal developer bangladesh',
    secondaryKeywords: ['automated agency reporting n8n', 'Nabil Rahman SaaS'],
    audience: 'digital marketing agencies, creative studios, and SEO service providers',
    problemStatement:
      'Spending every Sunday copying Facebook Ads and Google Analytics numbers into PDF slides wastes senior strategist hours.',
    solutionSummary:
      'Nabil Rahman and his automation team build branded client portals and n8n pipelines that pull ad spend, leads, and SEO rankings into live dashboards automatically.',
    stack: 'Next.js, PostgreSQL, n8n API connectors, and Meta/Google Ads reporting APIs',
    deliverables: [
      'White-label client login showing live ROAS, CPL, and monthly deliverables',
      'Automated Monday-morning WhatsApp/email executive summary reports via n8n',
      'Centralized creative approval & invoice history in one workspace',
    ],
    step1: {
      title: 'Connect ad accounts & KPI metrics',
      desc: 'Choose the exact spend, lead, and conversion metrics clients care about.',
    },
    step2: {
      title: 'Build branded portal & n8n sync pipelines',
      desc: 'Automate nightly metric pulls and PDF report snapshots.',
    },
    step3: {
      title: 'Retain retainers longer with clear ROI proof',
      desc: 'Give clients transparent 24/7 visibility into your campaign impact.',
    },
    faqQuestion: 'Can clients only see their own campaigns inside the portal?',
    faqAnswer:
      'Yes. Strict tenant-scoped authentication ensures each client only views their own metrics and invoices.',
    ctaLabel: 'Build a Client Portal with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 1,
  },
  {
    slug: 'agritech-and-nursery-ecommerce-platform-hhs-hydroponics-nabil-rahman',
    topic: 'Agritech, Nursery & Hydroponics E-Commerce & Grower Guide Platform',
    metaTitle: 'Agritech & Hydroponics Web Developer BD | Nabil Rahman',
    primaryKeyword: 'agritech website developer bangladesh',
    secondaryKeywords: ['hydroponics ecommerce bangladesh', 'HHS Hydroponics developer'],
    audience: 'modern farms, rooftop garden brands, hydroponics suppliers, and plant nurseries',
    problemStatement:
      'First-time rooftop gardeners hesitate to buy hydroponic kits or exotic plants unless they get clear care guides alongside ordering.',
    solutionSummary:
      'Informed by building HHS Hydroponics, Nabil Rahman pairs serene nature-inspired e-commerce design with step-by-step grower tutorials and seasonal kit bundles.',
    stack: 'Next.js, Tailwind CSS, PostgreSQL, and Local SEO content hubs',
    deliverables: [
      'Fresh botanical visual design tailored to garden and sustainability buyers',
      'Starter kit configurators pairing towers, nutrients, and seeds cleanly',
      'Care-guide blog articles driving organic search traffic straight to kit pages',
    ],
    step1: {
      title: 'Craft natural visual language & kit bundles',
      desc: 'Combine calm earthy palettes with clear product comparisons.',
    },
    step2: {
      title: 'Integrate grower FAQs directly on product cards',
      desc: 'Answer sunlight, water, and nutrient questions before checkout.',
    },
    step3: {
      title: 'Rank rooftop farming & nursery guides on Google',
      desc: 'Capture hobbyist and commercial grower traffic organically.',
    },
    faqQuestion: 'Can customers schedule recurring nutrient or seed deliveries?',
    faqAnswer:
      'Yes. Simple reorder reminders via WhatsApp or subscription packs keep growers stocked automatically.',
    ctaLabel: 'Explore Agritech Web Work',
    ctaHref: '/nabil-rahman#projects',
    portraitIndex: 2,
  },
  {
    slug: 'automotive-parts-catalog-and-fitment-search-revvon-nabil-rahman',
    topic: 'Automotive Spare Parts Online Store & Vehicle Model Fitment Search',
    metaTitle: 'Auto Parts E-Commerce & Catalog Developer BD | Nabil Rahman',
    primaryKeyword: 'auto parts ecommerce website developer bangladesh',
    secondaryKeywords: ['spare parts online store bangladesh', 'Revvon Auto Parts Nabil Rahman'],
    audience: 'auto parts importers, bike accessory stores, and vehicle service workshops',
    problemStatement:
      'Car and bike owners abandon spare-parts stores when they cannot tell whether a brake pad, filter, or headlight fits their exact vehicle year and model.',
    solutionSummary:
      'Built on insights from Revvon Auto Parts, Nabil Rahman designs clean SKU catalogs with vehicle make/model/year filtering, OEM part-number search, and workshop bulk pricing.',
    stack: 'Next.js, TypeScript, PostgreSQL indexed search, and Vercel edge caching',
    deliverables: [
      'Fast Make → Model → Year vehicle compatibility filter',
      'Instant SKU / OEM code search across thousands of spare parts',
      'Separate retail checkout and garage/mechanic wholesale price tiers',
    ],
    step1: {
      title: 'Structure vehicle compatibility & SKU taxonomy',
      desc: 'Normalize part numbers, vehicle models, and genuine vs. aftermarket badges.',
    },
    step2: {
      title: 'Optimize indexed database search under 100ms',
      desc: 'Ensure mechanics and car owners find exact parts immediately on mobile.',
    },
    step3: {
      title: 'Automate stock alerts & Google Shopping SEO',
      desc: 'Rank individual part numbers on Google so buyers land straight on the product page.',
    },
    faqQuestion: 'Can workshops order multiple spare parts in one quick bulk sheet?',
    faqAnswer:
      'Yes. A quick-order SKU table lets partner garages add 10+ items to cart in seconds.',
    ctaLabel: 'See Revvon Auto Parts & Portfolio',
    ctaHref: '/nabil-rahman#projects',
    portraitIndex: 3,
  },
  {
    slug: 'multi-vendor-local-marketplace-platform-developer-nabil-rahman',
    topic: 'Multi-Vendor Local Marketplace & Seller Commission Web/App Platform',
    metaTitle: 'Multi-Vendor Marketplace Developer Bangladesh | Nabil Rahman',
    primaryKeyword: 'multi vendor marketplace developer bangladesh',
    secondaryKeywords: ['multi seller ecommerce app flutter', 'Nabil Rahman marketplace'],
    audience: 'niche marketplace founders connecting local shops, artisans, or regional sellers',
    problemStatement:
      'Off-the-shelf marketplace plugins crash under complex split-cart orders, seller commission calculations, and mobile app sync.',
    solutionSummary:
      'Nabil Rahman builds clean multi-vendor marketplaces with isolated seller storefronts, automated commission ledgers, unified buyer checkout, and Flutter mobile apps.',
    stack: 'Next.js, Node.js, PostgreSQL, Flutter, and Redis caching',
    deliverables: [
      'Dedicated seller dashboard for product upload, stock, and payout requests',
      'Automatic platform commission & delivery fee splitting per order',
      'Admin moderation queue ensuring product quality and genuine reviews',
    ],
    step1: {
      title: 'Design buyer cart & seller payout architecture',
      desc: 'Define commission percentages, split shipments, and withdrawal cycles clearly.',
    },
    step2: {
      title: 'Engineer multi-tenant web & Flutter apps',
      desc: 'Keep buyer browsing fast while isolating seller data safely.',
    },
    step3: {
      title: 'Scale vendor onboarding & SEO category hubs',
      desc: 'Index seller stores and category pages cleanly for organic Google traffic.',
    },
    faqQuestion: 'Can buyers purchase items from two different sellers in one checkout?',
    faqAnswer:
      'Yes. The backend cleanly splits a single buyer checkout into sub-orders per vendor for fulfillment.',
    ctaLabel: 'Build Your Marketplace with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'n8n-facebook-lead-ads-to-whatsapp-instant-reply-automation-nabil-rahman',
    topic: 'Automating Facebook Lead Ads to Instant WhatsApp & Google Sheets CRM with n8n',
    metaTitle: 'Facebook Lead Ads to WhatsApp n8n Automation | Nabil Rahman',
    primaryKeyword: 'facebook lead ads whatsapp automation n8n',
    secondaryKeywords: ['n8n crm automation bangladesh', 'Nabil Rahman Maruf n8n'],
    audience: 'real estate, education, clinic, and agency teams running Facebook Lead Ads',
    problemStatement:
      'Downloading CSV leads manually from Meta Ads Manager hours later means 60% of prospects forget they filled out your form or already booked with a competitor.',
    solutionSummary:
      'Nabil Rahman and Software & n8n Lead Maruf connect Meta Lead Ads webhooks directly to n8n—greeting leads on WhatsApp within seconds, logging rows in PostgreSQL/Sheets, and pinging sales reps.',
    stack: 'n8n, Meta Webhooks, WhatsApp API, PostgreSQL, and AI lead qualification',
    deliverables: [
      'Sub-5-second automated WhatsApp welcome message carrying your brochure or booking link',
      'Round-robin sales rep assignment so every lead has a clear owner',
      'Daily evening management digest showing leads vs. closed deals',
    ],
    step1: {
      title: 'Connect Meta Lead Form webhook to self-hosted n8n',
      desc: 'Eliminate manual CSV exports completely with zero per-lead SaaS surcharges.',
    },
    step2: {
      title: 'Enrich, qualify & route to CRM + WhatsApp',
      desc: 'Clean phone formats, tag campaign names, and trigger instant personalized replies.',
    },
    step3: {
      title: 'Add 24-hour follow-up sequence automatically',
      desc: 'Send a polite check-in if a prospect has not replied within one day.',
    },
    faqQuestion: 'Do we have to pay high monthly Zapier task fees for this?',
    faqAnswer:
      'No. Self-hosted n8n runs on an affordable VPS with unlimited workflow steps and full data privacy.',
    ctaLabel: 'Set Up n8n Automation with Nabil',
    ctaHref: '/nabil-rahman#team',
    portraitIndex: 1,
  },
  {
    slug: 'n8n-woocommerce-and-nextjs-order-to-steadfast-courier-automation',
    topic: 'Automated E-Commerce Order Confirmation & Courier Booking Pipeline with n8n',
    metaTitle: 'E-Commerce Courier & WhatsApp Order Automation n8n | Nabil Rahman',
    primaryKeyword: 'ecommerce courier automation n8n bangladesh',
    secondaryKeywords: ['automated order confirmation whatsapp bangladesh', 'n8n Maruf Nabil Rahman'],
    audience: 'growing online shops shipping 30–500+ Cash-on-Delivery parcels daily',
    problemStatement:
      'Copying customer addresses from website orders into courier portals one by one causes typos, late pickups, and high fake-order return rates.',
    solutionSummary:
      'Nabil Rahman’s automation team wires your store directly into n8n to verify phone numbers, trigger automated WhatsApp order confirmation, and create courier consignments automatically.',
    stack: 'n8n, Next.js/WooCommerce webhooks, Courier APIs, and PostgreSQL',
    deliverables: [
      'Instant WhatsApp order confirmation with invoice summary and tracking code',
      'One-click or automatic parcel dispatch to Bangladeshi courier APIs',
      'Failed-delivery alerts notifying support before parcels return',
    ],
    step1: {
      title: 'Trigger n8n webhook on every new store order',
      desc: 'Validate phone numbers, delivery zones, and duplicate submissions instantly.',
    },
    step2: {
      title: 'Send customer confirmation & generate parcel ID',
      desc: 'Push confirmed orders straight into your courier merchant account without retyping.',
    },
    step3: {
      title: 'Sync delivery status back to your order table',
      desc: 'Keep accounting and COD reconciliation accurate automatically.',
    },
    faqQuestion: 'Can n8n flag suspicious duplicate orders before dispatching a courier?',
    faqAnswer:
      'Yes. Pre-dispatch rules check repeat cancellations or duplicate orders in seconds.',
    ctaLabel: 'Automate Store Orders with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 2,
  },
  {
    slug: 'ai-voice-and-banglish-whatsapp-sales-assistant-n8n-gemini-nabil-rahman',
    topic: 'Building a 24/7 Bilingual Bangla/English AI Sales Assistant for Web & WhatsApp',
    metaTitle: 'Bangla & Banglish AI Sales Chatbot Developer | Nabil Rahman',
    primaryKeyword: 'bangla ai chatbot developer bangladesh',
    secondaryKeywords: ['gemini whatsapp bot n8n', 'Nabil Rahman AI automation'],
    audience: 'high-inquiry e-commerce pages, clinics, coaching institutes, and service brands',
    problemStatement:
      'Customers message at 1:00 AM in Banglish asking prices and delivery charges—and buy elsewhere by morning if nobody answers.',
    solutionSummary:
      'Using Google Gemini API and n8n, Nabil Rahman deploys grounded bilingual AI assistants that understand English, বাংলা, and Banglish while escalating complex queries to human staff.',
    stack: '@google/genai (Gemini), n8n, Next.js, PostgreSQL conversation logs',
    deliverables: [
      'Strict catalog grounding so AI only quotes real verified prices and policies',
      'Automatic detection of English, বাংলা, and Romanized Banglish messages',
      'Admin live-chat inbox allowing human staff to take over anytime',
    ],
    step1: {
      title: 'Compile verified product, pricing & FAQ knowledge',
      desc: 'Lock down prompt boundaries so the bot never invents discounts or fake stock.',
    },
    step2: {
      title: 'Connect Gemini API with session memory',
      desc: 'Maintain natural multi-turn conversations across website widgets and WhatsApp.',
    },
    step3: {
      title: 'Monitor transcripts inside one admin inbox',
      desc: 'Let human agents review chats and jump in with one click whenever needed.',
    },
    faqQuestion: 'Does SafeLinkNow use a live production example of this AI chat system?',
    faqAnswer:
      'Yes—you can test SafeLinkNow’s bilingual live AI support widget directly in the bottom-right corner of safelinknow.xyz.',
    ctaLabel: 'Build Your AI Sales Assistant',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 3,
  },
  {
    slug: 'progressive-web-app-pwa-development-for-mobile-conversion-nabil-rahman',
    topic: 'Progressive Web App (PWA) Development — App-Like Speed Without Play Store Friction',
    metaTitle: 'PWA Web App Developer in Bangladesh | Nabil Rahman',
    primaryKeyword: 'progressive web app developer bangladesh',
    secondaryKeywords: ['pwa mobile website bangladesh', 'Nabil Rahman React Next.js'],
    audience: 'retail brands, utility tools, and local service businesses targeting mobile browsers',
    problemStatement:
      'Most first-time mobile visitors refuse to download a 40MB app from an ad click just to browse a menu, use a tool, or place one order.',
    solutionSummary:
      'Nabil Rahman builds installable Next.js PWAs (like SafeLinkNow) that load instantly in Chrome/Safari and let repeat users add an app icon to their home screen in one tap.',
    stack: 'Next.js, Web App Manifest, Service Workers, and Tailwind CSS',
    deliverables: [
      'Zero app-store download barrier from Facebook, TikTok, or Google searches',
      'One-tap "Install App" prompt adding your branded icon to Android/iOS home screens',
      'Fast asset caching for smoother repeat opens on mobile data',
    ],
    step1: {
      title: 'Architect responsive thumb-first navigation',
      desc: 'Design bottom action bars and clean mobile touch targets.',
    },
    step2: {
      title: 'Configure Web Manifest & safe Service Worker',
      desc: 'Pass Chromium installability checks without breaking live API caching.',
    },
    step3: {
      title: 'Pair PWA speed with native apps if needed',
      desc: 'Use PWA for instant customer acquisition and Flutter for power users.',
    },
    faqQuestion: 'Can a PWA actually be installed like an app on Android phones?',
    faqAnswer:
      'Yes. Chrome displays a native Install App prompt and places your icon right in the user’s app drawer.',
    ctaLabel: 'Build a Fast PWA with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'google-business-profile-and-barishal-local-seo-ranking-nabil-rahman',
    topic: 'Local SEO & Google Business Profile Optimization for Barishal & Dhaka Businesses',
    metaTitle: 'Local SEO & Google Map Ranking Services BD | Nabil Rahman & Team',
    primaryKeyword: 'local seo expert barishal dhaka bangladesh',
    secondaryKeywords: ['google business profile optimization bangladesh', 'Nabil Rahman Tonin SEO'],
    audience: 'clinics, restaurants, showrooms, coaching centers, and service offices in Bangladesh',
    problemStatement:
      'Great local businesses stay invisible on Google Maps when their address, schema markup, and local website pages fail to verify authority.',
    solutionSummary:
      'Nabil Rahman and SEO Lead Tonin align Google Business Profiles with geo-structured LocalBusiness JSON-LD, fast landing pages, and city-specific content clusters.',
    stack: 'Schema.org LocalBusiness, Next.js SSR, Google Search Console, and Local Citations',
    deliverables: [
      'Consistent NAP (Name, Address, Phone) signals matching website schema and Maps',
      'Service-area landing pages targeting district and neighborhood search intent',
      'Genuine review generation workflows via SafeLinkNow dynamic QR cards',
    ],
    step1: {
      title: 'Audit Google Business Profile & website NAP signals',
      desc: 'Fix mismatched phone numbers, categories, and missing location schema.',
    },
    step2: {
      title: 'Deploy LocalBusiness & GeoCoordinates JSON-LD',
      desc: 'Verify physical office coordinates and service areas directly in site code.',
    },
    step3: {
      title: 'Collect real customer reviews with QR desk cards',
      desc: 'Place scannable short-link QR stands at reception to build steady 5-star proof.',
    },
    faqQuestion: 'How long does Local SEO take to improve Google Maps visibility?',
    faqAnswer:
      'Fixing technical NAP schema and Google Business categories often lifts impressions within 2–6 weeks.',
    ctaLabel: 'Improve Your Local Google Ranking',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 1,
  },
  {
    slug: 'google-image-seo-and-entity-branding-for-founders-nabil-rahman',
    topic: 'Personal Brand & Founder SEO — Ranking Name, Photos & Knowledge Graph on Google',
    metaTitle: 'Personal Brand & Founder SEO Guide | Nabil Rahman',
    primaryKeyword: 'personal brand seo developer bangladesh',
    secondaryKeywords: ['rank name and photo on google', 'Nabil Rahman IMDb portfolio'],
    audience: 'founders, software engineers, doctors, creators, and consultants building authority',
    problemStatement:
      'When clients or recruiters Google your name, random social profiles or unrelated people rank above your real work and official photos.',
    solutionSummary:
      'Nabil Rahman applies the exact Entity SEO framework powering his own portfolio: canonical profile hubs, verified `sameAs` links (IMDb, GitHub, YouTube, Instagram, Medium), and dedicated Image Sitemaps.',
    stack: 'Person & ProfilePage JSON-LD, ImageObject Sitemaps, llms.txt, and Topical Clusters',
    deliverables: [
      'Unified Person `@id` entity graph connecting portfolio, articles, and social profiles',
      'Dedicated `sitemap-images.xml` with descriptive filenames, titles, and captions',
      'Topical blog cluster internally linking authority posts back to your main profile',
    ],
    step1: {
      title: 'Establish one canonical portfolio hub URL',
      desc: 'Consolidate bio, projects, contact details, and `sameAs` social verification links.',
    },
    step2: {
      title: 'Optimize official portraits for Googlebot-Image',
      desc: 'Use genuine image formats, descriptive filenames, and structured `ImageObject` metadata.',
    },
    step3: {
      title: 'Publish consistent authoritative articles & press pages',
      desc: 'Reinforce your name alongside your core skills across search and AI engines.',
    },
    faqQuestion: 'Why does linking verified profiles like IMDb, GitHub, and YouTube help Google?',
    faqAnswer:
      'Consistent `sameAs` links help search engines confirm all profiles belong to the same real-world person.',
    ctaLabel: 'See Nabil Rahman’s Entity Portfolio',
    ctaHref: '/nabil-rahman',
    portraitIndex: 2,
  },
  {
    slug: 'llm-and-ai-search-geo-optimization-llms-txt-guide-nabil-rahman',
    topic: 'Generative Engine Optimization (GEO): Making ChatGPT, Gemini & Perplexity Cite Your Brand',
    metaTitle: 'AI Search & GEO (llms.txt) Optimization Developer | Nabil Rahman',
    primaryKeyword: 'generative engine optimization bangladesh',
    secondaryKeywords: ['llms.txt developer seo', 'Nabil Rahman GEO SEO'],
    audience: 'SaaS startups, B2B agencies, and service brands adapting to AI-first search',
    problemStatement:
      'Millions of buyers now ask ChatGPT, Gemini, or Perplexity who to hire—yet JavaScript-heavy websites with vague marketing copy get completely ignored by AI crawlers.',
    solutionSummary:
      'Nabil Rahman implements clean `llms.txt` brand manifests, machine-readable FAQ/HowTo schemas, and factual case-study pages so AI answer engines cite your business accurately.',
    stack: 'Next.js SSR, Schema.org `@graph`, `/llms.txt`, and IndexNow',
    deliverables: [
      'Structured `/llms.txt` directory summarizing products, founder, services, and pricing',
      'Fact-dense case study and FAQ blocks easy for retrieval models to quote',
      'Server-rendered HTML ensuring zero reliance on client-side JS for core facts',
    ],
    step1: {
      title: 'Audit how AI assistants currently describe your brand',
      desc: 'Identify missing entity facts, outdated bios, or unlinked projects.',
    },
    step2: {
      title: 'Publish clean `/llms.txt` and connected JSON-LD graphs',
      desc: 'Link your Organization, Person, SoftwareApplication, and FAQ schemas cleanly.',
    },
    step3: {
      title: 'Reinforce facts with topical how-to guides',
      desc: 'Give retrieval engines clear, verifiable documentation about your work.',
    },
    faqQuestion: 'Does `/llms.txt` replace XML sitemaps for Google?',
    faqAnswer:
      'No—they work together: XML sitemaps guide Googlebot/Bingbot indexing, while `llms.txt` gives AI agents a concise markdown overview.',
    ctaLabel: 'Upgrade Your Site for AI Search',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 3,
  },
  {
    slug: 'kotlin-native-android-vs-flutter-cross-platform-guide-nabil-rahman',
    topic: 'Native Kotlin Android vs. Flutter Cross-Platform: Technical Choice for Founders',
    metaTitle: 'Kotlin vs Flutter Mobile App Development Guide | Nabil Rahman',
    primaryKeyword: 'kotlin vs flutter developer bangladesh',
    secondaryKeywords: ['native android app developer bangladesh', 'Nabil Rahman Flutter Kotlin'],
    audience: 'startup founders and product managers budgeting their first mobile app',
    problemStatement:
      'Choosing the wrong mobile framework either doubles your development budget unnecessarily or hits native hardware limitations six months later.',
    solutionSummary:
      'With production experience in Flutter, Kotlin, and Swift, Nabil Rahman gives founders honest architectural guidance matched to budget, animations, and hardware needs.',
    stack: 'Flutter (Dart), Kotlin (Android), Swift (iOS), and Firebase/REST APIs',
    deliverables: [
      'Clear cost-vs-timeline comparison before writing a single line of mobile code',
      'Custom Kotlin/Swift platform channels inside Flutter when native SDKs are needed',
      'Play Store and App Store release compliance from day one',
    ],
    step1: {
      title: 'List hardware, offline & animation requirements',
      desc: 'Check Bluetooth, background GPS, camera filters, or custom payment SDK dependencies.',
    },
    step2: {
      title: 'Pick Flutter for rapid iOS + Android parity or native for deep OS hooks',
      desc: 'Avoid rebuilding identical business logic twice unless truly necessary.',
    },
    step3: {
      title: 'Ship lean MVP & measure real retention',
      desc: 'Release quickly on Google Play and iterate based on real user analytics.',
    },
    faqQuestion: 'Can a Flutter app still call native Kotlin or Swift code if a special SDK is needed?',
    faqAnswer:
      'Yes. Flutter Platform Channels allow calling native Kotlin or Swift APIs seamlessly inside the same app.',
    ctaLabel: 'Consult Nabil on Mobile Architecture',
    ctaHref: '/nabil-rahman#skills',
    portraitIndex: 0,
  },
  {
    slug: 'swift-ios-mobile-app-development-for-startups-bangladesh-nabil-rahman',
    topic: 'Building Smooth iOS Apps with Swift & Flutter for Business Customers',
    metaTitle: 'iOS App Developer (Swift & Flutter) Bangladesh | Nabil Rahman',
    primaryKeyword: 'ios app developer bangladesh',
    secondaryKeywords: ['swift developer bangladesh', 'Nabil Rahman iOS development'],
    audience: 'consumer brands, fintech/service startups, and overseas iOS-first founders',
    problemStatement:
      'Many local agencies build Android-only apps that ignore high-LTV iPhone shoppers in Dhaka, Chittagong, and diaspora communities.',
    solutionSummary:
      'Nabil Rahman builds crisp iOS experiences using Swift and Flutter that follow Apple Human Interface Guidelines, smooth gesture navigation, and fast push notifications.',
    stack: 'Swift, Flutter, APNs Push Notifications, Firebase, and PostgreSQL',
    deliverables: [
      'Fluid iOS typography, safe-area layout, and native swipe navigation',
      'Unified backend serving iPhone, Android, and Web users simultaneously',
      'App Store Connect review checklist preventing common rejection delays',
    ],
    step1: {
      title: 'Align iOS UI guidelines & Apple privacy declarations',
      desc: 'Ensure account deletion, permissions, and data-safety forms meet Apple review rules.',
    },
    step2: {
      title: 'Engineer smooth Swift/Flutter views & push alerts',
      desc: 'Test layouts across iPhone SE, standard iPhone, and Pro Max viewports.',
    },
    step3: {
      title: 'Launch via TestFlight & App Store Connect',
      desc: 'Run real beta tests with your team before public release.',
    },
    faqQuestion: 'Why do iOS apps often get rejected on first App Store review?',
    faqAnswer:
      'Common reasons include missing in-app account deletion, vague permission prompts, or broken demo credentials—all prevented upfront in Nabil Rahman’s checklist.',
    ctaLabel: 'Build Your iOS & Android App',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 1,
  },
  {
    slug: 'python-fastapi-and-media-processing-backend-developer-nabil-rahman',
    topic: 'Python, FastAPI & Automated File/Media Processing Microservices',
    metaTitle: 'Python & FastAPI Backend Microservice Developer | Nabil Rahman',
    primaryKeyword: 'python backend developer bangladesh',
    secondaryKeywords: ['fastapi developer bangladesh', 'Nabil Rahman Python microservices'],
    audience: 'AI tools, document automation SaaS, and media-processing platforms',
    problemStatement:
      'Heavy PDF manipulation, video transcoding, and data scraping freeze standard Node.js web threads if not isolated properly.',
    solutionSummary:
      'Nabil Rahman pairs fast Next.js frontends with dedicated Python microservices (as used in SafeLinkNow’s PDF & video pipelines) for reliable, auto-purging background processing.',
    stack: 'Python, FastAPI, Docker, FFmpeg, Next.js API proxies, and Cloud Containers',
    deliverables: [
      'Isolated worker endpoints that never block main website page speed',
      'Automatic temporary-file cleanup timers protecting user document privacy',
      'Clean Next.js rewrite proxies hiding internal microservice hosts safely',
    ],
    step1: {
      title: 'Separate lightweight UI requests from heavy compute tasks',
      desc: 'Keep user-facing pages instant on edge servers while routing heavy jobs to Python workers.',
    },
    step2: {
      title: 'Add strict file-size limits, MIME validation & auto-cleanup',
      desc: 'Prevent disk bloat and protect sensitive uploaded documents.',
    },
    step3: {
      title: 'Connect graceful retries & health monitoring',
      desc: 'Ensure cold starts and spikes recover smoothly without losing user jobs.',
    },
    faqQuestion: 'Why pair Next.js with Python instead of using only one language?',
    faqAnswer:
      'Next.js excels at fast SEO UI and edge routing, while Python dominates PDF, media, AI, and data processing libraries.',
    ctaLabel: 'Architect a Python + Next.js System',
    ctaHref: '/nabil-rahman#skills',
    portraitIndex: 2,
  },
  {
    slug: 'supabase-row-level-security-and-postgres-hardening-nabil-rahman',
    topic: 'Securing Supabase, Neon PostgreSQL & API Routes Against Unauthorized Edits',
    metaTitle: 'PostgreSQL & Supabase Security Hardening | Nabil Rahman',
    primaryKeyword: 'supabase security developer bangladesh',
    secondaryKeywords: ['postgresql api security developer', 'Nabil Rahman full stack security'],
    audience: 'founders launching SaaS apps, link tools, or client portals with Postgres/Supabase',
    problemStatement:
      'Exposing public Supabase anon keys without strict Row-Level Security (RLS) or letting unauthenticated API routes modify records opens critical data vulnerabilities.',
    solutionSummary:
      'Nabil Rahman audits and hardens API routes, HMAC challenge tokens, parameterized SQL queries, and strict session ownership checks before production launch.',
    stack: 'PostgreSQL, Neon, Supabase RLS, TypeScript Zod validation, and HMAC auth',
    deliverables: [
      'Owner-scoped authorization on every update, toggle, and delete endpoint',
      'Strict Zod schema validation and safe redirect URL sanitization',
      'Rate-limiting and cryptographic session cookies preventing privilege escalation',
    ],
    step1: {
      title: 'Audit every API route for missing ownership checks',
      desc: 'Verify no unauthenticated request can alter or disable another user’s records.',
    },
    step2: {
      title: 'Lock down database tables with RLS & parameterized SQL',
      desc: 'Keep `SUPABASE_SERVICE_ROLE_KEY` strictly server-side and enforce least-privilege policies.',
    },
    step3: {
      title: 'Add security headers & automated input sanitization',
      desc: 'Enforce `X-Frame-Options`, `nosniff`, and HTTPS-only checks across all routes.',
    },
    faqQuestion: 'Should `SUPABASE_SERVICE_ROLE_KEY` ever be used in frontend client code?',
    faqAnswer:
      'Never. Service role keys must stay strictly on server routes, while public client access should be guarded by strict RLS policies.',
    ctaLabel: 'Request a Security & Code Review',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 3,
  },
  {
    slug: 'google-oauth-and-otp-authentication-system-developer-nabil-rahman',
    topic: 'Implementing Passwordless OTP, Google Sign-In & Guest-to-User Sync in Web Apps',
    metaTitle: 'Google OAuth & OTP Auth Developer Bangladesh | Nabil Rahman',
    primaryKeyword: 'google login and otp developer nextjs',
    secondaryKeywords: ['guest mode account sync developer', 'Nabil Rahman auth architecture'],
    audience: 'SaaS and utility platforms wanting high signup conversion without annoying barriers',
    problemStatement:
      'Forcing visitors to fill out a 6-field registration form before testing your tool kills 80% of sign-ups on mobile.',
    solutionSummary:
      'Inspired by SafeLinkNow’s Guest-to-Account flow, Nabil Rahman builds instant Guest Mode experiences backed by 1-click Google OAuth and email OTP verification that syncs local history seamlessly.',
    stack: 'Next.js, Google OAuth 2.0, Email OTP, HTTP-only signed cookies, and Postgres',
    deliverables: [
      'Try-before-signup Guest Mode boosting first-visit product engagement',
      'One-click Google Sign-In plus email OTP passwordless fallback',
      'Automatic merging of guest-created items once the user signs in',
    ],
    step1: {
      title: 'Let visitors experience core value in Guest Mode first',
      desc: 'Store temporary guest tokens safely in the browser with clear sync prompts.',
    },
    step2: {
      title: 'Integrate verified Google OAuth & OTP verification',
      desc: 'Eliminate forgotten-password drop-offs with clean sign-in flows.',
    },
    step3: {
      title: 'Migrate guest records seamlessly upon login',
      desc: 'Claim guest links or drafts into the authenticated user account automatically.',
    },
    faqQuestion: 'Can users sign up with both Google and regular email OTP?',
    faqAnswer:
      'Yes. Supporting both gives desktop and mobile visitors a frictionless way to sync data across devices.',
    ctaLabel: 'Build Seamless Auth with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'vercel-edge-and-upstash-redis-high-traffic-scaling-nabil-rahman',
    topic: 'Scaling Web Apps for Viral Traffic Spikes Using Vercel Edge & Upstash Redis',
    metaTitle: 'Vercel Edge & Redis Scaling Developer | Nabil Rahman',
    primaryKeyword: 'vercel nextjs performance scaling developer',
    secondaryKeywords: ['upstash redis nextjs developer', 'Nabil Rahman cloud architecture'],
    audience: 'viral tools, flash-sale stores, and high-click link gateways',
    problemStatement:
      'A sudden TikTok or Facebook viral post can send 50,000 visitors in an hour—crashing slow VPS servers or hitting database connection limits.',
    solutionSummary:
      'Nabil Rahman combines Vercel serverless auto-scaling, Upstash Redis sub-10ms read caching, and Neon serverless Postgres so traffic spikes stay smooth without paying for idle servers.',
    stack: 'Vercel Edge, Next.js ISR, Upstash Redis, and Neon Serverless Postgres',
    deliverables: [
      'Millisecond Redis hot-key caching protecting primary SQL databases',
      'Incremental Static Regeneration (ISR) keeping pages fast during high load',
      'Zero-downtime Git deployments with automatic rollback safety',
    ],
    step1: {
      title: 'Identify read-heavy hot paths like redirects & catalogs',
      desc: 'Serve frequent lookups from in-memory Redis before touching Postgres.',
    },
    step2: {
      title: 'Apply smart `s-maxage` & `stale-while-revalidate` headers',
      desc: 'Let global CDN nodes serve millions of impressions effortlessly.',
    },
    step3: {
      title: 'Monitor latency & database connection pooling',
      desc: 'Keep response times stable even during festival sales or viral campaigns.',
    },
    faqQuestion: 'Is serverless hosting expensive for new startups?',
    faqAnswer:
      'No. Serverless tiers scale down when traffic is quiet and scale up automatically during campaigns, keeping early-stage costs minimal.',
    ctaLabel: 'Scale Your Cloud Stack with Nabil',
    ctaHref: '/nabil-rahman#skills',
    portraitIndex: 1,
  },
  {
    slug: 'qr-code-restaurant-menu-and-table-ordering-system-nabil-rahman',
    topic: 'Contactless QR Code Restaurant Menu & Table Ordering Web System',
    metaTitle: 'QR Code Restaurant Menu & Ordering System BD | Nabil Rahman',
    primaryKeyword: 'qr code restaurant menu system bangladesh',
    secondaryKeywords: ['table ordering website restaurant bangladesh', 'Nabil Rahman restaurant app'],
    audience: 'cafes, burger joints, rooftops, and family restaurants across Bangladesh',
    problemStatement:
      'Reprinting paper menus every time ingredient prices change costs money and slows down waiters during busy Friday nights.',
    solutionSummary:
      'Nabil Rahman builds instant mobile QR menus with category photos, live item availability toggles, and optional table-side kitchen ordering.',
    stack: 'Next.js, QR Code generator, PostgreSQL, and real-time kitchen alerts',
    deliverables: [
      'Instant-load mobile menu opened straight from table QR stickers',
      'One-tap out-of-stock toggle so waiters never apologize for unavailable dishes',
      'Permanent editable QR codes—update prices anytime without reprinting stickers',
    ],
    step1: {
      title: 'Organize menu sections, combos & add-ons',
      desc: 'Showcase chef specials and crisp dish photos cleanly on small mobile screens.',
    },
    step2: {
      title: 'Generate table-wise QR codes for every seat',
      desc: 'Track which table placed an order or requested the bill instantly.',
    },
    step3: {
      title: 'Capture repeat takeaway orders via packaging QR',
      desc: 'Include a discount QR card inside delivery bags to convert app buyers into direct regulars.',
    },
    faqQuestion: 'Do diners have to download an app to scan the table QR menu?',
    faqAnswer:
      'No. Scanning with any phone camera opens the fast web menu immediately inside their browser.',
    ctaLabel: 'Launch a QR Menu System with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 2,
  },
  {
    slug: 'cake-and-bakery-custom-pre-order-website-developer-nabil-rahman',
    topic: 'Homemade Bakery & Custom Cake Pre-Order Website Design (Real Business Insight)',
    metaTitle: 'Cake & Bakery Ordering Website Developer BD | Nabil Rahman',
    primaryKeyword: 'bakery website developer bangladesh',
    secondaryKeywords: ['custom cake order website bangladesh', 'Nabil Rahman bakery app'],
    audience: 'homemade cake studios, artisan bakeries, and dessert shops',
    problemStatement:
      'Taking custom birthday cake orders in chat leads to forgotten flavors, missed delivery dates, and endless back-and-forth on weight and inscription text.',
    solutionSummary:
      'Backed by real operational experience with Sparking Homemade Cake and Bakery in Jatrabari, Dhaka, Nabil Rahman builds structured cake pre-order forms with flavor/weight selectors, theme photo uploads, and delivery-slot caps.',
    stack: 'Next.js, PostgreSQL, image upload storage, and WhatsApp n8n alerts',
    deliverables: [
      'Custom cake configurator (pound weight, sponge flavor, cream, message on cake)',
      'Reference design photo upload & delivery date/time slot selection',
      'Daily baking calendar showing bakers exactly what needs decorating tomorrow',
    ],
    step1: {
      title: 'Standardize flavors, weights & advance lead times',
      desc: 'Block same-day slots automatically for multi-tier custom fondant cakes.',
    },
    step2: {
      title: 'Collect reference photos & advance deposit cleanly',
      desc: 'Store every detail in one order card instead of scrolling buried chat threads.',
    },
    step3: {
      title: 'Automate pickup/delivery reminders',
      desc: 'Notify bakers and customers smoothly on delivery morning.',
    },
    faqQuestion: 'Does Nabil Rahman have real-world bakery business experience too?',
    faqAnswer:
      'Yes—alongside 7+ years of software development, Nabil Rahman runs Sparking Homemade Cake and Bakery in Jatrabari, Dhaka.',
    ctaLabel: 'Build Your Bakery Ordering Site',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 3,
  },
  {
    slug: 'multi-language-bengali-english-website-development-nabil-rahman',
    topic: 'Building Clean Bilingual বাংলা & English Websites & Tools for Bangladeshi Audiences',
    metaTitle: 'Bilingual Bangla & English Web Developer | Nabil Rahman',
    primaryKeyword: 'bangla english bilingual website developer',
    secondaryKeywords: ['bengali website design hind siliguri', 'Nabil Rahman web design'],
    audience: 'Bangladeshi portals, fintech tools, SaaS utilities, and public services',
    problemStatement:
      'English-only tools alienate millions of local mobile users, while poorly coded Bangla fonts look cramped and misaligned.',
    solutionSummary:
      'Nabil Rahman pairs `Inter` and `Hind Siliguri` webfont optimization with instant EN/বাংলা state switching (seen across SafeLinkNow’s PDF Converter and AI Support) for crystal-clear bilingual UX.',
    stack: 'Next.js, Google Fonts Hind Siliguri + Inter, TypeScript locale dictionaries',
    deliverables: [
      'Zero-reload instant EN / বাংলা toggle remembered per visitor',
      'Crisp Bengali typography without broken conjunct characters',
      'Bilingual SEO metadata and structured FAQ sections',
    ],
    step1: {
      title: 'Write natural conversational Bengali—not robotic translations',
      desc: 'Craft everyday Bangla labels users immediately understand.',
    },
    step2: {
      title: 'Preload Hind Siliguri & Inter with `display: swap`',
      desc: 'Maintain 95+ Lighthouse speed even with multi-script fonts.',
    },
    step3: {
      title: 'Support bilingual search queries cleanly',
      desc: 'Capture both English and Bangla/Banglish searches effectively.',
    },
    faqQuestion: 'Can visitors switch between English and বাংলা without losing their form progress?',
    faqAnswer:
      'Yes. State-based locale switching updates interface text instantly without reloading the page.',
    ctaLabel: 'Design a Bilingual Platform with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'tiktok-ads-creative-testing-and-landing-page-funnel-nabil-rahman',
    topic: 'TikTok Ads + High-Speed Mobile Landing Pages for E-Commerce & Apps in BD',
    metaTitle: 'TikTok Ads & Landing Page Funnel Developer BD | Nabil Rahman',
    primaryKeyword: 'tiktok ads specialist bangladesh',
    secondaryKeywords: ['tiktok ads landing page developer', 'Nabil Rahman Tonin Ads'],
    audience: 'consumer gadgets, fashion brands, cosmetics, and mobile app founders',
    problemStatement:
      'TikTok sends cheap mobile clicks, but slow generic websites kill conversion before the offer loads inside TikTok’s in-app browser.',
    solutionSummary:
      'Nabil Rahman and Ads Specialist Tonin pair scroll-stopping short video hooks (using tools like SafeLinkNow AI Clipper) with sub-second mobile landing pages and TikTok Pixel events.',
    stack: 'TikTok Ads Manager, TikTok Pixel/Events API, Next.js fast landing pages',
    deliverables: [
      'Ultra-lightweight landing pages built specifically for TikTok’s in-app browser',
      'Server/client conversion event tracking for Add-to-Cart and Purchase',
      'Rapid A/B creative hook testing to find winning ad angles',
    ],
    step1: {
      title: 'Hook viewers in the first 2 seconds with vertical video',
      desc: 'Pair bold Bengali/English captions with clear product demonstration.',
    },
    step2: {
      title: 'Send clicks to a fast 1-page offer + COD checkout',
      desc: 'Eliminate multi-page cart friction so mobile buyers order immediately.',
    },
    step3: {
      title: 'Scale winning creatives with clean Pixel feedback',
      desc: 'Cut losing ads early and double down on high-ROAS campaigns.',
    },
    faqQuestion: 'Does Nabil Rahman’s team manage both landing page coding and TikTok Ads?',
    faqAnswer:
      'Yes. Having developers and paid-ads specialists on one core team eliminates broken pixels and slow funnels.',
    ctaLabel: 'Launch a TikTok Ads Funnel with Nabil',
    ctaHref: '/nabil-rahman#team',
    portraitIndex: 1,
  },
  {
    slug: 'google-search-and-youtube-ads-high-intent-lead-generation-nabil-rahman',
    topic: 'Google Search & YouTube Ads Strategy for High-Ticket B2B & Local Services',
    metaTitle: 'Google Search & YouTube Ads Specialist BD | Nabil Rahman Team',
    primaryKeyword: 'google ads expert bangladesh',
    secondaryKeywords: ['google search ads service barishal dhaka', 'Nabil Rahman paid ads'],
    audience: 'clinics, real estate firms, software buyers, travel agencies, and B2B suppliers',
    problemStatement:
      'Social feeds interrupt people who are not actively looking to buy—leading to tire-kicker messages instead of serious buyers.',
    solutionSummary:
      'Nabil Rahman and Paid Ads Lead Tonin capture active searchers on Google Search and YouTube using tight negative-keyword lists, dedicated landing pages, and phone/WhatsApp conversion tracking.',
    stack: 'Google Ads, GA4, Google Tag Manager, Next.js landing pages, and Call tracking',
    deliverables: [
      'High-intent exact & phrase match search campaigns cutting wasted clicks',
      'Dedicated service landing pages matching searcher keywords 1-to-1',
      'Tracked phone, WhatsApp, and form conversions tied back to real sales',
    ],
    step1: {
      title: 'Target buyer-intent search terms with negative filters',
      desc: 'Exclude free-seekers and irrelevant cities to protect daily ad budget.',
    },
    step2: {
      title: 'Match ad copy directly to fast landing page headlines',
      desc: 'Boost Google Quality Score to lower your cost per click.',
    },
    step3: {
      title: 'Measure true lead quality with CRM sync',
      desc: 'Optimize campaigns around booked appointments rather than raw clicks.',
    },
    faqQuestion: 'Should a local service business start with Google Ads or SEO?',
    faqAnswer:
      'Using Google Search Ads for immediate leads while building Technical SEO for free long-term traffic works best together.',
    ctaLabel: 'Start Google Ads with Nabil’s Team',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 2,
  },
  {
    slug: 'twitter-x-ads-and-global-saas-launch-marketing-nabil-rahman',
    topic: 'Using Twitter/X Ads & Product Launches to Acquire Global SaaS & AI Users',
    metaTitle: 'Twitter/X Ads & SaaS Launch Specialist | Nabil Rahman Team',
    primaryKeyword: 'twitter x ads marketing specialist',
    secondaryKeywords: ['saas launch marketing developer', 'Nabil Rahman growth marketing'],
    audience: 'SaaS founders, AI web tools, crypto/fintech products, and global creator platforms',
    problemStatement:
      'Launching a great web tool globally without targeted distribution leaves your product invisible outside local circles.',
    solutionSummary:
      'Combining full-stack product engineering with Twitter/X Ads, Reddit/Product-Hunt positioning, and IndexNow SEO, Nabil Rahman’s team helps SaaS tools attract international early adopters.',
    stack: 'X Ads, OpenGraph rich cards, Next.js analytics, and international SEO',
    deliverables: [
      'Sharp demo-first landing pages built for global tech & creator audiences',
      'Targeted X/Twitter follower & keyword campaigns driving trial sign-ups',
      'Custom funnel analytics separating real users from automated crawlers',
    ],
    step1: {
      title: 'Craft a 30-second product demo & clear value hook',
      desc: 'Show the tool solving a painful task immediately above the fold.',
    },
    step2: {
      title: 'Ensure crisp Twitter Summary Large Image cards',
      desc: 'Make every shared link stand out cleanly in global feeds.',
    },
    step3: {
      title: 'Retarget visitors & convert Guest Mode users',
      desc: 'Turn viral traffic into long-term registered SaaS accounts.',
    },
    faqQuestion: 'Does Nabil Rahman’s team run Twitter/X Ads alongside Facebook and Google Ads?',
    faqAnswer:
      'Yes. All four major ad channels—Facebook, Google, TikTok, and Twitter/X Ads—are part of the core team’s growth stack.',
    ctaLabel: 'Plan Your SaaS Launch with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 3,
  },
  {
    slug: 'converting-wordpress-sites-to-custom-nextjs-for-speed-nabil-rahman',
    topic: 'Migrating Slow Plugin-Heavy WordPress Sites to Custom Next.js Without Losing SEO',
    metaTitle: 'WordPress to Next.js Migration Developer BD | Nabil Rahman',
    primaryKeyword: 'migrate wordpress to nextjs developer',
    secondaryKeywords: ['replace slow wordpress website', 'Nabil Rahman Next.js SEO'],
    audience: 'business owners frustrated by hacked WordPress plugins, slow speeds, and 40/100 mobile scores',
    problemStatement:
      'Old WordPress themes loaded with 25 plugins require constant patching, suffer malware injections, and fail Core Web Vitals on mobile.',
    solutionSummary:
      'Nabil Rahman safely migrates content, URL slugs, 301 redirects, and metadata into a rock-solid custom Next.js application scoring 95+ on Lighthouse with zero plugin bloat.',
    stack: 'Next.js App Router, TypeScript, Tailwind CSS, Vercel, and 301 Redirect Maps',
    deliverables: [
      'Complete URL parity and 301 redirects preserving all existing Google rankings',
      'Upgrade from 5-second WordPress loads to sub-second edge-cached pages',
      'Zero plugin vulnerabilities or surprise PHP theme conflicts',
    ],
    step1: {
      title: 'Export all indexed URLs, titles & meta descriptions',
      desc: 'Audit Google Search Console top pages so zero organic traffic is dropped.',
    },
    step2: {
      title: 'Rebuild templates cleanly in React & Next.js',
      desc: 'Keep a simple headless or database editor for updating blog posts and services.',
    },
    step3: {
      title: 'Submit updated XML sitemaps & monitor Search Console',
      desc: 'Watch Core Web Vitals pass cleanly across mobile devices.',
    },
    faqQuestion: 'Will my Google rankings drop if I move from WordPress to Next.js?',
    faqAnswer:
      'When URLs, canonicals, and 301 redirects are preserved properly, faster Next.js speeds usually improve rankings.',
    ctaLabel: 'Migrate Your Slow Site to Next.js',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 0,
  },
  {
    slug: 'barishal-business-digitalization-websites-apps-automation-nabil-rahman',
    topic: 'Digitalizing Businesses in Barishal Division: Websites, Apps & Automated Systems',
    metaTitle: 'Software & Website Developer in Barishal Division | Nabil Rahman',
    primaryKeyword: 'software company and developer barishal',
    secondaryKeywords: ['barishal web app developer', 'Nabil Rahman Choumatha Barishal'],
    audience: 'growing businesses across Barishal Sadar, Patuakhali, Bhola, Jhalokati, and Pirojpur',
    problemStatement:
      'Many southern Bangladesh businesses used to hire unreliable distant agencies just to get a modern website or inventory system built.',
    solutionSummary:
      'Located right at New Circular Road, Heart Foundation, Choumatha, Barishal Sadar, Nabil Rahman brings senior full-stack engineering, mobile apps, n8n automation, and SEO locally to Barishal.',
    stack: 'React, Next.js, Flutter, Node.js, PostgreSQL, n8n, and Local SEO',
    deliverables: [
      'Direct local consultation in Barishal Sadar backed by 7+ years experience',
      'Production-grade web apps, POS/inventory portals, and Android/iOS apps',
      'Long-term local support without communication barriers',
    ],
    step1: {
      title: 'Meet or call Nabil Rahman directly in Barishal Sadar',
      desc: 'Discuss your clinic, showroom, institute, or shop goals clearly.',
    },
    step2: {
      title: 'Review live staging previews on your own phone',
      desc: 'Verify every Bengali/English screen before final launch.',
    },
    step3: {
      title: 'Grow customers across Barishal & nationwide',
      desc: 'Combine Local SEO and targeted ads to expand regional sales.',
    },
    faqQuestion: 'Where is Nabil Rahman’s office area in Barishal?',
    faqAnswer:
      'New Circular Road, Heart Foundation, Choumatha, Barishal Sadar, Barishal, Bangladesh (+880 1634-102999).',
    ctaLabel: 'Connect with Nabil in Barishal',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 1,
  },
  {
    slug: 'dhaka-startup-mvp-development-partner-nafizur-and-nabil-rahman',
    topic: 'Fast 3-Week Startup MVP Development for Dhaka & International Founders',
    metaTitle: 'Startup MVP Web & App Developer Dhaka & BD | Nabil Rahman',
    primaryKeyword: 'startup mvp developer bangladesh',
    secondaryKeywords: ['hire full stack mvp team dhaka', 'Nabil Rahman Nafizur Rahman'],
    audience: 'early-stage founders validating SaaS, marketplace, or consumer app ideas',
    problemStatement:
      'Spending 6 months over-engineering features before getting a single paying user drains startup runway fast.',
    solutionSummary:
      'With Nabil Rahman leading architecture and Dhaka-based All-Rounder Specialist Nafizur Rahman supporting full-stack delivery, founders launch lean, investor-ready MVPs in weeks.',
    stack: 'Next.js, Flutter, Firebase/Supabase, PostgreSQL, and Vercel/Cloud',
    deliverables: [
      'Core user workflow shipped fast for real market testing and pilot revenue',
      'Scalable database architecture ready to expand without a full rewrite',
      'Built-in analytics and feedback capture from day one',
    ],
    step1: {
      title: 'Cut non-essential features down to the core value loop',
      desc: 'Focus 100% on the primary action users will pay for.',
    },
    step2: {
      title: 'Ship weekly milestone builds via live cloud URLs',
      desc: 'Test real interactions with early customers immediately.',
    },
    step3: {
      title: 'Iterate quickly with user analytics & automation',
      desc: 'Double down on what drives retention and revenue.',
    },
    faqQuestion: 'Can our Dhaka-based team coordinate easily with Nabil Rahman’s team?',
    faqAnswer:
      'Yes! Core all-rounder specialist Nafizur Rahman is based in Jatrabari, Dhaka, complementing Nabil Rahman’s Barishal Sadar engineering hub.',
    ctaLabel: 'Launch Your Startup MVP',
    ctaHref: '/nabil-rahman#team',
    portraitIndex: 2,
  },
  {
    slug: 'venomts-software-portal-ux-and-fast-download-architecture-nabil-rahman',
    topic: 'Building Clean, Trustworthy Software & Utility Download Portals (VenomTS Case Study)',
    metaTitle: 'Software Download Portal Web Design Case Study | Nabil Rahman',
    primaryKeyword: 'software portal website developer',
    secondaryKeywords: ['VenomTS developer Nabil Rahman', 'clean utility website UX'],
    audience: 'PC utility distributors, SaaS tool directories, and digital download platforms',
    problemStatement:
      'Most software download sites lose user trust immediately by hiding real download buttons behind deceptive banner ads.',
    solutionSummary:
      'When building VenomTS (`venomts.online`), Nabil Rahman prioritized crystal-clear categorization, smooth navigation, and honest one-click access—earning a 5.0-star client review.',
    stack: 'Modern responsive HTML/React, fast asset caching, and structured SEO metadata',
    deliverables: [
      'Zero-confusion software cards with version, compatibility, and clean download flow',
      'Fast search and category filtering working smoothly on desktop and mobile',
      'Clean structured markup helping utility pages index safely on Google',
    ],
    step1: {
      title: 'Organize software categories by user task',
      desc: 'Make essential tools discoverable in two clicks.',
    },
    step2: {
      title: 'Eliminate deceptive UI clutter',
      desc: 'Build immediate visitor confidence through clean spacing and honest buttons.',
    },
    step3: {
      title: 'Optimize page speed & search snippets',
      desc: 'Help users find exact software pages safely via Google search.',
    },
    faqQuestion: 'What did the VenomTS client say about Nabil Rahman’s work?',
    faqAnswer:
      'The client rated the project 5.0 stars, praising how clean, understandable, and smooth the portal runs.',
    ctaLabel: 'View VenomTS & Live Portfolio',
    ctaHref: '/nabil-rahman#projects',
    portraitIndex: 3,
  },
  {
    slug: 'building-privacy-first-online-pdf-suite-without-watermarks-nabil-rahman',
    topic: 'How Nabil Rahman Engineered a 7-in-1 Privacy-First Online PDF Converter Suite',
    metaTitle: 'Online PDF SaaS Architecture Case Study | Built by Nabil Rahman',
    primaryKeyword: 'online pdf converter developer',
    secondaryKeywords: ['SafeLinkNow PDF suite Nabil Rahman', 'document SaaS developer'],
    audience: 'founders and developers interested in document SaaS tools and SafeLinkNow’s engineering',
    problemStatement:
      'Most PDF websites slap watermarks on student resumes or force paid subscriptions right after uploading a sensitive NID or bank file.',
    solutionSummary:
      'Nabil Rahman built SafeLinkNow’s 7-in-1 PDF suite (`/pdf-converter`) with Next.js + Python backend processing, bilingual EN/বাংলা support, and strict 15-minute auto-deletion.',
    stack: 'Next.js, TypeScript, Python PDF engine, HTTPS streaming, and Cron auto-purge',
    deliverables: [
      '7 dedicated SEO tool routes (Compress, Merge, Split, JPG-to-PDF, PDF-to-JPG, Protect, Unlock)',
      'Zero watermarks and strict 15-minute automatic temporary file removal',
      'Bilingual Bengali & English UI serving both local and global visitors',
    ],
    step1: {
      title: 'Build dedicated landing pages per PDF intent',
      desc: 'Target specific searches like "compress PDF under 100KB" cleanly.',
    },
    step2: {
      title: 'Process files asynchronously with strict cleanup',
      desc: 'Ensure zero user documents linger on servers.',
    },
    step3: {
      title: 'Keep mobile upload & download frictionless',
      desc: 'Support Android/iOS Safari gallery and file pickers seamlessly.',
    },
    faqQuestion: 'Can Nabil Rahman build custom document or PDF automation portals for enterprises?',
    faqAnswer:
      'Yes. Custom invoice generators, PDF certificate signers, and document portals can be tailored to any company workflow.',
    ctaLabel: 'Explore SafeLinkNow PDF & Portfolio',
    ctaHref: '/nabil-rahman',
    portraitIndex: 0,
  },
  {
    slug: 'ai-video-clipping-and-subtitle-rendering-architecture-nabil-rahman',
    topic: 'Engineering an AI Video Clipper & Kinetic Bengali Subtitle Studio with Gemini AI',
    metaTitle: 'AI Video Editor & Gemini Multimodal Developer | Nabil Rahman',
    primaryKeyword: 'ai video SaaS developer bangladesh',
    secondaryKeywords: ['gemini video analysis developer', 'SafeLinkNow AI clipper Nabil Rahman'],
    audience: 'SaaS startups building AI media, creator tools, or automated video workflows',
    problemStatement:
      'International AI video tools break Bengali Unicode subtitles and require heavy cloud GPU bills for simple crop-and-caption workflows.',
    solutionSummary:
      'Nabil Rahman engineered SafeLinkNow’s AI Video Clipper (`/video-clipper`) combining Gemini AI hook detection, multi-aspect canvas framing, and Bengali/English animated captions.',
    stack: '@google/genai (Gemini), Next.js Canvas/Media APIs, FFmpeg/Python pipelines',
    deliverables: [
      'AI prompt-guided hook detection returning exact start/end clip timestamps',
      'Interactive 9:16, 4:5, 1:1, and 16:9 speaker pan/crop studio',
      'Word-by-word kinetic subtitles supporting both English and বাংলা script',
    ],
    step1: {
      title: 'Analyze transcripts & multimodal hooks with Gemini AI',
      desc: 'Rank viral moments and draft ready-to-post titles and hashtags.',
    },
    step2: {
      title: 'Render smooth mobile-friendly framing & caption previews',
      desc: 'Let creators drag framing and tweak subtitle lines interactively.',
    },
    step3: {
      title: 'Export crisp 1080p vertical MP4 clips cleanly',
      desc: 'Deliver watermark-free creator exports right in the browser.',
    },
    faqQuestion: 'Can Nabil Rahman integrate Gemini AI video or audio analysis into custom apps?',
    faqAnswer:
      'Yes. Production experience with `@google/genai` covers text, audio, document, and video workflows.',
    ctaLabel: 'Hire Nabil for AI Web Products',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 1,
  },
  {
    slug: 'secure-admin-dashboard-and-real-time-analytics-architecture-nabil-rahman',
    topic: 'Building Real-Time Traffic Analytics & Anti-Bot Admin Dashboards in Next.js',
    metaTitle: 'Admin Dashboard & Analytics Developer BD | Nabil Rahman',
    primaryKeyword: 'custom admin dashboard developer',
    secondaryKeywords: ['traffic analytics dashboard nextjs', 'Nabil Rahman full stack'],
    audience: 'SaaS owners and digital businesses wanting private, accurate analytics',
    problemStatement:
      'Third-party analytics scripts get blocked by ad-blockers and mix automated scraper pings with real customer visits.',
    solutionSummary:
      'Nabil Rahman builds custom server-side analytics dashboards (like SafeLinkNow’s admin panel) tracking device splits, country distribution, traffic sources, and tool conversions accurately.',
    stack: 'Next.js Route Handlers, PostgreSQL time-series queries, Cookie/HMAC auth',
    deliverables: [
      'Hourly 24h and daily 30d traffic charts computed directly from PostgreSQL',
      'Bot/crawler filtering separating genuine human visits from preview bots',
      'Owner-IP protection and `noindex` admin security headers',
    ],
    step1: {
      title: 'Log lightweight server events without slowing UX',
      desc: 'Filter known bots via User-Agent rules before counting visits.',
    },
    step2: {
      title: 'Aggregate hourly & 30-day KPIs cleanly',
      desc: 'Surface top-performing tools, pages, and referral channels in one view.',
    },
    step3: {
      title: 'Protect admin endpoints with strict session checks',
      desc: 'Enforce HTTP-only cookies, `no-store` cache headers, and rate limits.',
    },
    faqQuestion: 'Can custom dashboards also track individual sales staff or branch metrics?',
    faqAnswer:
      'Yes. Role-based dashboards can filter metrics by branch, manager, or sales channel.',
    ctaLabel: 'Build Your Custom Admin Dashboard',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 2,
  },
  {
    slug: 'n8n-automated-google-sheets-and-invoice-pdf-workflow-nabil-rahman',
    topic: 'Auto-Generating Branded PDF Invoices & WhatsApp Receipts from Form Submissions via n8n',
    metaTitle: 'Automated PDF Invoice & n8n Workflow Developer | Nabil Rahman',
    primaryKeyword: 'automated pdf invoice n8n bangladesh',
    secondaryKeywords: ['n8n invoice automation developer', 'Nabil Rahman Maruf automation'],
    audience: 'freelance agencies, training institutes, clinics, and B2B suppliers',
    problemStatement:
      'Creating Word/Canva invoices manually after every payment wastes admin time and causes invoice numbering mistakes.',
    solutionSummary:
      'Nabil Rahman and Software & n8n Lead Maruf build automated pipelines that generate sequential PDF invoices and send them instantly to clients via email and WhatsApp.',
    stack: 'n8n, HTML-to-PDF rendering, PostgreSQL sequence numbers, and WhatsApp/SMTP',
    deliverables: [
      'Consistent branded PDF receipts generated in under 3 seconds',
      'Automatic sequential invoice IDs synced into accounting sheets/Postgres',
      'Instant delivery to customer email and WhatsApp with zero manual clicks',
    ],
    step1: {
      title: 'Design one clean HTML invoice template with brand colors',
      desc: 'Include itemized totals, tax/discount fields, and payment status badges.',
    },
    step2: {
      title: 'Trigger n8n on order confirmation or payment receipt',
      desc: 'Compile the PDF automatically and archive a copy in cloud storage.',
    },
    step3: {
      title: 'Dispatch via email & WhatsApp automatically',
      desc: 'Improve client professionalism while saving hours every week.',
    },
    faqQuestion: 'Can Bangla customer names and addresses appear properly on automated PDFs?',
    faqAnswer:
      'Yes. Using Unicode-ready Hind Siliguri templates ensures crisp Bengali and English invoices.',
    ctaLabel: 'Automate Invoices with Nabil’s Team',
    ctaHref: '/nabil-rahman#team',
    portraitIndex: 3,
  },
  {
    slug: 'how-to-choose-between-custom-code-and-no-code-for-business-nabil-rahman',
    topic: 'Custom Code (Next.js/Flutter) vs. No-Code Builders: Honest Advice for Growing Brands',
    metaTitle: 'Custom Code vs No-Code Guide for Businesses | Nabil Rahman',
    primaryKeyword: 'custom website vs wordpress shopify bangladesh',
    secondaryKeywords: ['when to hire custom web developer', 'Nabil Rahman software advice'],
    audience: 'founders deciding between WordPress/Shopify/Wix vs. custom React/Next.js/Flutter builds',
    problemStatement:
      'Buying expensive monthly SaaS add-ons to force a template into custom business logic often costs more than building clean custom software.',
    solutionSummary:
      'With 7+ years shipping both lean MVPs and custom platforms, Nabil Rahman helps business owners pick the smartest path—combining custom core apps with n8n automation where it saves money.',
    stack: 'Next.js, React, Flutter, n8n, PostgreSQL, and Cloud Infrastructure',
    deliverables: [
      'Unbiased architecture advice focused on 2-year total cost of ownership',
      'Zero recurring per-plugin or per-seat SaaS traps for custom workflows',
      'Clean source code ownership and scalable API foundations',
    ],
    step1: {
      title: 'List any unique pricing, booking, or multi-role rules',
      desc: 'If templates require 10+ workarounds, custom code will be faster and cleaner.',
    },
    step2: {
      title: 'Compare 24-month SaaS fees against custom build cost',
      desc: 'Avoid paying endless monthly USD subscriptions for basic business logic.',
    },
    step3: {
      title: 'Launch fast with modern frameworks & n8n glue',
      desc: 'Pair custom frontend/backend with n8n integrations for maximum agility.',
    },
    faqQuestion: 'Can Nabil Rahman integrate custom tools into an existing business domain?',
    faqAnswer:
      'Yes. Custom web portals or tools can live cleanly on your main domain or subdomain (such as `app.yourdomain.com`).',
    ctaLabel: 'Get Honest Tech Advice from Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 0,
  },
  {
    slug: 'school-and-madrasa-management-portal-developer-bangladesh-nabil-rahman',
    topic: 'School, College & Madrasa Online Admission, Result & Fee Portal Development',
    metaTitle: 'School & Madrasa Management Web App Developer BD | Nabil Rahman',
    primaryKeyword: 'school management software developer bangladesh',
    secondaryKeywords: ['online admission and result portal bangladesh', 'Nabil Rahman web developer'],
    audience: 'schools, colleges, and madrasas across Barishal and Bangladesh',
    problemStatement:
      'Publishing exam results on notice boards and chasing monthly tuition slips manually creates heavy administrative stress for teachers and parents.',
    solutionSummary:
      'Nabil Rahman creates clean bilingual school portals where guardians check attendance, download mark sheets, and receive automated fee/notice alerts cleanly on mobile.',
    stack: 'Next.js, PostgreSQL, PDF Marksheet Generator, and n8n Guardian Alerts',
    deliverables: [
      'Online admission application forms with photo & birth-certificate PDF upload',
      'Roll-number exam result lookup with printable PDF marksheets',
      'Notice board, holiday calendar, and monthly fee tracking dashboard',
    ],
    step1: {
      title: 'Organize class, section & exam grading rules',
      desc: 'Support GPA/grade calculations cleanly across school and madrasa curricula.',
    },
    step2: {
      title: 'Give teachers simple spreadsheet-style mark entry',
      desc: 'Generate class merit lists and PDF report cards automatically.',
    },
    step3: {
      title: 'Publish official Bengali/English institute website',
      desc: 'Make notices, teacher directories, and admissions accessible to every parent.',
    },
    faqQuestion: 'Can parents check exam results easily from basic smartphones?',
    faqAnswer:
      'Yes. Lightweight mobile pages let guardians view and download result sheets in seconds.',
    ctaLabel: 'Build an Education Portal with Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 1,
  },
  {
    slug: 'electronics-and-gadget-store-warranty-tracking-ecommerce-nabil-rahman',
    topic: 'Electronics & Gadget Store Website with Serial/IMEI Warranty Verification',
    metaTitle: 'Gadget & Electronics E-Commerce Developer BD | Nabil Rahman',
    primaryKeyword: 'electronics ecommerce website developer bangladesh',
    secondaryKeywords: ['warranty check portal gadget store', 'Nabil Rahman ecommerce'],
    audience: 'smartphone shops, PC hardware stores, and gadget importers in Bangladesh',
    problemStatement:
      'Paper warranty cards get lost within months, causing disputes at service counters and slowing down customer trust on online gadget orders.',
    solutionSummary:
      'Nabil Rahman builds high-speed electronics storefronts paired with digital serial/IMEI warranty lookup, EMI comparison tables, and instant courier dispatch.',
    stack: 'Next.js, TypeScript, PostgreSQL, and automated PDF warranty cards',
    deliverables: [
      'Spec comparison tables and variant/color selectors for tech buyers',
      'Public warranty checker using phone number or invoice/serial number',
      'Fast product SEO pages ranking specific gadget model searches on Google',
    ],
    step1: {
      title: 'Structure specs, official vs. store warranty badges',
      desc: 'Build buyer confidence upfront with transparent warranty terms.',
    },
    step2: {
      title: 'Log serial/IMEI numbers cleanly during dispatch',
      desc: 'Issue automatic digital warranty receipts tied to each invoice.',
    },
    step3: {
      title: 'Capture Google searches for specific gadget models',
      desc: 'Use Product Schema markup to show price and availability in search snippets.',
    },
    faqQuestion: 'Can customers verify remaining warranty days online themselves?',
    faqAnswer:
      'Yes. A lightweight warranty lookup page lets buyers check purchase date and remaining coverage anytime.',
    ctaLabel: 'Build a Gadget Store with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 2,
  },
  {
    slug: 'interior-design-and-architecture-portfolio-website-nabil-rahman',
    topic: 'Interior Design, Construction & Architecture Showcase Website Development',
    metaTitle: 'Interior Design & Architecture Website Developer BD | Nabil Rahman',
    primaryKeyword: 'interior design website developer bangladesh',
    secondaryKeywords: ['architecture portfolio website dhaka', 'Nabil Rahman Swiss editorial design'],
    audience: 'interior studios, architectural firms, and civil construction contractors',
    problemStatement:
      'Heavy unoptimized portfolio websites load blank white screens over mobile data—losing high-net-worth renovation clients before photos even appear.',
    solutionSummary:
      'Combining Swiss-editorial typography with next-gen image optimization, Nabil Rahman builds luxurious yet sub-second interior design portfolios that convert inquiry calls.',
    stack: 'Next.js Image optimization, Swiss Editorial CSS, Schema markup, and WhatsApp intake',
    deliverables: [
      'Crisp before-and-after project case studies loading smoothly on mobile',
      'Square-foot package estimator & consultation booking form',
      'Local SEO targeting residential and commercial interior keywords',
    ],
    step1: {
      title: 'Curate high-impact project photography & layouts',
      desc: 'Compress gallery photos cleanly without losing lighting or texture detail.',
    },
    step2: {
      title: 'Present clear per-sq-ft package scopes & process',
      desc: 'Pre-qualify serious clients before initial site visits.',
    },
    step3: {
      title: 'Showcase completed Dhaka/Barishal projects on Google',
      desc: 'Rank project case studies for local interior search queries.',
    },
    faqQuestion: 'Will lots of high-res interior photos make the website slow?',
    faqAnswer:
      'Not when engineered properly with lazy loading, responsive `srcset` sizing, and modern WebP/AVIF compression.',
    ctaLabel: 'Build an Editorial Showcase with Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 3,
  },
  {
    slug: 'dental-and-eye-clinic-appointment-plus-seo-website-nabil-rahman',
    topic: 'Dental & Eye Care Clinic Website + Patient Recall Automation System',
    metaTitle: 'Dental & Eye Clinic Website Developer BD | Nabil Rahman',
    primaryKeyword: 'dental clinic website developer bangladesh',
    secondaryKeywords: ['eye clinic appointment website', 'Nabil Rahman healthcare web'],
    audience: 'dental practices, eye care centers, and physiotherapy clinics',
    problemStatement:
      'Patients often forget 6-month dental scaling or follow-up checkups, leaving treatment chairs empty on weekday mornings.',
    solutionSummary:
      'Nabil Rahman builds welcoming clinic websites featuring doctor credentials, transparent procedure FAQs, online booking, and n8n 6-month checkup reminders.',
    stack: 'Next.js, PostgreSQL, n8n patient recall automation, and Local SEO',
    deliverables: [
      'Procedure guide pages answering patient pain, recovery, and safety questions',
      'Easy mobile slot reservation routed straight to clinic reception',
      'Automated 6-month dental/eye checkup WhatsApp reminders',
    ],
    step1: {
      title: 'Highlight doctor degrees, hygiene standards & clinic location',
      desc: 'Build immediate patient reassurance with clean portrait photography and map directions.',
    },
    step2: {
      title: 'Simplify appointment booking to 3 fields',
      desc: 'Let patients choose preferred day, morning/evening slot, and service.',
    },
    step3: {
      title: 'Automate follow-up care & Google Maps reviews',
      desc: 'Turn satisfied patients into steady organic referrals.',
    },
    faqQuestion: 'Can clinics manage multiple dentists or branches in one booking calendar?',
    faqAnswer:
      'Yes. Patients pick their branch and preferred specialist cleanly in the first step.',
    ctaLabel: 'Grow Your Clinic Online with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'youtube-creators-and-podcasters-link-hub-plus-media-kit-nabil-rahman',
    topic: 'Custom Creator Media Kit, Sponsor Portfolio & Trackable Link Hub Development',
    metaTitle: 'Creator Media Kit & Bio Link Website Developer | Nabil Rahman',
    primaryKeyword: 'creator portfolio website developer',
    secondaryKeywords: ['custom link in bio website developer', 'Nabil Rahman creator tools'],
    audience: 'YouTubers, podcasters, educators, and brand influencers pitching sponsors',
    problemStatement:
      'Generic link-tree pages look identical for everyone, show third-party branding, and fail to impress serious corporate sponsors.',
    solutionSummary:
      'Nabil Rahman builds fast, custom-domain creator hubs showcasing live audience stats, sponsor case studies, trackable bio links, and direct brand booking forms.',
    stack: 'Next.js, custom link tracking, Media Kit PDF export, and Telegram/Email alerts',
    deliverables: [
      'Branded custom-domain bio hub with zero third-party link-tree logos',
      'Sponsor-ready media kit section with embedded reels and audience demographics',
      'Bot-filtered click analytics showing sponsors real traffic proof',
    ],
    step1: {
      title: 'Structure sponsor packages & audience highlights',
      desc: 'Present channel reach, past collaborations, and contact options professionally.',
    },
    step2: {
      title: 'Connect trackable short links & dynamic QR codes',
      desc: 'Update pinned offers anytime without breaking video descriptions.',
    },
    step3: {
      title: 'Route brand inquiries straight to your phone',
      desc: 'Get instant Telegram or email alerts whenever a sponsor submits the booking form.',
    },
    faqQuestion: 'Is a custom creator website better for SEO than a generic bio-link profile?',
    faqAnswer:
      'Yes. A custom domain with proper Schema markup builds long-term search authority in your own name.',
    ctaLabel: 'Build Your Creator Hub with Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 1,
  },
  {
    slug: 'freelancer-and-consultant-high-converting-portfolio-design-nabil-rahman',
    topic: 'What Makes a Developer or Consultant Portfolio Actually Convert Clients (Swiss Editorial Approach)',
    metaTitle: 'High-Converting Portfolio Design Principles | Nabil Rahman',
    primaryKeyword: 'developer portfolio website design guide',
    secondaryKeywords: ['swiss editorial portfolio design', 'Nabil Rahman portfolio UI'],
    audience: 'developers, designers, photographers, and independent consultants',
    problemStatement:
      'Heavy glowing 3D gimmicks and fake loading spinners frustrate busy clients who simply want to verify your real work and contact you fast.',
    solutionSummary:
      'Nabil Rahman redesigned his own portfolio (`/nabil-rahman`) around calm Swiss-editorial readability—proving how clean typography, real project reviews, and 1-tap WhatsApp contact win client trust.',
    stack: 'Semantic HTML/CSS, Inter + Hind Siliguri typography, JSON-LD Person Schema',
    deliverables: [
      'Clear 5-second above-the-fold positioning: who you are, where, and what you build',
      'Live clickable project links paired with genuine client ratings and quotes',
      'Direct low-friction Contact Form + WhatsApp/Email channels',
    ],
    step1: {
      title: 'Lead with proof and clarity instead of flashy animations',
      desc: 'Show years of experience, live links, and client outcomes immediately.',
    },
    step2: {
      title: 'Structure semantic HTML & Person JSON-LD for Google',
      desc: 'Help search engines rank your name directly on page 1.',
    },
    step3: {
      title: 'Connect portfolio contact forms to instant phone alerts',
      desc: 'Respond to new client leads within minutes via Telegram or email.',
    },
    faqQuestion: 'Why did Nabil Rahman choose a calm Warm Ivory editorial design for his portfolio?',
    faqAnswer:
      'Calm, human-crafted typography loads fast, feels trustworthy to business owners, and puts live project proof front and center.',
    ctaLabel: 'Inspect Nabil Rahman’s Live Portfolio',
    ctaHref: '/nabil-rahman',
    portraitIndex: 2,
  },
  {
    slug: 'building-telegram-bot-alerts-for-website-contact-forms-nabil-rahman',
    topic: 'Connecting Website Contact Forms Directly to Instant Telegram & WhatsApp Alerts',
    metaTitle: 'Website Contact Form to Telegram & WhatsApp Alerts | Nabil Rahman',
    primaryKeyword: 'website contact form telegram alert nextjs',
    secondaryKeywords: ['instant lead notification developer', 'Nabil Rahman portfolio backend'],
    audience: 'business owners who miss email inquiries buried in Promotions or Spam folders',
    problemStatement:
      'Important client inquiries sent to Gmail often go unseen for hours—while clients move on to another vendor who replied in 5 minutes.',
    solutionSummary:
      'Nabil Rahman wires custom Next.js API routes (just like `/api/portfolio-contact` on his own portfolio) to deliver formatted HTML lead alerts straight to Telegram and WhatsApp in under a second.',
    stack: 'Next.js Route Handlers, Telegram Bot API, n8n, and HTML-escaped validation',
    deliverables: [
      'Instant push alert on your phone the second a visitor submits your form',
      'Zero lost leads to email spam filters or third-party form-builder paywalls',
      'Clean input sanitization preventing HTML/script injection',
    ],
    step1: {
      title: 'Create a dedicated Next.js POST endpoint',
      desc: 'Validate name, email, and message cleanly with strict length caps.',
    },
    step2: {
      title: 'Store bot tokens safely in server environment variables',
      desc: 'Never expose Telegram or WhatsApp API keys inside client-side JavaScript.',
    },
    step3: {
      title: 'Format clean reply-ready alert cards',
      desc: 'Include visitor email, message, and source page URL in every notification.',
    },
    faqQuestion: 'Can I still keep a `mailto:` backup alongside an automated Telegram/WhatsApp form?',
    faqAnswer:
      'Yes! Pairing instant API delivery with a direct email link ensures visitors always have a reliable way to reach you.',
    ctaLabel: 'Add Instant Lead Alerts to Your Site',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 3,
  },
  {
    slug: 'saas-subscription-billing-and-feature-gating-architecture-nabil-rahman',
    topic: 'Engineering Clean SaaS User Plans, Usage Quotas & Payment Webhooks',
    metaTitle: 'SaaS Billing & Subscription Developer BD | Nabil Rahman',
    primaryKeyword: 'saas subscription developer bangladesh',
    secondaryKeywords: ['feature gating user roles nextjs', 'Nabil Rahman SaaS architecture'],
    audience: 'SaaS startups moving from free beta tools to recurring paid plans',
    problemStatement:
      'Hardcoding plan checks across dozens of frontend files creates security leaks and messy billing edge cases.',
    solutionSummary:
      'Nabil Rahman designs clean server-enforced entitlement tables, Redis/Postgres quota counters, and idempotent payment webhook handlers.',
    stack: 'Next.js, TypeScript, PostgreSQL, Stripe/Local Gateways, and Redis quotas',
    deliverables: [
      'Centralized server-side plan entitlements preventing client-side bypasses',
      'Idempotent webhook processing handling renewals, upgrades, and cancellations cleanly',
      'Self-serve billing history and printable PDF receipts for subscribers',
    ],
    step1: {
      title: 'Define clear Free vs. Pro limits in one typed config',
      desc: 'Keep feature gates predictable and easy to adjust as pricing evolves.',
    },
    step2: {
      title: 'Verify payment webhooks cryptographically on server',
      desc: 'Never trust client redirect URLs alone to unlock paid accounts.',
    },
    step3: {
      title: 'Track monthly usage quotas cleanly',
      desc: 'Show clear upgrade prompts right when users need extra capacity.',
    },
    faqQuestion: 'Can Bangladeshi SaaS platforms accept both local MFS/cards and international cards?',
    faqAnswer:
      'Yes. Local gateway integrations alongside international Stripe/Paddle flows can be structured cleanly in one billing layer.',
    ctaLabel: 'Architect Your SaaS with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'automated-daily-seo-blog-and-sitemap-system-case-study-nabil-rahman',
    topic: 'How Nabil Rahman Built an Automated Daily SEO Blog & Dynamic Sitemap Engine in Next.js',
    metaTitle: 'Automated Daily SEO Blog & Sitemap Engine | Nabil Rahman',
    primaryKeyword: 'automated seo blog system nextjs',
    secondaryKeywords: ['dynamic sitemap indexnow nextjs', 'Nabil Rahman SEO engineering'],
    audience: 'founders and SEO teams scaling organic search traffic steadily over months',
    problemStatement:
      'Dumping 50 articles on day one looks unnatural to crawlers and leaves a site stagnant for months, while forgetting to update sitemaps delays indexing.',
    solutionSummary:
      'Nabil Rahman engineered SafeLinkNow’s multi-month drip-publishing system: date-gated static & Postgres/Gemini articles, dynamic XML + Image Sitemaps, and daily Vercel Cron + IndexNow pings.',
    stack: 'Next.js ISR, Dynamic Route XML Sitemaps, Vercel Cron, IndexNow API, and Gemini AI',
    deliverables: [
      'Exact 1-post-per-day automated release schedule boosting crawl frequency',
      'Dynamic `sitemap-pages.xml` and `sitemap-images.xml` auto-including each new post',
      'Automated daily Bing/IndexNow notification without manual Search Console work',
    ],
    step1: {
      title: 'Schedule evergreen & brand-authority clusters by publish date',
      desc: 'Ensure future posts stay hidden until 00:00 UTC of their scheduled date.',
    },
    step2: {
      title: 'Generate XML & Image Sitemaps dynamically from live posts',
      desc: 'Update `<lastmod>` timestamps automatically as each daily article unlocks.',
    },
    step3: {
      title: 'Trigger daily ISR revalidation & IndexNow ping via Cron',
      desc: 'Keep homepage featured guides, blog index, and search engines synced automatically.',
    },
    faqQuestion: 'Why is publishing 1 quality SEO post per day better than publishing 50 at once?',
    faqAnswer:
      'Steady daily publishing signals active site freshness, encourages search bots to crawl daily, and compounds topical authority cleanly.',
    ctaLabel: 'Build an SEO Growth Engine with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 1,
  },
  {
    slug: 'mobile-app-ui-ux-mistakes-that-hurt-retention-in-bangladesh-nabil-rahman',
    topic: '7 Mobile UI/UX Mistakes That Make Bangladeshi App Users Uninstall in 60 Seconds',
    metaTitle: 'Mobile App UI/UX Best Practices in Bangladesh | Nabil Rahman',
    primaryKeyword: 'mobile app ui ux designer developer bangladesh',
    secondaryKeywords: ['reduce app uninstall rate bangladesh', 'Nabil Rahman Flutter UI'],
    audience: 'startup teams preparing Android/iOS apps for mass-market Bangladeshi users',
    problemStatement:
      'Apps built only for high-end Wi-Fi iPhones lag, clip text, or demand too many permissions on everyday mid-range Android devices.',
    solutionSummary:
      'Drawing from publishing Din A Doa and mobile-first tools, Nabil Rahman designs calm, lightweight mobile UIs tested on real 360px screens and fluctuating 4G connections.',
    stack: 'Flutter Material/Cupertino, Responsive Tailwind CSS, Skeleton Loaders',
    deliverables: [
      'Thumb-reachable primary CTAs and clean 16px+ readable body typography',
      'Graceful offline/slow-network states with optimistic UI feedback',
      'Respectful permission prompts explained clearly before OS popups appear',
    ],
    step1: {
      title: 'Test every screen on a 360px Android viewport first',
      desc: 'Prevent horizontal overflow and cramped two-column buttons.',
    },
    step2: {
      title: 'Keep onboarding under 2 screens with Guest browsing',
      desc: 'Show product value before requesting phone OTP or permissions.',
    },
    step3: {
      title: 'Shrink image payloads & bundle sizes under 25MB',
      desc: 'Users on limited mobile data install lightweight apps far more willingly.',
    },
    faqQuestion: 'How do you keep Android APK/AAB sizes small in Flutter?',
    faqAnswer:
      'By compressing static assets, removing unused icon fonts, and publishing split-ABI App Bundles (AAB) on Google Play.',
    ctaLabel: 'Design a High-Retention App with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 2,
  },
  {
    slug: 'event-ticketing-and-qr-gate-checkin-web-app-developer-nabil-rahman',
    topic: 'Event Ticketing, Seat Registration & Instant QR Gate Check-In Web Software',
    metaTitle: 'Event Ticketing & QR Check-In Software Developer | Nabil Rahman',
    primaryKeyword: 'event ticketing website developer bangladesh',
    secondaryKeywords: ['qr code ticket verification app', 'Nabil Rahman event software'],
    audience: 'tech conferences, concerts, university fests, and seminar organizers',
    problemStatement:
      'Checking printed Excel guest lists at event gates creates long queues and lets screenshot-shared tickets enter twice.',
    solutionSummary:
      'Nabil Rahman builds event registration sites that issue cryptographic QR e-tickets and let volunteers scan attendees in under 1 second using any smartphone camera.',
    stack: 'Next.js, HMAC-signed QR tickets, PostgreSQL atomic check-in, and PDF passes',
    deliverables: [
      'Branded event landing page with speaker lineup, schedule, and ticket tiers',
      'Instant downloadable PDF pass containing a tamper-proof QR code',
      'Duplicate-scan protection blocking already-checked-in tickets instantly',
    ],
    step1: {
      title: 'Configure ticket tiers, promo codes & seat caps',
      desc: 'Automate Early Bird vs. VIP ticket cutoffs cleanly.',
    },
    step2: {
      title: 'Issue unique signed QR passes via email & WhatsApp',
      desc: 'Prevent fake QR generation with server-verified token signatures.',
    },
    step3: {
      title: 'Scan entrants rapidly from any volunteer smartphone browser',
      desc: 'See live attendance counts and gate throughput in real time.',
    },
    faqQuestion: 'Does gate check-in work if two volunteers scan tickets at separate entrances?',
    faqAnswer:
      'Yes. Both scanners update the central PostgreSQL check-in status atomically in milliseconds.',
    ctaLabel: 'Build Event Ticketing Software',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 3,
  },
  {
    slug: 'jewellery-and-luxury-brand-secure-catalog-ecommerce-nabil-rahman',
    topic: 'Jewellery, Watch & Luxury Retail Showcase Website with Live Price Rules',
    metaTitle: 'Jewellery & Luxury Store Website Developer BD | Nabil Rahman',
    primaryKeyword: 'jewellery ecommerce website developer bangladesh',
    secondaryKeywords: ['luxury brand website design dhaka', 'Nabil Rahman ecommerce'],
    audience: 'gold/diamond showrooms, watch boutiques, and luxury gift brands',
    problemStatement:
      'Daily gold-rate changes force showroom staff to manually edit hundreds of product prices, while cheap themes make luxury pieces look generic.',
    solutionSummary:
      'Nabil Rahman pairs Warm Ivory & Amber Gold editorial aesthetics with dynamic weight-based pricing formulas so showrooms update gold rates in one place.',
    stack: 'Next.js, Warm Editorial UI tokens, PostgreSQL dynamic pricing, and WhatsApp VIP booking',
    deliverables: [
      'Refined editorial visual aesthetic highlighting craftsmanship and macro photography',
      'Centralized daily rate multiplier updating catalog prices automatically',
      'Private showroom viewing booking & insured delivery options',
    ],
    step1: {
      title: 'Design bespoke warm luxury typography & macro galleries',
      desc: 'Avoid garish neon colors in favor of timeless ivory, slate, and gold contrast.',
    },
    step2: {
      title: 'Connect karat/weight formulas to one daily rate setting',
      desc: 'Save hours of manual price edits whenever bullion markets move.',
    },
    step3: {
      title: 'Add instant VIP showroom appointment booking',
      desc: 'Convert high-value online browsers into booked in-store buyers.',
    },
    faqQuestion: 'Can showroom managers update daily gold/silver rates from their phone?',
    faqAnswer:
      'Yes. One simple rate input in the admin panel recalculates eligible catalog items immediately.',
    ctaLabel: 'Design a Luxury Brand Site with Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 0,
  },
  {
    slug: 'book-publishing-and-islamic-library-ecommerce-app-nabil-rahman',
    topic: 'Bookstore, Publisher & Digital Reading Web & Mobile App Development',
    metaTitle: 'Online Bookstore & Reading App Developer BD | Nabil Rahman',
    primaryKeyword: 'online bookstore website developer bangladesh',
    secondaryKeywords: ['islamic reading app developer', 'Din A Doa Nabil Rahman'],
    audience: 'publishers, Islamic bookshops, academic bookstores, and e-book authors',
    problemStatement:
      'Readers want clean sample-page previews, author filtering, and bundled book-fair discounts without messy slow websites.',
    solutionSummary:
      'Drawing from his 5-star rated reading app Din A Doa, Nabil Rahman builds calm, fast bookstore websites and Android/iOS reading companions.',
    stack: 'Next.js, Flutter, PostgreSQL full-text search, and PDF sample previews',
    deliverables: [
      'Instant author, publisher, and topic search across thousands of titles',
      'Clean "Look Inside" sample chapter preview right on mobile',
      'Boi-Mela combo packs, pre-order campaigns, and automated courier dispatch',
    ],
    step1: {
      title: 'Structure author, category & ISBN metadata cleanly',
      desc: 'Help Google index every book title and author page individually.',
    },
    step2: {
      title: 'Add sample chapter PDF previews & bundle discounts',
      desc: 'Increase average order value with curated 3-book reader sets.',
    },
    step3: {
      title: 'Launch companion Android/iOS e-reader if selling digital editions',
      desc: 'Deliver eye-friendly dark/sepia typography proven in Din A Doa.',
    },
    faqQuestion: 'Can readers search book titles in both Bengali and English spelling?',
    faqAnswer:
      'Yes. Search indexing can map both Bengali script and common Romanized transliterations.',
    ctaLabel: 'Build a Bookstore or Reading App',
    ctaHref: '/nabil-rahman#projects',
    portraitIndex: 1,
  },
  {
    slug: 'b2b-crm-and-sales-pipeline-automation-n8n-maruf-nabil-rahman',
    topic: 'Replacing Expensive Foreign CRMs with a Custom Next.js + n8n Sales Pipeline',
    metaTitle: 'Custom CRM & n8n Pipeline Developer BD | Nabil Rahman & Maruf',
    primaryKeyword: 'custom crm software developer bangladesh',
    secondaryKeywords: ['n8n sales pipeline automation', 'Nabil Rahman Maruf CRM'],
    audience: 'sales teams paying $50–$200/month per user for bloated foreign CRM tools',
    problemStatement:
      'Per-seat USD CRM subscriptions punish growing teams while still requiring manual spreadsheets for local WhatsApp and Facebook follow-ups.',
    solutionSummary:
      'Nabil Rahman and Software & n8n Lead Maruf build tailored Kanban sales pipelines backed by PostgreSQL and automated WhatsApp follow-up triggers—owned 100% by your business.',
    stack: 'Next.js, PostgreSQL, n8n workflow engine, and WhatsApp/Email APIs',
    deliverables: [
      'Visual lead stages (New → Contacted → Quoted → Won/Lost) with zero seat limits',
      'Automatic follow-up reminders when a deal stays untouched for 48 hours',
      'Sales rep performance metrics and revenue forecasting charts',
    ],
    step1: {
      title: 'Map your exact sales stages & quote templates',
      desc: 'Keep only fields your reps actually fill out daily.',
    },
    step2: {
      title: 'Wire Meta, Google, and website forms directly into stages',
      desc: 'Eliminate manual lead entry completely.',
    },
    step3: {
      title: 'Automate follow-ups & manager alerts via n8n',
      desc: 'Ensure hot prospects are never forgotten.',
    },
    faqQuestion: 'Can we migrate existing Excel or HubSpot leads into a custom CRM?',
    faqAnswer:
      'Yes. CSV/API importers bring existing contacts, tags, and notes cleanly into your new PostgreSQL CRM.',
    ctaLabel: 'Build Your Custom CRM with Nabil',
    ctaHref: '/nabil-rahman#team',
    portraitIndex: 2,
  },
  {
    slug: 'why-meta-conversion-api-capi-matters-for-bangladeshi-advertisers-nabil-rahman',
    topic: 'Fixing Meta Pixel Data Loss with Server-Side Conversion API (CAPI) in Next.js',
    metaTitle: 'Facebook Conversion API (CAPI) Developer BD | Nabil Rahman',
    primaryKeyword: 'facebook conversion api developer bangladesh',
    secondaryKeywords: ['server side tracking nextjs meta pixel', 'Nabil Rahman Tonin Ads'],
    audience: 'e-commerce and lead-gen brands losing ad attribution on iOS and ad-blockers',
    problemStatement:
      'Browser-only Facebook Pixels miss 20%–35% of real purchases due to iOS privacy limits, in-app browser drops, and ad-blockers—making Meta’s algorithm optimize poorly.',
    solutionSummary:
      'Nabil Rahman and Paid Ads Lead Tonin implement clean server-side Meta Conversion API (CAPI) deduplication inside Next.js checkout and lead endpoints.',
    stack: 'Meta Conversions API, Next.js server routes, Event ID deduplication, and SHA-256 hashing',
    deliverables: [
      'Server-to-server Purchase and Lead events immune to browser ad-blockers',
      'Clean `event_id` deduplication preventing double-counted conversions',
      'Higher Event Match Quality scores improving ad delivery efficiency',
    ],
    step1: {
      title: 'Generate unique `event_id` shared between browser & server',
      desc: 'Ensure Meta merges duplicate browser/server signals cleanly.',
    },
    step2: {
      title: 'Hash customer email/phone with SHA-256 server-side',
      desc: 'Send privacy-compliant match parameters directly from Next.js API routes.',
    },
    step3: {
      title: 'Verify live events inside Meta Events Manager',
      desc: 'Confirm deduplication and Match Quality before scaling ad budgets.',
    },
    faqQuestion: 'Does server-side CAPI slow down website checkout for customers?',
    faqAnswer:
      'No—the CAPI call runs server-side asynchronously or right after order commit without adding frontend script bloat.',
    ctaLabel: 'Upgrade Your Ad Tracking with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 3,
  },
  {
    slug: 'home-renovation-and-solar-energy-lead-calculator-website-nabil-rahman',
    topic: 'Building Interactive Cost & Solar/ROI Calculators That Double Website Leads',
    metaTitle: 'Interactive Lead Calculator Website Developer | Nabil Rahman',
    primaryKeyword: 'interactive calculator website developer',
    secondaryKeywords: ['solar roi calculator website bangladesh', 'Nabil Rahman React'],
    audience: 'solar installers, interior firms, loan/EMI advisors, and custom service agencies',
    problemStatement:
      'Visitors bounce off "Contact Us for Pricing" pages when they just want a quick ballpark budget estimate first.',
    solutionSummary:
      'Nabil Rahman builds snappy interactive estimators (solar kW calculator, home-renovation budget tool, or app-cost calculator) that give instant helpful numbers and capture warm leads.',
    stack: 'React, Next.js interactive state, PostgreSQL lead capture, and PDF quote summary',
    deliverables: [
      'Instant interactive slider/selector calculators running smoothly on mobile',
      'Email/WhatsApp itemized estimate PDF sent automatically upon completion',
      'Shareable URLs that naturally earn backlinks and social shares',
    ],
    step1: {
      title: 'Turn your manual pricing sheet into 4–5 simple inputs',
      desc: 'Keep estimates intuitive so prospects finish in under 45 seconds.',
    },
    step2: {
      title: 'Show clear itemized ranges & next-step CTA',
      desc: 'Convert curious browsers into booked discovery calls.',
    },
    step3: {
      title: 'Log calculator selections inside your CRM alert',
      desc: 'Your sales team already knows the client’s budget before calling.',
    },
    faqQuestion: 'Do interactive calculators also help Google SEO rankings?',
    faqAnswer:
      'Yes! Useful calculators increase time-on-page dramatically and earn organic backlinks from blogs and forums.',
    ctaLabel: 'Add an Interactive Estimator with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'multi-branch-pos-and-cloud-sync-dashboard-for-retail-chains-nabil-rahman',
    topic: 'Multi-Branch Cloud POS & Real-Time Owner Dashboard for Retail Showrooms',
    metaTitle: 'Multi-Branch Cloud POS Developer Bangladesh | Nabil Rahman',
    primaryKeyword: 'cloud pos software developer bangladesh',
    secondaryKeywords: ['multi branch retail software dhaka barishal', 'Nabil Rahman POS'],
    audience: 'multi-branch supermarkets, clothing showrooms, bakeries, and mobile outlets',
    problemStatement:
      'Desktop-only POS software traps sales data inside each shop PC, leaving owners blind to real-time branch stock and cash totals.',
    solutionSummary:
      'Nabil Rahman builds cloud-synced web POS dashboards allowing owners to monitor every branch’s live sales, stock transfers, and staff discounts from any smartphone.',
    stack: 'React, Next.js, Node.js, PostgreSQL, Barcode/Thermal print support',
    deliverables: [
      'Fast barcode-ready billing counter supporting thermal receipt printers',
      'Inter-branch stock transfer logs preventing missing inventory',
      'Live owner mobile dashboard + automated closing-hour WhatsApp summary',
    ],
    step1: {
      title: 'Model branch warehouses, tax rules & cashier roles',
      desc: 'Separate cashier billing permissions from owner profit/cost visibility.',
    },
    step2: {
      title: 'Sync branch sales live to cloud PostgreSQL',
      desc: 'Eliminate end-of-day USB pen-drive exports between outlets.',
    },
    step3: {
      title: 'Deliver automated nightly closing reports via n8n',
      desc: 'Receive cash, card/MFS, and top-selling items on WhatsApp at 11 PM daily.',
    },
    faqQuestion: 'Can a cloud POS work with regular 80mm thermal receipt printers?',
    faqAnswer:
      'Yes. Clean CSS print stylesheets format crisp 80mm/58mm thermal bills right from the browser.',
    ctaLabel: 'Build a Cloud POS System with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 1,
  },
  {
    slug: 'freelance-marketplace-and-service-escrow-platform-developer-nabil-rahman',
    topic: 'Architecting Niche Freelance, Tutor & Service-Booking Marketplaces Safely',
    metaTitle: 'Tutor & Service Marketplace Developer BD | Nabil Rahman',
    primaryKeyword: 'tutor and service marketplace developer bangladesh',
    secondaryKeywords: ['freelance platform developer bangladesh', 'Nabil Rahman web app'],
    audience: 'founders building home-tutor, technician, legal, or creative talent marketplaces',
    problemStatement:
      'Unclear booking verification and spam profiles quickly ruin trust in two-sided service platforms.',
    solutionSummary:
      'Nabil Rahman engineers verified provider profiles, milestone/booking state machines, genuine post-service ratings, and clean admin moderation queues.',
    stack: 'Next.js, TypeScript, PostgreSQL, Flutter companion apps, and OTP verification',
    deliverables: [
      'Verified provider onboarding with NID/document upload & admin approval',
      'Verified-booking-only review system preventing fake self-ratings',
      'In-app booking notifications and clean payout tracking',
    ],
    step1: {
      title: 'Design supply-side verification & demand matching',
      desc: 'Filter providers by city, subject/skill, budget, and verified badge.',
    },
    step2: {
      title: 'Protect contact privacy until booking confirmation',
      desc: 'Keep platform economics healthy while ensuring smooth communication.',
    },
    step3: {
      title: 'Grow organic city-category pages on Google',
      desc: 'Index structured search pages for every service and district.',
    },
    faqQuestion: 'How do you keep reviews authentic on a service marketplace?',
    faqAnswer:
      'By locking review submission strictly to completed booking IDs in the database.',
    ctaLabel: 'Launch Your Marketplace with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 2,
  },
  {
    slug: 'accessibility-and-wcag-compliance-for-higher-seo-and-conversions-nabil-rahman',
    topic: 'Semantic HTML, Accessibility (WCAG) & Why Clean Markup Boosts Google Rankings',
    metaTitle: 'Accessible Semantic Web Development | Nabil Rahman',
    primaryKeyword: 'semantic html accessibility web developer',
    secondaryKeywords: ['wcag accessible website developer bangladesh', 'Nabil Rahman frontend'],
    audience: 'product teams, NGOs, EdTech platforms, and international SaaS companies',
    problemStatement:
      'Generic `<div>`-soup websites break keyboard navigation, confuse screen readers, and fail Lighthouse Accessibility audits.',
    solutionSummary:
      'Nabil Rahman builds every interface with proper landmark regions, skip links, ARIA states, descriptive alt attributes, and high-contrast palettes—just like his own portfolio.',
    stack: 'Semantic HTML5, WAI-ARIA patterns, Tailwind CSS, Next.js',
    deliverables: [
      '95–100 Lighthouse Accessibility scores out of the box',
      'Keyboard-navigable modals, accordions, and mobile slide drawers',
      'Cleaner document outline helping Googlebot understand page hierarchy',
    ],
    step1: {
      title: 'Use proper heading hierarchy (`h1` -> `h2` -> `h3`)',
      desc: 'Never skip heading levels just for font sizes.',
    },
    step2: {
      title: 'Enforce visible focus rings & color contrast ratios',
      desc: 'Make buttons and forms effortless to read in bright outdoor sunlight.',
    },
    step3: {
      title: 'Verify ARIA attributes on interactive tabs & modals',
      desc: 'Keep screen readers and automated accessibility audits green.',
    },
    faqQuestion: 'Does accessibility improve regular SEO and mobile usability too?',
    faqAnswer:
      'Yes. Clear headings, descriptive alt text, legible contrast, and logical links help both search crawlers and everyday mobile visitors.',
    ctaLabel: 'Build Clean Semantic Web Apps',
    ctaHref: '/nabil-rahman',
    portraitIndex: 3,
  },
  {
    slug: 'webhook-reliability-idempotency-and-retry-patterns-nabil-rahman',
    topic: 'Engineering Bulletproof Payment & n8n Webhooks with Idempotency Keys',
    metaTitle: 'Reliable Webhook & n8n Integration Developer | Nabil Rahman',
    primaryKeyword: 'webhook integration developer nodejs nextjs',
    secondaryKeywords: ['idempotent payment webhook developer', 'Nabil Rahman backend'],
    audience: 'SaaS and e-commerce engineering teams handling payment, courier, or CRM webhooks',
    problemStatement:
      'Duplicate webhook retries from payment gateways or couriers can credit balances twice or send duplicate WhatsApp messages to customers.',
    solutionSummary:
      'Nabil Rahman implements signature verification, unique `execution_id` database locks, and fast `200 OK` acknowledgments across Node.js and n8n pipelines.',
    stack: 'Node.js, TypeScript, PostgreSQL unique constraints, n8n, HMAC verification',
    deliverables: [
      'Cryptographic webhook signature checks blocking forged requests',
      'Idempotent database upserts preventing double-credited orders or duplicate alerts',
      'Dead-letter error logging alerting developers immediately if an API changes',
    ],
    step1: {
      title: 'Verify HMAC signature headers before parsing payloads',
      desc: 'Reject spoofed third-party requests immediately.',
    },
    step2: {
      title: 'Record event IDs in PostgreSQL `ON CONFLICT DO NOTHING`',
      desc: 'Guarantee each payment or status transition processes exactly once.',
    },
    step3: {
      title: 'Respond quickly & offload heavy work cleanly',
      desc: 'Avoid gateway timeouts during peak traffic.',
    },
    faqQuestion: 'Why do payment gateways sometimes send the same webhook two or three times?',
    faqAnswer:
      'If a server responds slowly or a network blip occurs, gateways retry automatically—making idempotency keys essential.',
    ctaLabel: 'Harden Your Integrations with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'how-to-audit-your-website-before-running-paid-ads-nabil-rahman',
    topic: '10-Point Website Conversion & Speed Audit Before Spending Money on Facebook or Google Ads',
    metaTitle: 'Pre-Ads Website Conversion Audit Checklist | Nabil Rahman & Tonin',
    primaryKeyword: 'website conversion optimization audit bangladesh',
    secondaryKeywords: ['landing page audit before facebook ads', 'Nabil Rahman Tonin'],
    audience: 'business owners about to boost posts or launch paid acquisition campaigns',
    problemStatement:
      'Sending paid ad traffic to a slow, confusing, or broken mobile site burns marketing cash while blaming the ad platform.',
    solutionSummary:
      'Before Paid Ads Lead Tonin launches any campaign, Nabil Rahman’s team runs a technical pre-flight audit covering mobile load speed, above-the-fold clarity, pixel firing, and WhatsApp friction.',
    stack: 'Lighthouse CWV, Meta Pixel/CAPI, GA4, and Mobile UX Conversion Checks',
    deliverables: [
      'Sub-2.5s mobile Largest Contentful Paint check on 4G connections',
      'Clear offer headline, price transparency, and 1-tap CTA above the fold',
      'Verified checkout/lead tracking events firing accurately',
    ],
    step1: {
      title: 'Open your landing page inside Facebook/Instagram mobile browser',
      desc: 'Test real speed and button reachability with one thumb.',
    },
    step2: {
      title: 'Remove distracting header links & popups on ad landing pages',
      desc: 'Keep visitors focused on the single conversion action.',
    },
    step3: {
      title: 'Verify Pixel & n8n lead alerts end-to-end',
      desc: 'Submit a test order or form before turning on daily ad spend.',
    },
    faqQuestion: 'Can Nabil Rahman’s team fix my slow landing page before running ads?',
    faqAnswer:
      'Yes—building high-converting Next.js landing pages alongside Paid Ads management is one of the team’s core strengths.',
    ctaLabel: 'Book a Pre-Ads Site Audit',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 1,
  },
  {
    slug: 'software-maintenance-and-monthly-retainer-support-bangladesh-nabil-rahman',
    topic: 'Ongoing Web, App & SEO Maintenance Retainers — Why Launch Day Is Just Step One',
    metaTitle: 'Website & App Maintenance Support BD | Nabil Rahman',
    primaryKeyword: 'website and app maintenance service bangladesh',
    secondaryKeywords: ['nextjs flutter support retainer bangladesh', 'Nabil Rahman support'],
    audience: 'businesses running live e-commerce stores, SaaS apps, or service portals',
    problemStatement:
      'Many freelancers disappear the day after final payment—leaving business owners stuck when an OS update, API change, or growth feature is needed.',
    solutionSummary:
      'Nabil Rahman’s 4-specialist team offers dependable post-launch maintenance covering dependency security patches, Google Search Console monitoring, feature iterations, and n8n workflow upkeep.',
    stack: 'GitHub CI, Vercel/Cloud monitoring, PostgreSQL backups, SEO & Ads optimization',
    deliverables: [
      'Proactive uptime, SSL, database backup, and Search Console error monitoring',
      'Fast feature additions and UI tweaks without hiring full-time in-house staff',
      'Direct WhatsApp priority access to Nabil Rahman (+880 1634-102999)',
    ],
    step1: {
      title: 'Stabilize codebase inside clean GitHub repositories',
      desc: 'Version-control every update with staging previews before production release.',
    },
    step2: {
      title: 'Schedule monthly SEO, speed & dependency health checks',
      desc: 'Keep Lighthouse scores green as new content and features grow.',
    },
    step3: {
      title: 'Ship continuous conversion improvements based on real data',
      desc: 'Turn visitor analytics into measurable revenue gains month after month.',
    },
    faqQuestion: 'Can Nabil Rahman maintain a React, Next.js, or Flutter app built by a previous developer?',
    faqAnswer:
      'Yes. After a quick codebase audit, Nabil Rahman’s team can take over bug fixes, speed upgrades, and new feature releases.',
    ctaLabel: 'Discuss Ongoing Support with Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 2,
  },
  {
    slug: 'car-workshop-and-garage-service-history-software-developer-nabil-rahman',
    topic: 'Auto Workshop & Garage Job-Card, Spare Parts & Service History Software',
    metaTitle: 'Auto Workshop & Garage Software Developer BD | Nabil Rahman',
    primaryKeyword: 'garage management software developer bangladesh',
    secondaryKeywords: ['auto workshop billing software', 'Nabil Rahman Revvon custom software'],
    audience: 'car service workshops, motorcycle servicing hubs, and detailing studios',
    problemStatement:
      'Mechanics lose track of customer vehicle service dates, oil-change mileage, and spare-part margins on paper job cards.',
    solutionSummary:
      'Nabil Rahman builds workshop job-card software tracking license-plate service history, parts + labor billing, and automated 3-month oil-change WhatsApp reminders.',
    stack: 'Next.js, PostgreSQL, PDF job-card invoices, and n8n service reminders',
    deliverables: [
      'Instant lookup of past repairs by car/bike registration number',
      'Clear separation of spare-part cost vs. mechanic labor margin',
      'Automated WhatsApp maintenance reminders bringing vehicles back on schedule',
    ],
    step1: {
      title: 'Digitize vehicle check-in & inspection photos',
      desc: 'Log odometer readings and pre-existing scratches transparently at intake.',
    },
    step2: {
      title: 'Generate itemized parts + labor customer estimates',
      desc: 'Send clean WhatsApp approval links before replacing costly parts.',
    },
    step3: {
      title: 'Schedule next-service reminders automatically',
      desc: 'Build loyal repeat maintenance customers automatically.',
    },
    faqQuestion: 'Can a garage link this workshop software with an online spare-parts catalog?',
    faqAnswer:
      'Yes—just like Revvon Auto Parts, inventory SKUs can sync across both workshop billing and your online storefront.',
    ctaLabel: 'Build Workshop Software with Nabil',
    ctaHref: '/nabil-rahman#projects',
    portraitIndex: 3,
  },
  {
    slug: 'freelance-agency-and-photography-studio-booking-gallery-nabil-rahman',
    topic: 'Photography, Wedding & Creative Studio Portfolio + Client Gallery Delivery Portal',
    metaTitle: 'Photography Studio Portfolio & Delivery Portal | Nabil Rahman',
    primaryKeyword: 'photography studio website developer bangladesh',
    secondaryKeywords: ['wedding photography portfolio website bd', 'Nabil Rahman web design'],
    audience: 'wedding photographers, cinematography teams, and commercial creative studios',
    problemStatement:
      'Sharing expiring drive folders looks unprofessional, while generic websites fail to showcase editorial photo stories cleanly on mobile.',
    solutionSummary:
      'Nabil Rahman builds fast, watermark-friendly showcase websites paired with private PIN-protected client album delivery links and package booking calendars.',
    stack: 'Next.js, Vercel Blob/CDN image optimization, PIN-protected galleries',
    deliverables: [
      'Editorial full-bleed photo stories optimized for sharp mobile Retina screens',
      'Private client download galleries with favorite-selection hearts for album printing',
      'Package availability checker and advance booking inquiry flow',
    ],
    step1: {
      title: 'Present signature wedding & event stories cleanly',
      desc: 'Let visual storytelling breathe with calm Swiss-editorial whitespace.',
    },
    step2: {
      title: 'Deliver private client proofs without third-party branding',
      desc: 'Let couples pick album favorites effortlessly from their phones.',
    },
    step3: {
      title: 'Rank studio packages for regional wedding searches',
      desc: 'Capture couples searching photographers in Dhaka, Barishal, and Sylhet.',
    },
    faqQuestion: 'Will large photography galleries slow down mobile loading?',
    faqAnswer:
      'Responsive WebP sizing and progressive lazy loading keep galleries fast without sacrificing photo sharpness.',
    ctaLabel: 'Design Your Studio Portfolio with Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 0,
  },
  {
    slug: 'legal-document-and-hr-employee-leave-portal-developer-nabil-rahman',
    topic: 'Small Business HR, Attendance, Leave & Payslip Portal Development in Next.js',
    metaTitle: 'HR Attendance & Leave Portal Developer BD | Nabil Rahman',
    primaryKeyword: 'hr attendance software developer bangladesh',
    secondaryKeywords: ['employee leave and payroll portal nextjs', 'Nabil Rahman custom software'],
    audience: 'growing 10–150 person agencies, offices, clinics, and remote teams',
    problemStatement:
      'Approving leave requests in chat and calculating monthly salary deductions manually creates errors every 1st of the month.',
    solutionSummary:
      'Nabil Rahman develops clean internal HR portals tracking remote/office check-ins, 1-click leave approvals, holiday calendars, and downloadable PDF payslips.',
    stack: 'Next.js, PostgreSQL, Role-based Auth, PDF Payslips, and n8n Slack/Telegram alerts',
    deliverables: [
      'Employee self-service leave balance, attendance log, and PDF payslip vault',
      'One-tap manager approval notifications straight in Telegram/WhatsApp',
      'Monthly payroll CSV/PDF summary ready for accounts',
    ],
    step1: {
      title: 'Set shift timings, weekend rules & leave quotas',
      desc: 'Configure casual, sick, and annual leave policies cleanly.',
    },
    step2: {
      title: 'Deploy mobile-friendly check-in & approval dashboard',
      desc: 'Support both in-office teams and remote engineers seamlessly.',
    },
    step3: {
      title: 'Automate monthly salary sheet generation',
      desc: 'Save HR and founders hours of spreadsheet math every month.',
    },
    faqQuestion: 'Can remote and Dhaka/Barishal hybrid staff use the same HR portal?',
    faqAnswer:
      'Yes. Cloud authentication supports office, hybrid, and remote staff from any browser.',
    ctaLabel: 'Build an Internal HR Portal with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 1,
  },
  {
    slug: 'custom-url-shortener-and-branded-link-saas-developer-nabil-rahman',
    topic: 'Building Branded Short-Link & Dynamic QR SaaS Platforms for Enterprises (SafeLinkNow Tech)',
    metaTitle: 'Branded Short Link & QR SaaS Developer | Nabil Rahman',
    primaryKeyword: 'custom url shortener developer',
    secondaryKeywords: ['branded short link saas developer', 'SafeLinkNow Nabil Rahman'],
    audience: 'enterprises, retail chains, and marketing networks wanting their own branded link gateway',
    problemStatement:
      'Relying on expensive public shorteners risks domain reputation blocks when thousands of strangers share spam on the same domain.',
    solutionSummary:
      'As the creator of SafeLinkNow (`safelinknow.xyz`), Nabil Rahman builds dedicated custom-domain link shorteners with crawler-aware OpenGraph previews, anti-bot verification gates, and dynamic QR codes.',
    stack: 'Next.js Edge Middleware, Upstash Redis, Neon PostgreSQL, HMAC Signing',
    deliverables: [
      'Private branded short domain under your full security and reputation control',
      'Crawler-aware middleware serving clean social previews to Facebook/WhatsApp/X',
      'Bot-filtered click analytics and editable permanent destination routing',
    ],
    step1: {
      title: 'Configure dedicated short domain & security guardrails',
      desc: 'Block unsafe redirects and preserve clean SSL OpenGraph headers.',
    },
    step2: {
      title: 'Add Redis-cached sub-20ms human redirects',
      desc: 'Scale millions of clicks cleanly without heavy server bills.',
    },
    step3: {
      title: 'Include QR downloads & campaign tag analytics',
      desc: 'Empower every marketing team member with instant branded links.',
    },
    faqQuestion: 'Where can I see Nabil Rahman’s live link-shortener engineering in action?',
    faqAnswer:
      'Right here on https://safelinknow.xyz/ — complete with Guest Mode, QR generation, and optional 5-second anti-bypass verification.',
    ctaLabel: 'Work with the Creator of SafeLinkNow',
    ctaHref: '/nabil-rahman',
    portraitIndex: 2,
  },
  {
    slug: 'optical-and-eyewear-ecommerce-website-developer-bangladesh-nabil-rahman',
    topic: 'Eyewear, Optical & Prescription Lens E-Commerce Website Development',
    metaTitle: 'Optical & Eyewear E-Commerce Developer BD | Nabil Rahman',
    primaryKeyword: 'eyewear ecommerce website developer bangladesh',
    secondaryKeywords: ['optical shop website design', 'Nabil Rahman ecommerce'],
    audience: 'optical showrooms and modern direct-to-consumer eyewear brands',
    problemStatement:
      'Selling prescription glasses online fails unless buyers can easily attach power details, pick lens coatings, and see frame dimensions clearly.',
    solutionSummary:
      'Nabil Rahman builds guided eyewear checkout flows supporting frame-only vs. prescription lens steps, blue-cut/photochromic upgrades, and prescription photo uploads.',
    stack: 'Next.js, TypeScript, PostgreSQL, and clean multi-step product configurators',
    deliverables: [
      'Simple guided lens selector (Zero Power, Single Vision, Blue-Cut, Photochromic)',
      'Prescription paper photo upload or manual SPH/CYL entry',
      'Frame width & face-shape size guides reducing return rates',
    ],
    step1: {
      title: 'Simplify lens upgrade steps into plain everyday language',
      desc: 'Help buyers understand anti-glare vs. blue-light coatings immediately.',
    },
    step2: {
      title: 'Attach prescription images safely to each order ID',
      desc: 'Give optical lab technicians crystal-clear fitting specs.',
    },
    step3: {
      title: 'Drive local & nationwide frame orders via Meta/TikTok Ads',
      desc: 'Pair fast product lookbooks with accurate conversion tracking.',
    },
    faqQuestion: 'Can customers order frames without a prescription first?',
    faqAnswer:
      'Yes. Buyers can choose Frame Only or Zero-Power Computer Glasses in one click.',
    ctaLabel: 'Build an Eyewear Store with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 3,
  },
  {
    slug: 'solar-and-ips-inverter-dealer-website-and-quote-portal-nabil-rahman',
    topic: 'Solar Panel, IPS & Inverter Dealer Website with Load-Backup Estimator',
    metaTitle: 'Solar & IPS Dealer Website Developer BD | Nabil Rahman',
    primaryKeyword: 'solar and ips website developer bangladesh',
    secondaryKeywords: ['electronics dealer portal bangladesh', 'Nabil Rahman web app'],
    audience: 'solar EPC contractors, IPS/battery showrooms, and backup-power distributors',
    problemStatement:
      'Homeowners and factories struggle to calculate how many watts/VA and battery Ah they need for fans, lights, and laptops during outages.',
    solutionSummary:
      'Nabil Rahman creates clean dealer websites featuring an interactive Fan/Light/Fridge/AC load calculator that recommends matching IPS/Solar packages and sends instant WhatsApp quotes.',
    stack: 'Next.js, React interactive load calculator, PostgreSQL, and Local SEO',
    deliverables: [
      'Interactive Watt & Backup-Hour estimator recommending ideal VA/Battery bundles',
      'Warranty registration portal and installation photo showcase',
      'District-level SEO landing pages for residential and commercial solar inquiries',
    ],
    step1: {
      title: 'Turn appliance counts into accurate VA & battery recommendations',
      desc: 'Eliminate guesswork for buyers comparing 800VA vs. 1500VA vs. hybrid solar.',
    },
    step2: {
      title: 'Present clear package warranties & installation timelines',
      desc: 'Build immediate buyer trust before site surveys.',
    },
    step3: {
      title: 'Route qualified solar surveys straight to engineers',
      desc: 'Send selected appliance lists automatically via n8n/WhatsApp.',
    },
    faqQuestion: 'Can the calculator recommend both regular IPS and hybrid Solar setups?',
    faqAnswer:
      'Yes. A simple toggle lets visitors compare battery-only IPS vs. rooftop Solar Hybrid packages.',
    ctaLabel: 'Build a Solar/IPS Portal with Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 0,
  },
  {
    slug: 'pet-shop-and-veterinary-clinic-ecommerce-booking-app-nabil-rahman',
    topic: 'Pet Food Subscription, Accessories Store & Vet Appointment Platform',
    metaTitle: 'Pet Shop & Vet Clinic Website Developer BD | Nabil Rahman',
    primaryKeyword: 'pet shop ecommerce developer bangladesh',
    secondaryKeywords: ['vet clinic booking website dhaka', 'Nabil Rahman Flutter Next.js'],
    audience: 'pet supply stores, cat/dog grooming studios, and veterinary clinics',
    problemStatement:
      'Pet parents forget monthly litter/kibble reorders and struggle to book trusted vet vaccination slots without busy phone lines.',
    solutionSummary:
      'Nabil Rahman builds friendly pet-care storefronts combining fast litter/food delivery, vet slot booking, and automated vaccination reminder alerts.',
    stack: 'Next.js, Flutter, PostgreSQL, and n8n vaccination/reorder reminders',
    deliverables: [
      'Breed & age filters helping pet owners find safe cat/dog food fast',
      'Vet consultation & grooming appointment calendar',
      'Automated 25-day food reorder and annual vaccine WhatsApp reminders',
    ],
    step1: {
      title: 'Organize cat, dog, bird & vet-care categories cleanly',
      desc: 'Highlight authentic imported vs. local brands clearly.',
    },
    step2: {
      title: 'Add 1-tap repeat last order for monthly kibble & litter',
      desc: 'Turn one-time buyers into loyal monthly customers.',
    },
    step3: {
      title: 'Automate vaccine & deworming follow-ups',
      desc: 'Keep pets healthy while driving steady clinic visits.',
    },
    faqQuestion: 'Can the same platform handle both retail pet food orders and vet bookings?',
    faqAnswer:
      'Yes. Both store checkout and clinic time-slot reservations work seamlessly inside one unified admin panel.',
    ctaLabel: 'Build a Pet-Care Platform with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 1,
  },
  {
    slug: 'organic-food-and-grocery-delivery-app-developer-bangladesh-nabil-rahman',
    topic: 'Organic Farm Food, Honey, Ghee & Daily Grocery Delivery Web & Mobile App',
    metaTitle: 'Organic Food & Grocery App Developer BD | Nabil Rahman',
    primaryKeyword: 'organic food ecommerce developer bangladesh',
    secondaryKeywords: ['grocery delivery app flutter bangladesh', 'Nabil Rahman web app'],
    audience: 'organic honey/ghee/mustard-oil producers, mango orchards, and neighborhood grocers',
    problemStatement:
      'Authentic organic food sellers lose repeat customers when buyers have to re-type addresses and product lists in Facebook Messenger every week.',
    solutionSummary:
      'Nabil Rahman designs trust-driven food storefronts showcasing farm origin transparency, lab purity badges, quick reorder carts, and Flutter delivery apps.',
    stack: 'Next.js, Flutter, PostgreSQL, and n8n seasonal pre-order alerts',
    deliverables: [
      'Origin story & purity-test gallery converting skeptical first-time buyers',
      'Seasonal pre-order campaigns (such as Rajshahi/Satkhira mango harvests)',
      'Fast 1-tap reorder history and automated WhatsApp shipping updates',
    ],
    step1: {
      title: 'Lead with farm sourcing transparency & customer reviews',
      desc: 'Prove authenticity visually right above the Buy Now button.',
    },
    step2: {
      title: 'Optimize mobile bundle packs & weight selectors',
      desc: 'Make picking 500g, 1kg, or family combo jars effortless.',
    },
    step3: {
      title: 'Retarget past buyers during seasonal harvests via WhatsApp/n8n',
      desc: 'Drive high-margin repeat orders without paying extra ad costs.',
    },
    faqQuestion: 'Can the store handle seasonal pre-orders before harvest week?',
    faqAnswer:
      'Yes. Pre-order badges, expected dispatch dates, and batch queues can be toggled cleanly per product.',
    ctaLabel: 'Launch Your Organic Brand Store',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 2,
  },
  {
    slug: 'water-purifier-and-ac-servicing-amc-tracking-software-nabil-rahman',
    topic: 'AC, Water Purifier & Home Appliance AMC Subscription & Technician Dispatch App',
    metaTitle: 'Appliance Servicing & AMC Software Developer BD | Nabil Rahman',
    primaryKeyword: 'field service and amc software developer bangladesh',
    secondaryKeywords: ['ac servicing booking app bangladesh', 'Nabil Rahman custom software'],
    audience: 'RO water purifier brands, AC servicing teams, and elevator/generator maintenance firms',
    problemStatement:
      'Technicians miss 6-month filter-change due dates and owners lose recurring maintenance contracts when service records live on scattered paper slips.',
    solutionSummary:
      'Nabil Rahman builds service-contract (AMC) portals logging installation dates, technician visit checklists, and automated 6-month filter/gas-check WhatsApp reminders.',
    stack: 'Next.js, Flutter technician app, PostgreSQL, and n8n recurring alerts',
    deliverables: [
      'Customer appliance history tied to phone number and serial tag',
      'Technician job assignment & mobile checklist completion with before/after photos',
      'Automated 90-day / 180-day filter and AC servicing renewal messages',
    ],
    step1: {
      title: 'Log every installation date & AMC warranty interval',
      desc: 'Replace paper service cards with searchable digital records.',
    },
    step2: {
      title: 'Assign daily neighborhood routes to field technicians',
      desc: 'Track job completion and spare-part replacements cleanly.',
    },
    step3: {
      title: 'Trigger automated filter-change & tune-up reminders',
      desc: 'Generate predictable recurring service revenue every month.',
    },
    faqQuestion: 'Can technicians log replaced filters and collect signatures on mobile?',
    faqAnswer:
      'Yes. Mobile job cards let technicians mark parts used and generate instant digital service receipts.',
    ctaLabel: 'Build Field Service Software with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 3,
  },
  {
    slug: 'clean-rest-api-and-openapi-documentation-for-partner-integrations-nabil-rahman',
    topic: 'Designing Clean REST APIs & Webhook Integrations for Bangladeshi SaaS & E-Commerce',
    metaTitle: 'REST API & System Integration Developer BD | Nabil Rahman',
    primaryKeyword: 'rest api developer bangladesh',
    secondaryKeywords: ['nodejs typescript api developer', 'Nabil Rahman backend'],
    audience: 'businesses connecting mobile apps, POS terminals, couriers, and web portals',
    problemStatement:
      'Fragile, undocumented APIs break whenever a mobile app updates or an external courier changes a field.',
    solutionSummary:
      'Nabil Rahman builds strictly typed TypeScript/Node.js and Python REST APIs with Zod request validation, clear error codes, and clean versioned contracts.',
    stack: 'Node.js, TypeScript, Next.js Route Handlers, Python FastAPI, Zod',
    deliverables: [
      'Consistent JSON response shapes and clear HTTP status codes',
      'Rate-limiting, token auth, and input validation protecting database integrity',
      'Shared API layer powering Web, Flutter Android/iOS, and n8n seamlessly',
    ],
    step1: {
      title: 'Standardize request schemas & error contracts with Zod',
      desc: 'Reject malformed payloads early with clear developer messages.',
    },
    step2: {
      title: 'Secure endpoints with scoped tokens & CORS rules',
      desc: 'Ensure only authorized clients and apps access sensitive endpoints.',
    },
    step3: {
      title: 'Cache read endpoints & monitor response times',
      desc: 'Keep mobile and web clients feeling snappy worldwide.',
    },
    faqQuestion: 'Can Nabil Rahman integrate third-party courier, SMS, or payment APIs into my existing site?',
    faqAnswer:
      'Yes. Custom API bridges and n8n webhook integrations can connect almost any modern REST service.',
    ctaLabel: 'Hire Nabil for API & Backend Work',
    ctaHref: '/nabil-rahman#skills',
    portraitIndex: 0,
  },
  {
    slug: 'dark-and-light-theme-architecture-in-nextjs-tailwind-nabil-rahman',
    topic: 'Engineering Flicker-Free Dark & Light Modes in Next.js Without Hydration Bugs',
    metaTitle: 'Next.js Dark & Light Theme UI Developer | Nabil Rahman',
    primaryKeyword: 'nextjs tailwind ui developer bangladesh',
    secondaryKeywords: ['modern web ui developer barishal dhaka', 'Nabil Rahman React'],
    audience: 'SaaS builders and frontend teams polishing user comfort across day and night usage',
    problemStatement:
      'Clunky dark-mode toggles flash blinding white screens on reload and trigger React hydration warnings.',
    solutionSummary:
      'Nabil Rahman implements clean `next-themes` + CSS token architectures (as seen across SafeLinkNow’s tools and blog) delivering crisp readability in both dark and light modes.',
    stack: 'Next.js 15, Tailwind CSS, `next-themes`, Semantic Color Tokens',
    deliverables: [
      'Instant theme switching with zero white-flash reload flicker',
      'Accessible contrast ratios across cards, badges, forms, and code blocks',
      'Saved preference per visitor device automatically',
    ],
    step1: {
      title: 'Define semantic surface, border & text color tokens',
      desc: 'Avoid hardcoding random hex colors inside dozens of components.',
    },
    step2: {
      title: 'Wrap root layout cleanly with `suppressHydrationWarning`',
      desc: 'Eliminate React console hydration mismatches.',
    },
    step3: {
      title: 'Test forms, modals & QR codes in both themes',
      desc: 'Keep QR codes high-contrast dark-on-white even in Dark Mode so cameras scan instantly.',
    },
    faqQuestion: 'Why should QR codes stay on a white background even in Dark Mode?',
    faqAnswer:
      'Phone camera scanners expect a bright quiet zone around dark QR modules for fast 1-second scanning.',
    ctaLabel: 'Upgrade Your Web UI with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 1,
  },
  {
    slug: 'building-fast-internal-search-for-ecommerce-and-directories-nabil-rahman',
    topic: 'Adding Instant Typo-Tolerant Search to E-Commerce & Directory Websites',
    metaTitle: 'Fast Website Search Developer (Postgres/Next.js) | Nabil Rahman',
    primaryKeyword: 'fast search feature developer ecommerce',
    secondaryKeywords: ['postgresql full text search developer', 'Nabil Rahman web app'],
    audience: 'stores, job boards, property directories, and software catalogs with 500+ listings',
    problemStatement:
      'Slow `LIKE %query%` database scans lag for 3+ seconds and return "0 results" whenever a buyer mistypes one letter.',
    solutionSummary:
      'Nabil Rahman implements indexed PostgreSQL trigram/full-text search and debounced Next.js endpoints so visitors get accurate instant results under 100ms.',
    stack: 'PostgreSQL `pg_trgm` / GIN Indexes, Next.js, Redis query caching',
    deliverables: [
      'Sub-100ms instant search suggestions on mobile keyboards',
      'Typo tolerance and multi-keyword matching across titles and tags',
      'Zero external monthly Algolia-style search bills for mid-size catalogs',
    ],
    step1: {
      title: 'Add GIN trigram and full-text indexes on searchable columns',
      desc: 'Accelerate Postgres queries by 20x–50x immediately.',
    },
    step2: {
      title: 'Debounce frontend inputs & cache popular queries in Redis',
      desc: 'Avoid hammering your database on every single keystroke.',
    },
    step3: {
      title: 'Log zero-result searches to uncover missing inventory',
      desc: 'See exact products or topics visitors wish you offered.',
    },
    faqQuestion: 'Do I need an expensive third-party search SaaS for 5,000 products?',
    faqAnswer:
      'No. Properly indexed PostgreSQL handles tens of thousands of listings cleanly at zero extra SaaS cost.',
    ctaLabel: 'Optimize Your Catalog Search with Nabil',
    ctaHref: '/nabil-rahman#skills',
    portraitIndex: 2,
  },
  {
    slug: 'how-to-reduce-cloud-hosting-bills-with-smart-architecture-nabil-rahman',
    topic: 'Cutting Monthly Server & Database Bills by 60% with Smart Serverless & Caching',
    metaTitle: 'Reduce Cloud & Vercel Hosting Costs | Nabil Rahman',
    primaryKeyword: 'reduce cloud server cost developer',
    secondaryKeywords: ['optimize vercel neon database cost', 'Nabil Rahman architecture'],
    audience: 'startups and businesses overpaying for oversized VPS instances or uncached APIs',
    problemStatement:
      'Unoptimized polling loops, uncompressed images, and uncached database queries silently blow through bandwidth and serverless compute limits.',
    solutionSummary:
      'Nabil Rahman audits bandwidth hogs, replaces tight polling with clean event/cron schedules, adds edge `s-maxage` caching, and optimizes image compression.',
    stack: 'Next.js Cache-Control, Redis, Sharp image optimization, Cron schedules',
    deliverables: [
      'Audit of top bandwidth-consuming assets and noisy API routes',
      'Smart CDN caching cutting redundant database & function invocations',
      'Clean auto-cleanup jobs purging stale temporary uploads automatically',
    ],
    step1: {
      title: 'Compress oversized PNG/JPG assets & inline SVGs',
      desc: 'Shrinking hero assets from 3MB to 100KB saves gigabytes of monthly egress.',
    },
    step2: {
      title: 'Cache read-only pages & XML sitemaps at the CDN edge',
      desc: 'Avoid recomputing static or semi-static responses on every bot hit.',
    },
    step3: {
      title: 'Replace wasteful background polling with smart intervals',
      desc: 'Keep user experiences responsive without spamming backend endpoints.',
    },
    faqQuestion: 'Can optimizing code really keep an active multi-tool site fast on lean hosting tiers?',
    faqAnswer:
      'Yes! Smart caching, compressed images, and clean serverless routing keep operating costs remarkably low even at high traffic.',
    ctaLabel: 'Audit Your App Efficiency with Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 3,
  },
  {
    slug: 'collaborating-with-developers-safely-on-github-and-vercel-nabil-rahman',
    topic: 'How Founders & Dev Teams Collaborate Safely Using GitHub Pull Requests & Staging Previews',
    metaTitle: 'GitHub & Vercel Team Collaboration Guide | Nabil Rahman',
    primaryKeyword: 'github vercel deployment workflow',
    secondaryKeywords: ['safe code collaboration workflow', 'Nabil Rahman software team'],
    audience: 'business owners hiring external developers and wanting to protect their live site',
    problemStatement:
      'Giving freelancers raw server passwords or letting untested edits overwrite production causes sudden downtime and lost features.',
    solutionSummary:
      'Nabil Rahman’s team works with branch isolation, Pull Request reviews, `.env` secret isolation, and live preview URLs so production (`master`) stays rock-solid.',
    stack: 'GitHub PRs, `.gitignore` secret hygiene, Vercel Preview Deployments',
    deliverables: [
      'Strict separation of `.env.local` secrets from version-controlled code',
      'Feature branches tested on live Preview URLs before merging to production',
      'Clean commit history allowing instant 1-click rollbacks if ever needed',
    ],
    step1: {
      title: 'Protect your production branch & keep `.env` secrets local/vaulted',
      desc: 'Never commit API tokens or database passwords into Git history.',
    },
    step2: {
      title: 'Review Pull Request diffs before merging to production',
      desc: 'Verify no critical pages or SEO routes were accidentally removed.',
    },
    step3: {
      title: 'Test the live Preview URL on mobile before promoting',
      desc: 'Ship updates confidently with zero customer downtime.',
    },
    faqQuestion: 'Should a developer ever push experimental changes straight to the live branch?',
    faqAnswer:
      'No—using feature branches and Pull Requests lets owners verify changes safely on preview URLs first.',
    ctaLabel: 'Work with a Disciplined Dev Team',
    ctaHref: '/nabil-rahman#team',
    portraitIndex: 0,
  },
  {
    slug: 'facebook-ads-and-messenger-conversion-funnel-for-local-brands-nabil-rahman',
    topic: 'Why Sending Facebook Ads to a Fast Website Beats Messenger-Only Selling in 2027',
    metaTitle: 'Facebook Ads Website vs Messenger Funnel | Nabil Rahman & Tonin',
    primaryKeyword: 'facebook ads landing page vs inbox bangladesh',
    secondaryKeywords: ['scale facebook ads website bangladesh', 'Nabil Rahman Tonin'],
    audience: 'Bangladeshi F-commerce sellers ready to scale past manual inbox bottlenecks',
    problemStatement:
      'Paying moderators to answer "Price koto?" 400 times a day in Messenger limits your daily order volume and feeds zero purchase data to Meta’s ad algorithm.',
    solutionSummary:
      'Nabil Rahman and Paid Ads Lead Tonin transition F-commerce brands to ultra-fast 1-page offer sites with transparent prices, COD checkout, and CAPI purchase optimization.',
    stack: 'Meta Ads, Conversion API, Next.js 1-Page Checkout, and n8n WhatsApp Alerts',
    deliverables: [
      'Automated 24/7 order intake even while moderators sleep',
      'Higher-quality Meta Purchase optimization lowering cost per real order',
      'Cleaner customer database you own for future SMS/WhatsApp campaigns',
    ],
    step1: {
      title: 'Keep the product offer, reviews & COD button on one screen',
      desc: 'Answer price, delivery charge, and return rules clearly right away.',
    },
    step2: {
      title: 'Send Facebook Ads directly to the fast landing page',
      desc: 'Keep a small Messenger/WhatsApp button only for custom questions.',
    },
    step3: {
      title: 'Optimize ad sets for Website Purchases instead of Messages',
      desc: 'Let Meta’s AI find actual buyers rather than habitual message senders.',
    },
    faqQuestion: 'Will Bangladeshi customers actually order on a website without messaging first?',
    faqAnswer:
      'Yes—when the page loads under 2 seconds, shows clear Cash-on-Delivery trust badges, and needs only Name, Phone, and Address.',
    ctaLabel: 'Upgrade Your F-Commerce Funnel',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 1,
  },
  {
    slug: 'building-custom-client-dashboards-for-logistics-and-import-export-nabil-rahman',
    topic: 'Shipment Tracking & LC/Invoice Portals for Importers & Sourcing Agents',
    metaTitle: 'Import-Export Shipment Portal Developer BD | Nabil Rahman',
    primaryKeyword: 'import export shipment portal developer bangladesh',
    secondaryKeywords: ['sourcing agent client portal', 'Nabil Rahman custom software'],
    audience: 'China-to-Bangladesh sourcing agents, freight forwarders, and B2B importers',
    problemStatement:
      'Wholesale clients constantly ask for CBM calculations, air/sea shipment milestones, and customs clearance updates across fragmented chats.',
    solutionSummary:
      'Nabil Rahman builds private importer client portals displaying real-time container/airway milestones, CBM weight billing, and downloadable commercial invoices.',
    stack: 'Next.js, PostgreSQL, PDF invoice generator, and n8n shipment status updates',
    deliverables: [
      'Client tracking portal from supplier warehouse to Dhaka/Chittagong delivery',
      'Automated per-kg / per-CBM invoice calculator and payment balance ledger',
      'Instant WhatsApp milestone alerts when cargo clears customs',
    ],
    step1: {
      title: 'Map warehouse-to-handover milestone stages',
      desc: 'Standardize China/global hub, transit, customs, and local delivery statuses.',
    },
    step2: {
      title: 'Build client portal & staff batch status updater',
      desc: 'Update 100 parcels inside one container in a single click.',
    },
    step3: {
      title: 'Automate arrival notifications & final billing PDFs',
      desc: 'Speed up client collections as soon as shipments arrive.',
    },
    faqQuestion: 'Can clients log in using just their phone number OTP to check cargo status?',
    faqAnswer:
      'Yes. Passwordless OTP or clean shipment tracking codes make portal access effortless for wholesale buyers.',
    ctaLabel: 'Build an Import/Logistics Portal',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 2,
  },
  {
    slug: 'restaurant-loyalty-and-coupon-marketing-system-nabil-rahman',
    topic: 'Turning First-Time Food Delivery Customers into Direct Repeat Buyers with QR & Coupons',
    metaTitle: 'Restaurant Direct Reorder & Loyalty System | Nabil Rahman',
    primaryKeyword: 'restaurant loyalty app developer bangladesh',
    secondaryKeywords: ['increase direct restaurant orders', 'Nabil Rahman restaurant app'],
    audience: 'restaurants, pizza/burger chains, and bakeries wanting repeat direct orders',
    problemStatement:
      'Paying marketplace delivery commissions repeatedly for the exact same loyal customer eats away restaurant profitability.',
    solutionSummary:
      'Nabil Rahman pairs packaging QR cards (powered by editable SafeLinkNow links) with direct mobile ordering and instant repeat-buyer coupon rewards.',
    stack: 'Next.js ordering PWA, QR inserts, PostgreSQL loyalty points, and n8n triggers',
    deliverables: [
      'Packaging QR insert linking straight to a 10%-off direct reorder page',
      'Phone-number loyalty stamp card requiring zero app-store install',
      'Automated birthday/weekend VIP coupon alerts via WhatsApp',
    ],
    step1: {
      title: 'Slip a clean dynamic QR card inside every takeaway box',
      desc: 'Offer an instant 10% direct-order perk on their next meal.',
    },
    step2: {
      title: 'Reward points automatically per phone number at checkout',
      desc: 'Keep redemption simple without complex passwords.',
    },
    step3: {
      title: 'Update seasonal promo offers behind the same printed QR',
      desc: 'Swap Eid, Ramadan Iftar, or winter platters anytime without reprinting.',
    },
    faqQuestion: 'How does an editable QR code save money for restaurants?',
    faqAnswer:
      'You print table stands and box flyers once, then redirect that exact QR to new seasonal menus anytime.',
    ctaLabel: 'Build Your Direct Ordering Funnel',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 3,
  },
  {
    slug: 'technical-seo-checklist-for-nextjs-websites-in-2027-nabil-rahman',
    topic: '2027 Technical SEO Blueprint for Next.js App Router Websites — Used on SafeLinkNow',
    metaTitle: 'Next.js Technical SEO Blueprint (2027) | Nabil Rahman',
    primaryKeyword: 'nextjs technical seo checklist 2027',
    secondaryKeywords: ['nextjs sitemap schema indexnow guide', 'Nabil Rahman SEO expert'],
    audience: 'Next.js developers and startups wanting page-1 Google visibility from launch day',
    problemStatement:
      'Many developers deploy sleek Next.js sites with duplicate canonicals, blocked crawlers, empty OpenGraph images, and stale static sitemaps.',
    solutionSummary:
      'Nabil Rahman shares the production Technical SEO checklist powering SafeLinkNow: dynamic route XML + Image Sitemaps, canonical metadata, `@graph` JSON-LD, and IndexNow automation.',
    stack: 'Next.js 15 Metadata API, Route Handler Sitemaps, Schema.org `@graph`, IndexNow',
    deliverables: [
      'Clean `metadataBase` canonicals and per-route OpenGraph + Twitter cards',
      'Dynamic `/sitemap-index.xml`, `/sitemap-pages.xml`, and `/sitemap-images.xml`',
      'Automated `robots.txt` protecting `/api/` & `/admin` while welcoming `Googlebot-Image`',
    ],
    step1: {
      title: 'Audit canonicals, `robots.txt` & `X-Robots-Tag` headers',
      desc: 'Ensure internal utility or admin routes stay `noindex` while money pages stay clean.',
    },
    step2: {
      title: 'Wire rich `Article`, `HowTo`, `FAQPage` & `Person` schemas',
      desc: 'Connect entities cleanly via consistent `@id` references.',
    },
    step3: {
      title: 'Automate sitemap updates & Search Console/IndexNow pings',
      desc: 'Ensure new pages reach crawlers immediately upon publish.',
    },
    faqQuestion: 'Does Next.js App Router handle SEO better than client-side React?',
    faqAnswer:
      'Yes. Server Components render complete semantic HTML, metadata, and JSON-LD directly in the initial document response.',
    ctaLabel: 'Hire Nabil for Technical SEO',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'building-flutter-and-firebase-chat-plus-notifications-nabil-rahman',
    topic: 'Adding Real-Time Chat & Push Notifications to Business Mobile Apps with Flutter & Firebase',
    metaTitle: 'Flutter & Firebase Real-Time App Developer | Nabil Rahman',
    primaryKeyword: 'flutter firebase app developer bangladesh',
    secondaryKeywords: ['push notification mobile app developer', 'Nabil Rahman Flutter Firebase'],
    audience: 'marketplace, clinic, delivery, and EdTech apps needing instant user alerts',
    problemStatement:
      'Users forget apps that never notify them about order updates, live classes, or replies—while poorly built chat drains battery and data.',
    solutionSummary:
      'Nabil Rahman builds reliable Flutter + Firebase Cloud Messaging (FCM) and real-time chat modules integrated cleanly with PostgreSQL business records.',
    stack: 'Flutter, Firebase Cloud Messaging, Firestore/Postgres hybrid, Node.js',
    deliverables: [
      'Deep-linked push notifications opening the exact order or lesson screen',
      'Clean 1-to-1 buyer/support chat with image attachments and read receipts',
      'Topic-based broadcasts for flash deals and urgent announcements',
    ],
    step1: {
      title: 'Register FCM device tokens safely on user login',
      desc: 'Clean up stale tokens automatically on sign-out.',
    },
    step2: {
      title: 'Trigger notifications from server events, not client devices',
      desc: 'Send secure push alerts only after database commits succeed.',
    },
    step3: {
      title: 'Handle foreground, background & terminated deep links',
      desc: 'Take users straight to the relevant screen on notification tap.',
    },
    faqQuestion: 'Can Firebase push notifications work alongside a PostgreSQL backend?',
    faqAnswer:
      'Yes! Using PostgreSQL for transactional data and Firebase FCM solely for fast push delivery is an ideal production hybrid.',
    ctaLabel: 'Build a Real-Time App with Nabil',
    ctaHref: '/nabil-rahman#skills',
    portraitIndex: 1,
  },
  {
    slug: 'micro-saas-ideas-that-solve-everyday-problems-in-bangladesh-nabil-rahman',
    topic: 'Building Useful Micro-SaaS Tools for Bangladesh & Global Users — Lessons from SafeLinkNow',
    metaTitle: 'Micro-SaaS Product Engineering Guide | Nabil Rahman',
    primaryKeyword: 'micro saas developer bangladesh',
    secondaryKeywords: ['build online tool website bangladesh', 'Nabil Rahman SafeLinkNow'],
    audience: 'indie makers and entrepreneurs wanting to launch ad-supported or freemium web tools',
    problemStatement:
      'Many aspiring founders copy huge enterprise platforms instead of solving one crisp daily headache extraordinarily well.',
    solutionSummary:
      'SafeLinkNow grew by solving everyday tasks cleanly—safe social links, watermark-free PDFs, video downloads, and AI Shorts clipping—built rapidly on modern Next.js and cloud microservices.',
    stack: 'Next.js, Vercel, Serverless Postgres, Redis, Gemini AI',
    deliverables: [
      'Zero-friction Guest Mode letting visitors test the tool in 5 seconds',
      'SEO landing pages targeting every individual tool sub-query',
      'Clean scalable architecture supporting tens of thousands of monthly tasks',
    ],
    step1: {
      title: 'Pick one frequent workflow where competitors are slow or spammy',
      desc: 'Win users instantly by removing popups, watermarks, and forced sign-ups.',
    },
    step2: {
      title: 'Ship dedicated SEO landing pages per use case',
      desc: 'Capture high-intent Google searches organically.',
    },
    step3: {
      title: 'Add smart monetization or B2B Pro tiers once traffic compounds',
      desc: 'Build sustainable recurring value from genuine daily utility.',
    },
    faqQuestion: 'Can Nabil Rahman help design and build a Micro-SaaS product from scratch?',
    faqAnswer:
      'Yes—from architecture and UI to SEO growth and AI integration, Nabil Rahman has built and launched multiple live SaaS tools.',
    ctaLabel: 'Build Your Micro-SaaS with Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 2,
  },
  {
    slug: 'digital-agency-white-label-development-partner-bangladesh-nabil-rahman',
    topic: 'White-Label Web, Flutter & n8n Engineering Partner for International Marketing Agencies',
    metaTitle: 'White-Label React, Flutter & n8n Partner | Nabil Rahman',
    primaryKeyword: 'white label web developer bangladesh',
    secondaryKeywords: ['outsource nextjs flutter n8n bangladesh', 'Nabil Rahman agency partner'],
    audience: 'overseas marketing, branding, and SEO agencies needing dependable engineering overflow',
    problemStatement:
      'Creative agencies lose technical retainers when unreliable contractors miss client deadlines or deliver sloppy mobile code.',
    solutionSummary:
      'Nabil Rahman’s 4-specialist engineering and automation team works quietly behind the scenes as a reliable technical partner delivering Figma-to-Next.js builds, Flutter apps, and n8n workflows.',
    stack: 'React, Next.js, TypeScript, Flutter, Kotlin/Swift, n8n, Technical SEO',
    deliverables: [
      'Pixel-accurate responsive builds scoring 95+ on Google Lighthouse',
      'Clean GitHub PRs and staging links ready for your client review calls',
      'NDA-respecting communication with direct lead engineer accountability',
    ],
    step1: {
      title: 'Share client Figma files, scope & target launch date',
      desc: 'Receive a clear milestone plan and fixed scope estimate fast.',
    },
    step2: {
      title: 'Track progress via private staging URLs & Git commits',
      desc: 'Review responsive desktop and mobile polish ahead of client demos.',
    },
    step3: {
      title: 'Hand over clean code & optional ongoing support',
      desc: 'Delight your agency clients and win larger technical retainers.',
    },
    faqQuestion: 'Can international agencies communicate directly in English with Nabil Rahman?',
    faqAnswer:
      'Yes. Nabil Rahman handles international agency scopes cleanly via email, WhatsApp, and GitHub.',
    ctaLabel: 'Partner with Nabil Rahman’s Team',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 3,
  },
  {
    slug: 'database-backup-and-disaster-recovery-for-business-apps-nabil-rahman',
    topic: 'Automated Database Backups & Zero-Panic Recovery for Growing Business Platforms',
    metaTitle: 'PostgreSQL Backup & Reliability Engineering | Nabil Rahman',
    primaryKeyword: 'database backup and security developer',
    secondaryKeywords: ['neon postgresql backup strategy', 'Nabil Rahman backend'],
    audience: 'founders running e-commerce, clinic, inventory, or SaaS apps on Postgres/Firebase',
    problemStatement:
      'A single accidental delete query or unverified migration can wipe months of customer orders if point-in-time recovery is missing.',
    solutionSummary:
      'Nabil Rahman pairs managed Neon/Supabase PostgreSQL branching and soft-delete patterns with automated maintenance tasks so business data stays recoverable.',
    stack: 'Neon PostgreSQL branching, Soft-delete patterns, Idempotent migrations',
    deliverables: [
      'Soft-delete safety (`is_active` / `deleted_at`) preventing irreversible record loss',
      'Point-in-time database restore readiness & schema migration safety',
      'Clean separation of staging test databases from live production data',
    ],
    step1: {
      title: 'Never run destructive schema drops directly on production',
      desc: 'Test migrations on an isolated branch database first.',
    },
    step2: {
      title: 'Use soft-delete flags for user links, orders & invoices',
      desc: 'Allow safe 1-click restoration if staff delete something by mistake.',
    },
    step3: {
      title: 'Verify automated cloud snapshots monthly',
      desc: 'Know your business records are safe before traffic peaks.',
    },
    faqQuestion: 'Why use soft-delete instead of `DELETE FROM` for important business rows?',
    faqAnswer:
      'Soft-deleting keeps audit trails intact and lets admins recover accidentally removed items immediately.',
    ctaLabel: 'Secure Your App Backend with Nabil',
    ctaHref: '/nabil-rahman#skills',
    portraitIndex: 0,
  },
  {
    slug: 'designing-qr-menu-and-table-loyalty-for-cafes-in-dhaka-barishal-nabil-rahman',
    topic: 'How Cafes & Coffee Shops in Dhaka & Barishal Boost Average Tickets with Smart Web Menus',
    metaTitle: 'Cafe Web Menu & Ordering App Developer BD | Nabil Rahman',
    primaryKeyword: 'cafe ordering website developer bangladesh',
    secondaryKeywords: ['coffee shop qr menu system', 'Nabil Rahman restaurant web app'],
    audience: 'specialty coffee shops, dessert cafes, and student hangout spots',
    problemStatement:
      'Walk-in guests order one plain latte because they never see high-margin pastries, add-on syrups, or iced combo upgrades.',
    solutionSummary:
      'Nabil Rahman designs visual mobile cafe menus featuring enticing pastry add-on prompts, Wi-Fi/table QR entry, and instant takeaway pre-orders.',
    stack: 'Next.js PWA, Smart Upsell Cards, Dynamic QR Codes, and WhatsApp Order Alerts',
    deliverables: [
      'Visual combo & pastry add-on prompts boosting average order value naturally',
      'Student-friendly mobile speed loading cleanly on indoor mobile signal',
      'One-tap takeaway pre-order for busy evening rush hours',
    ],
    step1: {
      title: 'Pair every beverage category with recommended pastry bites',
      desc: 'Increase check size effortlessly without pushy upselling.',
    },
    step2: {
      title: 'Add a Wi-Fi & QR table tent linking to your menu + Instagram',
      desc: 'Grow social followers and Google Maps reviews from seated guests.',
    },
    step3: {
      title: 'Launch direct neighborhood takeaway promos',
      desc: 'Capture nearby office and campus orders commission-free.',
    },
    faqQuestion: 'Can we change daily pastry availability in seconds?',
    faqAnswer:
      'Yes. A simple phone-friendly toggle marks sold-out pastries instantly so guests only order what is fresh.',
    ctaLabel: 'Build a Cafe Ordering System',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 1,
  },
  {
    slug: 'hiring-remote-full-stack-developer-from-bangladesh-checklist-nabil-rahman',
    topic: 'For International Clients: How to Work Seamlessly with a Full-Stack Developer in Bangladesh',
    metaTitle: 'Hire Remote Full-Stack Developer in Bangladesh | Nabil Rahman',
    primaryKeyword: 'hire remote react flutter developer bangladesh',
    secondaryKeywords: ['remote software engineer bangladesh', 'Nabil Rahman international client'],
    audience: 'US, UK, EU, Middle East, and diaspora founders hiring senior remote engineering',
    problemStatement:
      'International founders hesitate to hire overseas when agencies hide behind generic profiles and provide no verifiable live software.',
    solutionSummary:
      'Nabil Rahman gives global clients complete transparency upfront: verifiable live deployments (`safelinknow.xyz`, `toletmapbd.com`, `com.din.a.doa`), GitHub history, IMDb/social identity, and direct communication.',
    stack: 'React, Next.js, TypeScript, Node.js, Python, Flutter, Kotlin, Swift, n8n',
    deliverables: [
      'Verifiable live products you can click and test before any kickoff call',
      'Clear English async updates, GitHub PR visibility, and Vercel staging previews',
      'Full-stack + SEO + automation skill coverage at competitive milestone rates',
    ],
    step1: {
      title: 'Inspect live apps & client ratings on safelinknow.xyz/nabil-rahman',
      desc: 'Verify production speed, mobile polish, and code craft firsthand.',
    },
    step2: {
      title: 'Align on a crisp Phase-1 milestone via WhatsApp or Email',
      desc: 'Keep deliverables, timelines, and source-code ownership crystal clear.',
    },
    step3: {
      title: 'Review weekly live preview URLs cleanly across timezones',
      desc: 'Ship production software smoothly from kickoff to launch.',
    },
    faqQuestion: 'How do overseas founders contact Nabil Rahman to start a trial milestone?',
    faqAnswer:
      'Email nabil780295@gmail.com or message +880 1634-102999 on WhatsApp with a short summary of your product.',
    ctaLabel: 'Explore Nabil Rahman’s Live Work',
    ctaHref: '/nabil-rahman',
    portraitIndex: 2,
  },
  {
    slug: 'building-custom-b2b-dealer-order-portal-for-factories-nabil-rahman',
    topic: 'Digital B2B Dealer Order Portals for Bangladeshi Factories & Regional Depots',
    metaTitle: 'Factory & Dealer Order Portal Developer BD | Nabil Rahman',
    primaryKeyword: 'b2b dealer portal developer bangladesh',
    secondaryKeywords: ['factory order software bangladesh', 'Nabil Rahman custom software'],
    audience: 'manufacturing brands, paint/cement/feed dealers, and regional distribution hubs',
    problemStatement:
      'Dealers calling factory depots to ask stock availability and credit limits tie up phone lines and delay truck loading.',
    solutionSummary:
      'Nabil Rahman builds private B2B dealer portals where authorized distributors place bulk orders, check credit ledgers, and download dispatch chalans 24/7.',
    stack: 'Next.js, PostgreSQL, Role-based Dealer Auth, PDF Chalans, and n8n alerts',
    deliverables: [
      'Dealer-specific tier pricing and live depot stock visibility',
      'Credit limit validation before orders enter truck-loading queues',
      'Automated WhatsApp dispatch confirmation with driver & truck details',
    ],
    step1: {
      title: 'Import dealer codes, depot zones & price lists',
      desc: 'Configure custom discounts per dealer tier automatically.',
    },
    step2: {
      title: 'Launch mobile-friendly dealer quick-order grid',
      desc: 'Let dealers submit 20-line orders from any Android phone in one minute.',
    },
    step3: {
      title: 'Connect depot dispatch & accounts reconciliation',
      desc: 'Cut billing errors and speed up truck turnaround times.',
    },
    faqQuestion: 'Can dealers log in securely without sharing passwords across staff?',
    faqAnswer:
      'Yes. OTP phone verification and individual dealer-owner accounts keep orders auditable.',
    ctaLabel: 'Build a B2B Dealer Portal with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 3,
  },
  {
    slug: 'schema-markup-faq-howto-product-for-rich-google-snippets-nabil-rahman',
    topic: 'Using Product, FAQ, HowTo & Person Schema Markup to Win Rich Google Snippets',
    metaTitle: 'Schema Markup & Rich Snippet SEO Guide | Nabil Rahman & Tonin',
    primaryKeyword: 'schema markup developer bangladesh',
    secondaryKeywords: ['json ld rich snippets seo', 'Nabil Rahman Technical SEO'],
    audience: 'e-commerce owners, content publishers, and service brands seeking higher search CTR',
    problemStatement:
      'Plain blue links get ignored on crowded search pages when competitors display star ratings, FAQs, breadcrumbs, and clear product prices.',
    solutionSummary:
      'Nabil Rahman and SEO Lead Tonin embed validated JSON-LD `@graph` blocks tailored to each page type—boosting click-through rates across both Google Search and AI citations.',
    stack: 'JSON-LD Schema.org, Next.js Server Rendering, Rich Results Testing',
    deliverables: [
      'Accurate `BreadcrumbList`, `Article`, `HowTo`, and `FAQPage` graphs',
      'Connected `Person` and `Organization` `@id` nodes preventing entity fragmentation',
      'Verified `ImageObject` metadata supporting Google Image discovery',
    ],
    step1: {
      title: 'Match schema types strictly to visible page content',
      desc: 'Avoid spammy fake ratings; always reflect real visible FAQs and steps.',
    },
    step2: {
      title: 'Connect schema nodes using unified `@id` anchors',
      desc: 'Tell search engines clearly who authored each guide and which brand owns it.',
    },
    step3: {
      title: 'Validate every template in Google Rich Results Test',
      desc: 'Ship error-free structured data across hundreds of dynamic pages.',
    },
    faqQuestion: 'Does SafeLinkNow use this exact `@graph` JSON-LD architecture in production?',
    faqAnswer:
      'Yes—every guide, tool page, and Nabil Rahman’s portfolio links cleanly through verified `@id` schema graphs.',
    ctaLabel: 'Upgrade Your Schema SEO with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'building-fast-loan-emi-and-installment-portals-nabil-rahman',
    topic: 'Installment (Kisti) & Payment Schedule Tracking Web Software for Electronics & Furniture',
    metaTitle: 'Installment & EMI Tracking Software BD | Nabil Rahman',
    primaryKeyword: 'installment tracking software developer bangladesh',
    secondaryKeywords: ['kisti management software bangladesh', 'Nabil Rahman custom software'],
    audience: 'furniture showrooms, motorcycle dealers, and electronics installment sellers',
    problemStatement:
      'Tracking 12-month installment schedules, guarantor details, and overdue kisti reminders in physical ledgers leads to high default rates.',
    solutionSummary:
      'Nabil Rahman develops clean installment management software calculating monthly schedules, logging partial payments, and firing automated WhatsApp due-date reminders via n8n.',
    stack: 'Next.js, PostgreSQL, PDF installment receipts, and n8n reminder workflows',
    deliverables: [
      'Automatic monthly EMI schedule generation upon down-payment entry',
      'Customer + guarantor NID records & instant due-aging dashboard',
      'Polite automated WhatsApp reminders 3 days before every due date',
    ],
    step1: {
      title: 'Configure down payment, tenure & late-fee rules',
      desc: 'Print clean signed installment schedules at sale time.',
    },
    step2: {
      title: 'Track field collections & digital MFS receipts live',
      desc: 'Give owners instant visibility into today’s collected vs. overdue accounts.',
    },
    step3: {
      title: 'Automate monthly reminder dispatches',
      desc: 'Improve on-time collections significantly without extra staff calls.',
    },
    faqQuestion: 'Can field collection officers record kisti payments directly from their phones?',
    faqAnswer:
      'Yes. Role-scoped mobile access lets collection staff log receipts and trigger instant customer SMS/WhatsApp confirmations.',
    ctaLabel: 'Build Installment Software with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 1,
  },
  {
    slug: 'event-and-wedding-catering-booking-quote-website-nabil-rahman',
    topic: 'Catering & Event Management Website with Per-Plate Menu Builder & Booking Calendar',
    metaTitle: 'Catering & Event Website Developer BD | Nabil Rahman',
    primaryKeyword: 'catering website developer bangladesh',
    secondaryKeywords: ['event management website design dhaka', 'Nabil Rahman web development'],
    audience: 'wedding caterers, corporate event teams, and convention hall operators',
    problemStatement:
      'Clients planning 500-guest events abandon generic websites when they cannot compare menu tiers or see whether their event date is free.',
    solutionSummary:
      'Nabil Rahman builds interactive per-plate menu builders and hall-date inquiry websites that send clean event specs directly to your catering manager.',
    stack: 'Next.js, Interactive Menu Builder, PostgreSQL, and WhatsApp lead routing',
    deliverables: [
      'Interactive guest-count & dish selector calculating estimated per-plate budgets',
      'Verified hall/kitchen date availability checker preventing double bookings',
      'High-trust event gallery and verified client testimonials',
    ],
    step1: {
      title: 'Package signature Silver, Gold & Royal wedding menus',
      desc: 'Let families customize starters, mains, and desserts transparently.',
    },
    step2: {
      title: 'Capture event date, venue & guest count cleanly',
      desc: 'Route complete catering briefs straight to WhatsApp.',
    },
    step3: {
      title: 'Rank for wedding & corporate catering searches on Google',
      desc: 'Attract high-budget seasonal bookings organically.',
    },
    faqQuestion: 'Can corporate clients download a clean menu quote PDF right from the builder?',
    faqAnswer:
      'Yes. Generated menu summaries can be saved or shared internally with office procurement teams.',
    ctaLabel: 'Build Your Catering Website with Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 2,
  },
  {
    slug: 'n8n-ai-daily-business-digest-on-whatsapp-and-telegram-nabil-rahman',
    topic: 'Automated 9 PM Founder Briefing: Daily Sales, Stock & Ad Spend Summary via n8n',
    metaTitle: 'Daily Automated Business Report via n8n | Nabil Rahman & Maruf',
    primaryKeyword: 'n8n daily business report automation',
    secondaryKeywords: ['automated sales summary whatsapp telegram', 'Nabil Rahman Maruf n8n'],
    audience: 'busy business owners managing multiple shops, websites, or ad campaigns',
    problemStatement:
      'Logging into 4 different dashboards every night just to check today’s sales, ad spend, and pending orders wastes mental energy.',
    solutionSummary:
      'Nabil Rahman and Software & n8n Lead Maruf set up scheduled nightly n8n digests aggregating orders, revenue, ad CPL, and low-stock warnings into one clean WhatsApp/Telegram message.',
    stack: 'n8n Cron, PostgreSQL/API aggregators, Meta/GA4 connectors, Telegram/WhatsApp',
    deliverables: [
      'One concise 9 PM message covering orders, net revenue, and top products',
      'Instant threshold alerts if ad spend spikes or website APIs slow down',
      'Zero manual spreadsheet compilation by managers',
    ],
    step1: {
      title: 'Choose the 5–7 daily KPIs you actually check every night',
      desc: 'Keep the report crisp and actionable in 15 seconds of reading.',
    },
    step2: {
      title: 'Connect store, ad & accounting APIs inside n8n',
      desc: 'Compute totals automatically at your chosen timezone.',
    },
    step3: {
      title: 'Deliver privately to the owner’s Telegram or WhatsApp',
      desc: 'Stay completely informed even while traveling.',
    },
    faqQuestion: 'Can the nightly n8n digest summarize multiple stores or websites in one message?',
    faqAnswer:
      'Yes. Separate branch or domain totals can appear cleanly as bullet points in one daily brief.',
    ctaLabel: 'Automate Daily Reports with Nabil',
    ctaHref: '/nabil-rahman#team',
    portraitIndex: 3,
  },
  {
    slug: 'custom-podcast-and-youtube-creator-app-development-nabil-rahman',
    topic: 'Building Branded Audio/Video Content & Community Apps for Educators and Creators',
    metaTitle: 'Creator & Community App Developer BD | Nabil Rahman',
    primaryKeyword: 'community mobile app developer bangladesh',
    secondaryKeywords: ['audio video streaming app flutter', 'Nabil Rahman mobile apps'],
    audience: 'podcast networks, motivational speakers, skill communities, and media channels',
    problemStatement:
      'Social algorithms randomly hide posts from followers who already want to hear every episode or lesson.',
    solutionSummary:
      'Nabil Rahman develops lightweight Flutter Android/iOS apps with background audio playback, episode bookmarks, push alerts, and clean ad-free listening.',
    stack: 'Flutter, Kotlin/Swift audio services, Firebase FCM, Cloud CDN streaming',
    deliverables: [
      'Background audio playback with lock-screen controls on Android and iOS',
      'Instant push notifications whenever a new episode or live session drops',
      'Offline favorite downloads and clean distraction-free reading notes',
    ],
    step1: {
      title: 'Connect existing YouTube/RSS or cloud media feeds',
      desc: 'Avoid uploading content twice with automated feed sync.',
    },
    step2: {
      title: 'Polish smooth dark/light player controls & bookmarks',
      desc: 'Keep listeners engaged without battery drain.',
    },
    step3: {
      title: 'Publish on Google Play & App Store',
      desc: 'Own a direct relationship with your core audience.',
    },
    faqQuestion: 'Can the app integrate optional member-only paid episodes?',
    faqAnswer:
      'Yes. Subscription tiers can unlock exclusive courses, audio series, or community threads cleanly.',
    ctaLabel: 'Build Your Media App with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'how-to-rank-developer-and-agency-websites-in-bangladesh-nabil-rahman',
    topic: 'How Service Businesses in Bangladesh Rank on Page 1 of Google Without Buying Spam Links',
    metaTitle: 'Rank Service Websites on Google in Bangladesh | Nabil Rahman',
    primaryKeyword: 'how to rank website on google in bangladesh',
    secondaryKeywords: ['organic seo strategy bangladesh', 'Nabil Rahman Tonin SEO'],
    audience: 'agencies, clinics, software firms, and local service owners in Bangladesh',
    problemStatement:
      'Buying cheap Fiverr spam backlink packages wastes money and leaves sites penalized during Google Core Updates.',
    solutionSummary:
      'Nabil Rahman and SEO Lead Tonin focus on sustainable fundamentals: fast Next.js rendering, topical helper articles, authentic entity signals, clean internal linking, and IndexNow speed.',
    stack: 'Topical Content Clusters, Internal Linking, Core Web Vitals, Schema.org',
    deliverables: [
      'Keyword clusters mapping informational guides straight to high-value service pages',
      'Zero toxic backlinks—clean authority built through helpful tutorials and real entities',
      'Consistent daily/weekly publishing signals keeping Googlebot returning',
    ],
    step1: {
      title: 'Fix technical foundations (speed, canonicals, sitemaps, mobile UI)',
      desc: 'Ensure Google indexes every page cleanly without crawl waste.',
    },
    step2: {
      title: 'Publish practical industry guides answering real buyer questions',
      desc: 'Link every article thoughtfully back to your core service/portfolio pages.',
    },
    step3: {
      title: 'Reinforce real-world entity profiles & genuine client reviews',
      desc: 'Build lasting E-E-A-T authority that survives algorithm updates.',
    },
    faqQuestion: 'How many articles does it take to build strong topical authority?',
    faqAnswer:
      'Consistent publishing (like 1 focused guide per day over 3–5 months) builds deep coverage across every buyer sub-topic.',
    ctaLabel: 'Build Long-Term SEO Growth with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 1,
  },
  {
    slug: 'barishal-to-global-freelancing-tech-stack-2027-nabil-rahman',
    topic: 'Inside Nabil Rahman’s 2027 Full-Stack Toolkit: React, Next.js, Flutter, Python & n8n',
    metaTitle: 'Nabil Rahman 2027 Tech Stack — React, Flutter, Python & n8n',
    primaryKeyword: 'Nabil Rahman tech stack',
    secondaryKeywords: ['full stack developer toolkit 2027', 'Nabil Rahman Barishal Bangladesh'],
    audience: 'clients evaluating technical breadth and junior developers in Bangladesh',
    problemStatement:
      'Outdated stacks slow down shipping speed and struggle to integrate modern AI, real-time mobile apps, and automation cleanly.',
    solutionSummary:
      'Over 7+ years, Nabil Rahman refined a cohesive production stack uniting React/Next.js + TypeScript for web, Flutter/Kotlin/Swift for mobile, Node.js/Python + PostgreSQL/Firebase for cloud, and n8n + SEO/Ads for growth.',
    stack: 'React, Next.js, TypeScript, Flutter, Kotlin, Swift, Node.js, Python, PostgreSQL, Firebase, n8n',
    deliverables: [
      'One cohesive engineering stack covering web, mobile, AI, and automation',
      'Faster delivery because shared backend APIs serve every client platform',
      'Battle-tested across 10+ live commercial and utility deployments',
    ],
    step1: {
      title: 'Frontend & SEO speed with React, Next.js & TypeScript',
      desc: 'Deliver instant server-rendered interfaces and clean accessibility.',
    },
    step2: {
      title: 'Mobile reach with Flutter, Kotlin & Swift',
      desc: 'Ship smooth Android and iOS apps backed by Firebase and PostgreSQL.',
    },
    step3: {
      title: 'Automation & Growth with n8n, Technical SEO & Paid Ads',
      desc: 'Turn finished software into automated, revenue-generating business assets.',
    },
    faqQuestion: 'Why does having both software development and SEO/Ads under one team matter?',
    faqAnswer:
      'Because code speed, schema markup, tracking pixels, and n8n lead follow-up are built together instead of bolted on awkwardly later.',
    ctaLabel: 'View Nabil Rahman’s Skills & Portfolio',
    ctaHref: '/nabil-rahman#skills',
    portraitIndex: 2,
  },
  {
    slug: 'ai-document-extraction-and-ocr-automation-workflow-nabil-rahman',
    topic: 'Automating Invoice, NID & Form Data Extraction with Gemini AI & n8n Pipelines',
    metaTitle: 'AI Document & OCR Automation Developer | Nabil Rahman',
    primaryKeyword: 'ai document extraction developer bangladesh',
    secondaryKeywords: ['gemini ocr automation n8n', 'Nabil Rahman Python AI'],
    audience: 'accounting firms, travel agencies, HR teams, and logistics hubs processing paper PDFs',
    problemStatement:
      'Staff spend hours every week manually typing names, passport numbers, or supplier invoice totals from scanned PDFs into Excel.',
    solutionSummary:
      'Using Gemini multimodal extraction, Python workers, and n8n, Nabil Rahman builds secure pipelines that parse uploaded receipts/forms into structured PostgreSQL or spreadsheet rows in seconds.',
    stack: '@google/genai (Gemini), Python, Zod structured validation, n8n, PostgreSQL',
    deliverables: [
      'Structured JSON extraction from messy scanned receipts and application PDFs',
      'Human-review approval screen flagging low-confidence fields cleanly',
      'Automatic 15-minute temporary file purge protecting sensitive documents',
    ],
    step1: {
      title: 'Define exact JSON fields required by your accounting or CRM system',
      desc: 'Validate dates, totals, and IDs strictly with Zod schemas.',
    },
    step2: {
      title: 'Route scanned uploads through Gemini multimodal parsing',
      desc: 'Handle both English and Bengali printed/handwritten documents cleanly.',
    },
    step3: {
      title: 'Push verified rows into ERP/Sheets & purge temp files',
      desc: 'Save dozens of manual data-entry hours safely.',
    },
    faqQuestion: 'Can extracted document data be verified by a staff member before saving?',
    faqAnswer:
      'Yes. A clean side-by-side preview lets staff confirm numbers in two seconds before committing.',
    ctaLabel: 'Automate Document Workflows with Nabil',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 3,
  },
  {
    slug: 'multi-currency-freelancer-and-exporter-invoice-portal-nabil-rahman',
    topic: 'Multi-Currency Client Portal & Milestone Billing System for Exporters & Studios',
    metaTitle: 'Multi-Currency Client Billing Portal Developer | Nabil Rahman',
    primaryKeyword: 'client billing portal developer',
    secondaryKeywords: ['milestone invoice portal nextjs', 'Nabil Rahman SaaS'],
    audience: 'software studios, BPO teams, and export consultants billing USD/GBP/EUR & BDT',
    problemStatement:
      'Managing milestone approvals, scope notes, and currency-converted invoices across messy email threads delays client payments.',
    solutionSummary:
      'Nabil Rahman creates clean client milestone portals where overseas and local clients review live staging links, approve milestones, and download branded PDF invoices.',
    stack: 'Next.js, TypeScript, PostgreSQL, PDF generator, and Automated Reminders',
    deliverables: [
      'Milestone tracker linking live preview URLs directly to payment stages',
      'Clean USD/EUR/GBP and BDT invoice formatting with tax/bank details',
      'Automated polite due-date notifications keeping cash flow healthy',
    ],
    step1: {
      title: 'Break projects into transparent reviewable milestones',
      desc: 'Build client trust with visible staging URLs at every step.',
    },
    step2: {
      title: 'Generate branded PDF invoices in 1 click',
      desc: 'Include international wire, Payoneer/Wise, or local bank options clearly.',
    },
    step3: {
      title: 'Archive signed approvals & receipts in one dashboard',
      desc: 'Simplify year-end accounting and client renewals.',
    },
    faqQuestion: 'Can clients view project milestones without memorizing complex passwords?',
    faqAnswer:
      'Yes—magic link or Google OAuth access keeps client portals frictionless yet secure.',
    ctaLabel: 'Build a Client Billing Portal',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 0,
  },
  {
    slug: 'local-news-and-community-magazine-nextjs-portal-nabil-rahman',
    topic: 'Ultra-Fast Local News & Digital Magazine Portal Development in Bengali & English',
    metaTitle: 'News & Magazine Portal Developer BD | Nabil Rahman',
    primaryKeyword: 'news portal website developer bangladesh',
    secondaryKeywords: ['bangla news website nextjs speed', 'Nabil Rahman web development'],
    audience: 'regional newsrooms, campus magazines, and niche digital publications',
    problemStatement:
      'Heavy traditional news portals crash during breaking viral stories and load dozens of slow trackers on mobile.',
    solutionSummary:
      'Nabil Rahman builds edge-cached Next.js news portals featuring crisp Bengali typography, NewsArticle schema, instant Facebook/WhatsApp OpenGraph cards, and fast mobile reading.',
    stack: 'Next.js ISR, Hind Siliguri + Inter, NewsArticle Schema, Edge CDN',
    deliverables: [
      'Sub-second article loads surviving viral Facebook traffic spikes effortlessly',
      'Clean NewsArticle & Author schema improving Google News/Discover readiness',
      'Simple distraction-free reporter CMS with scheduled publishing',
    ],
    step1: {
      title: 'Structure clean category hubs & author profiles',
      desc: 'Build E-E-A-T credibility for editors and correspondents.',
    },
    step2: {
      title: 'Optimize breaking-news social share cards automatically',
      desc: 'Ensure crisp headlines and thumbnails appear immediately on Facebook.',
    },
    step3: {
      title: 'Serve edge-cached pages with ISR revalidation',
      desc: 'Keep hosting bills flat even when articles go viral.',
    },
    faqQuestion: 'Can reporters publish articles directly from their smartphones?',
    faqAnswer:
      'Yes. A clean responsive editor lets journalists draft, schedule, and publish stories from mobile.',
    ctaLabel: 'Build a Fast News Portal with Nabil',
    ctaHref: '/nabil-rahman#contact',
    portraitIndex: 1,
  },
  {
    slug: 'whatsapp-catalog-plus-nextjs-checkout-hybrid-for-smes-nabil-rahman',
    topic: 'Connecting WhatsApp Business Catalogs with a Fast Web Checkout & Order Tracker',
    metaTitle: 'WhatsApp Commerce & Web Checkout Developer BD | Nabil Rahman',
    primaryKeyword: 'whatsapp ecommerce integration bangladesh',
    secondaryKeywords: ['whatsapp order checkout developer', 'Nabil Rahman n8n commerce'],
    audience: 'small retailers selling heavily on WhatsApp broadcasts and Facebook pages',
    problemStatement:
      'Sharing photos on WhatsApp Status gets replies, but manually collecting addresses and calculating totals in chat slows down scaling.',
    solutionSummary:
      'Nabil Rahman connects short trackable product links straight from WhatsApp chats to a 15-second web checkout that automatically posts confirmed order receipts back to the customer’s WhatsApp.',
    stack: 'Next.js, SafeLinkNow short links, n8n WhatsApp API, and PostgreSQL',
    deliverables: [
      'Compact shareable offer links built for WhatsApp Status and broadcast lists',
      '15-second address + COD checkout auto-filling total + delivery charge',
      'Instant WhatsApp receipt confirmation with live tracking URL',
    ],
    step1: {
      title: 'Create short, trustworthy product-offer links',
      desc: 'Avoid ugly long URLs inside WhatsApp messages.',
    },
    step2: {
      title: 'Capture confirmed orders cleanly in your dashboard',
      desc: 'Eliminate missing house/road numbers with structured address fields.',
    },
    step3: {
      title: 'Send automatic tracking updates back to WhatsApp',
      desc: 'Keep repeat buyers delighted from order to delivery.',
    },
    faqQuestion: 'Do customers need to leave WhatsApp for long to complete the order?',
    faqAnswer:
      'No—the lightweight checkout opens in under 1 second, takes 3 fields, and sends confirmation straight back to WhatsApp.',
    ctaLabel: 'Upgrade Your WhatsApp Sales Flow',
    ctaHref: '/nabil-rahman#services',
    portraitIndex: 2,
  },
  {
    slug: 'nabil-rahman-vs-traditional-agencies-why-direct-engineering-wins',
    topic: 'Direct Lead-Engineer Execution vs. Multi-Layer Agencies: How Nabil Rahman Delivers',
    metaTitle: 'Why Work Directly with Lead Developer Nabil Rahman | Portfolio Guide',
    primaryKeyword: 'hire dedicated lead developer bangladesh',
    secondaryKeywords: ['Nabil Rahman App and Web Developer', 'freelance vs agency bangladesh'],
    audience: 'founders tired of agency middlemen, slow revisions, and bloated quotes',
    problemStatement:
      'Big agencies charge for account managers, office rent, and endless meetings while outsourcing actual coding to inexperienced juniors.',
    solutionSummary:
      'With Nabil Rahman, you speak directly to the Lead Architect building your web/mobile product—supported by his tight 4-specialist team (Maruf, Tonin, Nafizur Rahman) covering software, n8n, SEO, and paid ads.',
    stack: 'Direct Founder Engineering + 4-Specialist Core Team (Barishal & Dhaka)',
    deliverables: [
      'Zero middleman delays—architecture decisions made in minutes, not weeks',
      'Transparent live staging previews throughout development',
      'Combined code + automation + SEO + paid ads alignment under one roof',
    ],
    step1: {
      title: 'Discuss scope directly with Nabil Rahman (+880 1634-102999)',
      desc: 'Get honest technical feasibility and timeline feedback immediately.',
    },
    step2: {
      title: 'Review live progress on real staging URLs',
      desc: 'Give quick feedback directly to the engineers building your product.',
    },
    step3: {
      title: 'Launch fast & scale with integrated SEO/Ads support',
      desc: 'Keep one accountable partner from MVP through growth.',
    },
    faqQuestion: 'How big is Nabil Rahman’s core team?',
    faqAnswer:
      'The core team includes 4 specialists across Barishal Sadar and Jatrabari, Dhaka—covering full-stack web/mobile, n8n automation, Technical SEO, and Paid Ads.',
    ctaLabel: 'Work Directly with Nabil Rahman',
    ctaHref: '/nabil-rahman',
    portraitIndex: 3,
  },
];
