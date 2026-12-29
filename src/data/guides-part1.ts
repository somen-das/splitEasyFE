import type { GuideArticle } from './guides-types';

export const GUIDES_PART_1: GuideArticle[] = [
  {
    slug: 'how-to-split-group-trip-expenses-without-awkwardness',
    title: 'How to Split Group Trip Expenses Without Awkwardness',
    description:
      'Practical rules for agreeing on budgets, logging shared receipts in real time, handling unequal participation, and settling balances peacefully after any group trip.',
    category: 'Trips & Travel',
    readTime: '5 min read',
    publishedAt: 'December 2026',
    takeaways: [
      'Agree on a rough daily budget range before booking hotels or flights so nobody feels blindsided.',
      'Log expenses the moment they happen instead of relying on memory or scrolling through chat screenshots.',
      'Separate shared essentials (stay, fuel, tolls) from optional add-ons (drinks, water sports, shopping).',
      'Use simplified debt settlement and a single closing deadline so reimbursements wrap up cleanly.',
    ],
    relatedCalculator: {
      href: '/calculators/trip-budget-splitter',
      label: 'Try the Trip Budget Splitter',
    },
    relatedTemplate: {
      slug: 'weekend-goa-trip',
      label: 'Weekend Goa Trip Template',
    },
    sections: [
      {
        heading: 'Why group trips create money friction',
        paragraphs: [
          'Most disagreements about money on a friends trip are rarely about selfishness. They happen because expectations were never spoken aloud before packing started. One person assumes a budget hostel while another books a boutique villa. Someone covers dinner three nights in a row and quietly wonders when they will be paid back. Someone else skips paragliding yet ends up paying a share because the final Excel sheet divided everything blindly.',
          'The good news is that awkwardness disappears almost completely when a group agrees on a simple, transparent workflow before Day 1. With clear ground rules and a shared expense tracker, everyone relaxes and focuses on the trip instead of acting as the reluctant accountant.',
        ],
      },
      {
        heading: 'Step 1: Align on a realistic per-person range early',
        paragraphs: [
          'Before finalizing bookings, run a quick estimate using expected room cost, highway fuel or tickets, daily food, and a small buffer for parking or emergencies. Sharing a concrete number like "₹6,500–₹7,500 per person for the weekend excluding personal shopping" gives everyone permission to say yes, propose cheaper alternatives, or opt out honestly.',
          'When deciding on hotels or transport, confirm major advances with a quick poll in your group chat. Once booked, immediately record the exact receipt amount in your shared group so the person who paid upfront feels visibly accounted for from the start.',
        ],
      },
      {
        heading: 'Step 2: Separate shared essentials from optional expenses',
        paragraphs: [
          'Nothing breeds quiet resentment faster than forcing someone who does not drink or skipped an excursion to subsidize it. A fair rule of thumb is to split collective essentials equally and customize participation on optional items.',
        ],
        bullets: [
          'Usually split equally: hotel rooms, highway tolls, common cab transfers, shared water bottles, and group snacks.',
          'Usually split selectively: alcohol, adventure sports, entry tickets someone skipped, or solo dessert orders.',
          'Always paid personally: souvenirs, clothes, pharmacy items, and private phone recharges.',
        ],
      },
      {
        heading: 'Step 3: Log bills live—not three days after coming home',
        paragraphs: [
          'Post-trip accounting is slow and error-prone. Petrol receipts fade, roadside tea stalls rarely hand out slips, and everyone forgets who covered the parking ticket outside the beach. Taking ten seconds to log an expense immediately after paying turns settlement from a frustrating Sunday chore into a two-minute wrap-up.',
          'A mobile-first PWA like SplitEasy lets any member log who paid, pick the participants with checkboxes, and see exact running totals in real time. Because every entry is visible to the whole group, nobody has to chase receipts later.',
        ],
      },
      {
        heading: 'Step 4: Settle with fewer transfers and close the ledger',
        paragraphs: [
          'When five friends pay for different items across a four-day trip, paying each person individually can trigger ten or more confusing UPI transfers. Instead, let debt simplification reduce the entire web of IOUs into the minimum possible payments—typically no more than four transfers for five people.',
          'Pick a calm deadline—for example, within 48 hours of returning home—and send one crisp summary in the group chat. In SplitEasy, each receiver marks their incoming payment as paid after verifying the money arrived in their bank account. Once everyone is settled, the trip creator closes the trip into read-only history so nobody accidentally edits past figures later.',
        ],
      },
    ],
  },
  {
    slug: 'spliteasy-vs-splitwise-free-alternative-india-upi',
    title: 'SplitEasy vs Splitwise: Free Alternative for Indian Trips & UPI',
    description:
      'An honest side-by-side comparison of SplitEasy and Splitwise for Indian groups covering daily expense limits, UPI settlement links, WhatsApp summaries, and trip history.',
    category: 'Product Guides',
    readTime: '5 min read',
    publishedAt: 'December 2026',
    takeaways: [
      'Splitwise remains a mature platform with multi-currency support and itemized receipt scanning on paid plans.',
      'SplitEasy focuses on the essentials Indian friend groups use daily: unlimited free expense entry, automatic debt simplification, one-tap UPI deep links, and locked trip history.',
      'SplitEasy adds anti-fraud controls where only receivers confirm payment receipt and only the trip creator closes a settled group.',
    ],
    relatedCalculator: {
      href: '/calculators/restaurant-bill-splitter',
      label: 'Try the Restaurant Bill Splitter',
    },
    relatedTemplate: {
      slug: 'bachelor-flat-monthly',
      label: 'Bachelor Flat Monthly Template',
    },
    sections: [
      {
        heading: 'Why Indian users look for simpler bill splitters',
        paragraphs: [
          'For years, Splitwise was the default app on every college trip and bachelor flat in India. Recently, tighter limits on free accounts—such as daily caps on adding expenses and paywalled extras—pushed many casual groups to look for lighter, faster alternatives that work without forcing every friend through an app-store download or paid subscription.',
          'Choosing the right tool depends on what your group actually needs. Below is an honest comparison so you can decide which app fits your next trip or shared apartment.',
        ],
      },
      {
        heading: 'Feature-by-feature comparison',
        paragraphs: [
          'Both tools track shared expenses and calculate net balances accurately, yet their priorities differ significantly for everyday Indian trips.',
        ],
        table: {
          headers: ['Feature', 'SplitEasy', 'Splitwise (Free Tier)'],
          rows: [
            ['Price & Ads', 'Free, ad-supported public pages', 'Free tier with limits & Pro upsells'],
            ['Daily Expense Limit', 'No artificial daily cap', 'Limited free daily entries'],
            ['UPI Settlement Deep Links', 'Built-in (upi://pay pre-filled)', 'Manual or region-limited flows'],
            ['WhatsApp Summary Export', 'One-tap copy & wa.me share', 'Basic manual copy'],
            ['Install Requirement', 'Lightweight PWA (works in browser)', 'Native app store download'],
            ['Receiver-Only Confirmation', 'Yes (anti-fraud guard)', 'Any member can record payment'],
            ['Permanent Closed History', 'Yes (creator-locked read-only)', 'Groups remain editable'],
            ['Multi-Currency Trips', 'INR-focused', 'Strong global multi-currency'],
          ],
        },
      },
      {
        heading: 'Where SplitEasy shines for Indian groups',
        paragraphs: [
          'SplitEasy is purpose-built around how friends in India actually pay and communicate. Most groups coordinate on WhatsApp and transfer money over GPay, PhonePe, or Paytm. Embedding each member’s UPI ID directly into the simplified settlement cards eliminates typing phone numbers or double-checking decimal amounts.',
          'Another subtle advantage is accountability. In SplitEasy, the sender cannot falsely click "Mark as Paid" on their own debt. Only the person receiving the money can confirm receipt after checking their bank app. Once all transfers are confirmed, only the trip creator can close the trip, freezing every bill and payment into permanent read-only history.',
        ],
      },
      {
        heading: 'When Splitwise might still be better',
        paragraphs: [
          'If you travel internationally across three currencies and want automatic FX conversion, itemized OCR receipt scanning, or years of legacy expense history already stored inside your account, Splitwise Pro still offers deep capabilities that justify its cost for heavy international travelers.',
        ],
      },
      {
        heading: 'Picking the right workflow for your group',
        paragraphs: [
          'For domestic road trips, Goa or Manali getaways, roommate rent, office team lunches, and birthday dinners, SplitEasy keeps the experience fast, transparent, and completely free of entry caps. Invite friends with a 7-character link, log bills from any mobile browser, and settle cleanly over UPI.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-manage-flatmate-bills-rent-wifi-electricity',
    title: 'How to Manage Flatmate Bills (Rent, WiFi, Electricity) Easily',
    description:
      'A repeatable monthly system for roommates to track house rent, AC electricity spikes, broadband, maid salaries, and shared groceries without late fees or disputes.',
    category: 'Roommates',
    readTime: '6 min read',
    publishedAt: 'December 2026',
    takeaways: [
      'Separate fixed bills (rent, WiFi, maid) from variable bills (electricity, LPG, groceries) on day one.',
      'Use one fresh group per calendar month so settled bills never mix with next month’s dues.',
      'Agree on a clear AC/travel policy before summer electricity bills arrive.',
      'Set a single recurring settle-up day (such as the 2nd or 5th of every month).',
    ],
    relatedCalculator: {
      href: '/calculators/roommate-rent-splitter',
      label: 'Try the Roommate Rent Splitter',
    },
    relatedTemplate: {
      slug: 'bachelor-flat-monthly',
      label: 'Bachelor Flat Monthly Template',
    },
    sections: [
      {
        heading: 'The hidden stress of shared flat finances',
        paragraphs: [
          'Living with flatmates saves thousands of rupees every month, yet recurring household bills can slowly create tension if everyone manages them informally. One person keeps paying the WiFi renewal on autopay, another covers the maid salary in cash, and someone else buys water cans and dish soap every few days. By the end of the month, nobody knows who is actually ahead or behind.',
          'The secret to peaceful roommate life is not chasing people harder—it is building a repeatable monthly rhythm where fixed costs are predictable, variable bills are recorded immediately, and every month closes cleanly.',
        ],
      },
      {
        heading: 'Separate fixed and variable household expenses',
        paragraphs: [
          'Grouping bills into two clear buckets makes expectations simple for everyone, including new roommates moving in mid-year.',
        ],
        bullets: [
          'Fixed monthly costs: base house rent, society maintenance, broadband WiFi, maid/cook base salary, and fixed parking charges.',
          'Variable monthly costs: electricity bills (especially during summer AC months), LPG cylinder refills, drinking water jars, and common kitchen staples like oil, milk, salt, and cleaning liquids.',
        ],
      },
      {
        heading: 'Handling room differences and travel absences fairly',
        paragraphs: [
          'Not every bedroom in an Indian 2BHK or 3BHK is equal. A master bedroom with an attached bathroom and balcony carries noticeably more value than a compact non-attached room. Agreeing on proportional rent—based on room square footage or a small agreed premium—prevents resentment long-term while keeping shared utilities split evenly.',
          'Travel absences are another common flashpoint. Decide early: fixed rent, WiFi, and society maintenance apply whether a roommate is traveling or not, whereas variable items like cook fees or shared groceries can pause if someone is away for more than 10–14 consecutive days with advance notice.',
        ],
      },
      {
        heading: 'Use one group per calendar month',
        paragraphs: [
          'Instead of piling 18 months of groceries and rent into one giant endless ledger, try creating one group per month—such as "HSR Flat — Jan 2027". When the rent, electricity, WiFi, and maid bills arrive, log them there. On the 5th of the month, everyone settles the simplified UPI transfers.',
          'Once each receiver confirms their payment, the group creator locks the month into read-only History. Later, if a landlord asks whether October maintenance was paid or a flatmate moves out, you have an untouched monthly archive ready for reference.',
        ],
      },
      {
        heading: 'Automating reminders without sounding pushy',
        paragraphs: [
          'Pick one fixed date—usually the 1st or 2nd right after salary credits—for logging all recurring bills, and share one WhatsApp summary in the flat group. Treating bill settlement as an objective monthly routine removes personal awkwardness completely and keeps friendships intact.',
        ],
      },
    ],
  },
  {
    slug: 'goa-trip-budget-guide-for-friends',
    title: 'Goa Trip Budget Guide for Friends (3 Days / 2 Nights)',
    description:
      'Realistic per-person cost breakdown for a friends weekend trip to Goa covering accommodation, scooty rentals, fuel, beach shack food, nightlife, and money-saving tips.',
    category: 'Trips & Travel',
    readTime: '6 min read',
    publishedAt: 'December 2026',
    takeaways: [
      'A realistic 3D/2N Goa budget excluding intercity flights ranges from ₹5,500 (budget) to ₹11,500 (comfortable) per person.',
      'Peak season (November–January) can double accommodation and scooter rental rates compared to monsoon or shoulder months.',
      'Splitting a 2BHK villa or homestay among 4–6 friends is typically cheaper and more fun than booking separate hotel rooms.',
    ],
    relatedCalculator: {
      href: '/calculators/trip-budget-splitter',
      label: 'Plan Your Goa Budget',
    },
    relatedTemplate: {
      slug: 'weekend-goa-trip',
      label: 'Use Weekend Goa Trip Template',
    },
    sections: [
      {
        heading: 'How much does a 3-day Goa trip actually cost per person?',
        paragraphs: [
          'Goa is remarkably flexible—you can enjoy it on a tight college budget or splurge on beachfront boutique stays. The biggest cost swings depend on travel season (December peak versus August–October shoulder), group size, and whether you choose North Goa’s lively belt (Baga, Calangute, Anjuna, Vagator) or South Goa’s calmer beaches (Colva, Palolem, Agonda).',
          'Below is a grounded per-person breakdown for a group of four friends excluding round-trip train or flight tickets to Goa.',
        ],
        table: {
          headers: ['Expense Category', 'Budget Tier', 'Mid-Range Tier', 'Comfort / Villa Tier'],
          rows: [
            ['Stay (2 Nights share)', '₹1,600', '₹2,600', '₹4,200'],
            ['Scooty / Self-Drive Share', '₹600', '₹800', '₹1,400'],
            ['Fuel & Station Transfers', '₹450', '₹600', '₹900'],
            ['Meals & Cafes (3 Days)', '₹1,800', '₹2,800', '₹4,000'],
            ['Activities / Entry Fees', '₹600', '₹1,200', '₹2,000'],
            ['Buffer / Parking / Misc', '₹450', '₹500', '₹700'],
            ['Estimated Total / Person', '₹5,500', '₹8,500', '₹13,200'],
          ],
        },
      },
      {
        heading: 'North Goa vs South Goa for group spending',
        paragraphs: [
          'North Goa packs cafes, beach clubs, flea markets, and hostels close together, which lowers daytime travel time but pushes food, parking, and club cover charges higher—especially on Friday and Saturday nights. South Goa tends to have quieter shacks, cleaner stretches of sand, and better value on homestays if your goal is relaxing with friends.',
          'Regardless of area, pre-booked taxis from Mopa (GOX) or Dabolim (GOI) airport and Madgaon/Thivim railway stations save unpleasant last-minute bargaining. Always check official prepaid counters or GoaMiles rates before stepping into a cab.',
        ],
      },
      {
        heading: 'Smart ways groups save money without killing the vibe',
        paragraphs: [
          'Small planning habits easily trim ₹1,500–₹2,500 per person over a single weekend while keeping every memorable experience intact.',
        ],
        bullets: [
          'Book stays together early: splitting a 2-bedroom serviced apartment or villa among 4–6 friends lowers per-night cost and gives you a shared hangout space.',
          'Rent scooters smartly: inspect brakes, lights, and take a 30-second video of existing scratches before riding away so deposit refunds stay smooth.',
          'Mix iconic cafes with local bakeries: enjoy one sunset dinner at a signature shack while keeping breakfast casual at Goan poi bakeries or Udupi joints.',
          'Avoid surprise water-sport bundles: confirm exact duration and whether photos/videos cost extra before paying upfront.',
        ],
      },
      {
        heading: 'Keeping the group ledger clean from pickup to return',
        paragraphs: [
          'On a Goa trip, payments bounce quickly—someone fills petrol, another pays the shack bill, a third friend covers ferry or parking tickets. Start a SplitEasy group using the Weekend Goa Trip template before boarding your train or flight. Log every bill right at the table, track optional activities selectively, and let SplitEasy simplify all final UPI transfers when you land back home.',
        ],
      },
    ],
  },
  {
    slug: 'digha-weekend-trip-budget-guide-for-friends',
    title: 'Digha Weekend Trip Budget Guide for Friends (2 Days / 1 Night)',
    description:
      'Complete per-person budget breakdown for a pocket-friendly Digha getaway including trains, buses, hotels in Old vs New Digha, seafood dining, and local sightseeing.',
    category: 'Trips & Travel',
    readTime: '5 min read',
    publishedAt: 'December 2026',
    takeaways: [
      'A classic 2D/1N Digha trip from Kolkata easily fits inside ₹2,200 to ₹3,800 per person when shared by 4 friends.',
      'Booking return express train seats early is far cheaper and more comfortable than peak-weekend bus fares.',
      'Stay in New Digha for calmer beaches and cleaner modern rooms, or Old Digha for budget proximity to the market.',
    ],
    relatedCalculator: {
      href: '/calculators/trip-budget-splitter',
      label: 'Calculate Your Digha Split',
    },
    relatedTemplate: {
      slug: 'digha-weekend-escape',
      label: 'Use Digha Weekend Template',
    },
    sections: [
      {
        heading: 'Why Digha remains a favorite budget group escape',
        paragraphs: [
          'Just a few hours from Kolkata by train or highway, Digha is one of the easiest spontaneous trips to organize when everyone only has a Saturday and Sunday free. Unlike long-haul vacations that take weeks of saving, a smartly planned coastal weekend costs less than a single concert ticket and still delivers sunrise walks, fresh seafood, and road-trip memories.',
        ],
      },
      {
        heading: 'Realistic per-person cost breakdown (Group of 4)',
        paragraphs: [
          'Assuming four friends share two hotel rooms (or one large four-bed family room) and travel by train or AC bus from Kolkata, here is what to expect.',
        ],
        table: {
          headers: ['Item', 'Budget Plan', 'Comfortable Plan'],
          rows: [
            ['Round-trip Train / AC Bus', '₹400 (2S/CC train)', '₹900 (AC bus / CC)'],
            ['Hotel (1 Night share)', '₹700', '₹1,200'],
            ['Meals & Seafood Snacks', '₹800', '₹1,200'],
            ['Local Toto / Auto Hopping', '₹150', '₹300'],
            ['Buffer / Tea / Water', '₹150', '₹200'],
            ['Total Per Person', '₹2,200', '₹3,800'],
          ],
        },
      },
      {
        heading: 'Old Digha vs New Digha: where should your group stay?',
        paragraphs: [
          'Old Digha sits closer to the lively promenade, evening tea stalls, and budget lodges, making it popular with student groups who want everything within walking distance. New Digha features wider sandy stretches, newer mid-range hotels, and slightly quieter mornings—usually worth the extra ₹200–₹400 per person for comfort.',
          'Always verify check-in and check-out times (many Digha properties follow early 10–11 AM checkout) and keep room advance receipts shared inside your trip group so there is no confusion when paying the balance at reception.',
        ],
      },
      {
        heading: 'Day-by-day local spots worth pooling transport for',
        paragraphs: [
          'Sharing an electric toto or auto among four friends keeps sightseeing costs negligible across the entire weekend.',
        ],
        bullets: [
          'Day 1 afternoon: check in, grab a fish-fry snack near the promenade, and catch sunset along New Digha or Udaipur beach.',
          'Day 2 early morning: visit Mohona (fishing harbor) to watch boats return and explore calmer coastal stretches toward Shankarpur or Mandarmani if time allows.',
          'Confirm toto fares clearly before boarding to avoid end-of-ride confusion.',
        ],
      },
      {
        heading: 'Wrapping up expenses in under two minutes',
        paragraphs: [
          'Even on a ₹2,500 weekend trip, tiny ₹40 tea stops, shared auto rides, and mixed meal bills add up fast. Track everything in one SplitEasy group as you go, confirm the receiver’s UPI ID before paying, and close the group once everyone settles on Sunday night.',
        ],
      },
    ],
  },
];
