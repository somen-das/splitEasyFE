import type { GuideArticle } from './guides-types';

export const GUIDES_PART_2: GuideArticle[] = [
  {
    slug: 'manali-trip-budget-guide-for-friends',
    title: 'Manali Trip Budget Guide for Friends (4 Days / 3 Nights)',
    description:
      'Detailed cost breakdown for a friends trip to Manali including Volvo buses or SUV fuel, Old Manali homestays, Solang Valley cabs, food, and seasonal budget tips.',
    category: 'Trips & Travel',
    readTime: '6 min read',
    publishedAt: 'December 2026',
    takeaways: [
      'A 4D/3N Manali trip for 5 friends generally costs ₹7,500–₹13,500 per person including overnight transport from Delhi/Chandigarh.',
      'Old Manali and Vashisht offer cozy homestays and cafes at better group rates than Mall Road hotels during peak weeks.',
      'Weather and snowfall closures change local taxi costs sharply—always keep a 10% buffer.',
    ],
    relatedCalculator: {
      href: '/calculators/trip-budget-splitter',
      label: 'Calculate Your Manali Budget',
    },
    relatedTemplate: {
      slug: 'manali-road-trip',
      label: 'Use Manali Road Trip Template',
    },
    sections: [
      {
        heading: 'Planning a realistic mountain budget with friends',
        paragraphs: [
          'Manali is a dream group trip for mountain views, riverside cafes, and snow adventures. However, hill-station expenses behave differently from beach or city getaways: heater charges in winter, snow-chain taxi surcharges near Solang or Atal Tunnel, and seasonal swings during December, May, and June can catch unprepared groups off guard.',
          'The table below estimates per-person costs for five friends traveling from Delhi NCR or Chandigarh on a four-day, three-night itinerary.',
        ],
        table: {
          headers: ['Category', 'Backpacker / Budget', 'Mid-Range Group'],
          rows: [
            ['Round-Trip Volvo / Shared SUV', '₹2,400', '₹3,400'],
            ['Homestay (3 Nights share)', '₹1,800', '₹3,200'],
            ['Local Sightseeing Cab Share', '₹900', '₹1,600'],
            ['Food & Old Manali Cafes', '₹1,800', '₹2,800'],
            ['Activities / Snow Gear', '₹600', '₹1,800'],
            ['Buffer (Heater / Tolls / Misc)', '₹400', '₹700'],
            ['Estimated Total / Person', '₹7,900', '₹13,500'],
          ],
        },
      },
      {
        heading: 'Volvo bus vs self-drive SUV for a group of five',
        paragraphs: [
          'If nobody wants the fatigue of overnight mountain driving, semi-sleeper AC Volvo buses from Delhi or Chandigarh remain predictable and cost-effective. For groups of five to six with confident hill drivers, splitting fuel, state entry taxes, and FASTag tolls on an SUV or Tempo Traveller offers freedom to stop at dhabas and viewpoints along the Beas valley.',
          'Always ask hotel or homestay hosts upfront whether room heaters, parking, or extra mattresses carry separate nightly charges so those surprises never trigger debate during checkout.',
        ],
      },
      {
        heading: 'Splitting optional adventure activities cleanly',
        paragraphs: [
          'Not every friend wants to spend ₹2,500 on paragliding or zip-lining in freezing weather. Log transport and homestay under the full group, then uncheck anyone skipping an activity when adding snow-suit rentals or paragliding passes. That simple habit keeps the trip fair for both thrill-seekers and cafe-relaxers.',
        ],
      },
      {
        heading: 'Cash tips & clean post-trip settlement',
        paragraphs: [
          'Mobile networks and UPI can be flaky on higher stretches near Sissu, Rohtang, or mountain dhabas. Carry a small pooled emergency cash note or assign one person to handle roadside cash, logging each payment as soon as signal returns. When back in the city, SplitEasy turns all scattered receipts into a minimal list of UPI settlements.',
        ],
      },
    ],
  },
  {
    slug: 'how-debt-simplification-algorithm-works',
    title: 'How Debt Simplification Algorithm Works (Minimum Transactions Explained)',
    description:
      'A clear, beginner-friendly walkthrough of how Greedy Debt Simplification converts messy group IOUs into the fewest possible settlement transfers using exact math.',
    category: 'Money & Math',
    readTime: '6 min read',
    publishedAt: 'December 2026',
    takeaways: [
      'Every member’s net balance equals Total Paid minus Total Share (plus any settlements already completed).',
      'The sum of all net balances across a group always equals strictly ₹0.',
      'Greedy Debt Simplification repeatedly pairs the largest remaining debtor with the largest remaining creditor, guaranteeing at most N − 1 transfers for N people.',
    ],
    relatedCalculator: {
      href: '/calculators/trip-budget-splitter',
      label: 'Try the Trip Budget Splitter',
    },
    sections: [
      {
        heading: 'The problem with direct expense-by-expense repayments',
        paragraphs: [
          'Suppose four friends—Aarav, Diya, Kabir, and Meera—share six different bills over a weekend. If everyone tries to pay back every receipt separately, you easily end up with 12 or more overlapping UPI transfers. Worse, Aarav might send Diya ₹300 while Diya simultaneously sends Aarav ₹450.',
          'Debt simplification eliminates those redundant loops. Rather than asking "who owes whom for each receipt?", it asks a much cleaner question: "After accounting for every bill, who is net positive (owed money) and who is net negative (owes money)?"',
        ],
      },
      {
        heading: 'Step 1: Compute net balances in exact integer paise',
        paragraphs: [
          'Floating-point decimals in computers can create tiny rounding bugs like 0.0000001 or losing one paisa when dividing ₹100 three ways. That is why SplitEasy performs every calculation in integer paise (multiplying INR by 100). Dividing ₹100 equally across 3 friends produces ₹33.34, ₹33.33, and ₹33.33—summing to ₹100.00 with zero drift.',
          'For each group member, the net balance formula is straightforward: Net Balance = (Total Paid on Expenses − Total Owed Share) + (Settlements Paid − Settlements Received). Positive numbers identify creditors who should receive money; negative numbers identify debtors who should pay.',
        ],
      },
      {
        heading: 'Step 2: Apply Greedy Debt Simplification',
        paragraphs: [
          'Because money only shifts internally inside the group, the sum of all positive balances always equals the absolute sum of all negative balances. The greedy algorithm proceeds in a clean loop:',
        ],
        bullets: [
          'Split members into two lists: Creditors (net > 0) and Debtors (net < 0, tracked as positive amounts owed).',
          'Sort both lists from largest amount to smallest.',
          'Match the largest debtor with the largest creditor and record a transfer equal to the smaller of their two amounts.',
          'Subtract that transferred amount from both members, drop anyone who reaches ₹0, and repeat until both lists are empty.',
        ],
      },
      {
        heading: 'A worked 3-person example',
        paragraphs: [
          'Alice pays ₹900 for Alice, Bob, and Charlie (₹300 share each). Bob then pays ₹300 for Bob and Charlie (₹150 each). Net balances become: Alice = +₹600, Bob = −₹150, Charlie = −₹450.',
          'Step 1 matches the biggest debtor (Charlie, ₹450) with the biggest creditor (Alice, ₹600). Charlie pays Alice ₹450. Now Charlie is ₹0 and Alice still needs ₹150. Step 2 matches Bob (₹150) with Alice (₹150). Bob pays Alice ₹150. Everyone hits exactly ₹0 in just two transfers instead of three!',
        ],
      },
      {
        heading: 'Why this matters for real groups',
        paragraphs: [
          'For a group of N people, Greedy Debt Simplification guarantees at most N − 1 transactions (and even fewer when pairs cancel out neatly). Fewer transfers mean fewer bank notifications, less confusion, and dramatically faster settlement for your trip or shared flat.',
        ],
      },
    ],
  },
  {
    slug: 'equal-vs-unequal-splitting-fair-roommate-rent-formula',
    title: 'Equal vs Unequal Splitting: Fair Roommate Rent Formula Explained',
    description:
      'Learn how to split apartment rent fairly when bedrooms differ in size, sunlight, or attached bathrooms—using a transparent square-footage formula everyone agrees on.',
    category: 'Roommates',
    readTime: '5 min read',
    publishedAt: 'December 2026',
    takeaways: [
      'Equal splitting only feels fair when bedrooms and bathrooms are nearly identical.',
      'Splitting rent proportionally by room size (sq.ft.) while dividing common utilities equally works cleanly in most 2BHK and 3BHK flats.',
      'Always agree on the split formula before signing the lease or moving in.',
    ],
    relatedCalculator: {
      href: '/calculators/roommate-rent-splitter',
      label: 'Open Roommate Rent Splitter',
    },
    relatedTemplate: {
      slug: 'bachelor-flat-monthly',
      label: 'Bachelor Flat Monthly Template',
    },
    sections: [
      {
        heading: 'When equal rent splitting stops feeling fair',
        paragraphs: [
          'In many Indian 2BHK and 3BHK apartments, the master bedroom is noticeably larger and includes an attached bathroom, larger wardrobe, and private balcony—while the second or third bedroom is smaller and shares a common washroom. Splitting ₹30,000 straight down the middle at ₹10,000 each often leaves the person in the smallest room quietly frustrated.',
          'Switching to a simple, objective formula makes everyone happier because nobody feels like they are overpaying for less space.',
        ],
      },
      {
        heading: 'The room-size proportional rent formula',
        paragraphs: [
          'Measure only the private bedroom areas (ignoring the shared living room, kitchen, and passageways). Each roommate’s rent share equals Total Rent × (Their Room Area ÷ Sum of All Bedroom Areas).',
        ],
        table: {
          headers: ['Room', 'Area (sq.ft.)', 'Share %', 'Rent on ₹30,000'],
          rows: [
            ['Master Bedroom (attached bath)', '180 sq.ft.', '45%', '₹13,500'],
            ['Bedroom 2', '120 sq.ft.', '30%', '₹9,000'],
            ['Bedroom 3 (compact)', '100 sq.ft.', '25%', '₹7,500'],
          ],
        },
      },
      {
        heading: 'What should stay equal even with unequal rent?',
        paragraphs: [
          'Roommates usually benefit equally from common household utilities regardless of bedroom size. Keeping utilities equal simplifies monthly bookkeeping enormously.',
        ],
        bullets: [
          'Equal split: WiFi broadband, RO water jars, society maintenance (unless parking-specific), cleaning maid, and common kitchen staples.',
          'Usage-aware adjustment: if one bedroom runs a heavy AC overnight all summer while another only uses a ceiling fan, agree on a modest summer adjustment before bills spike.',
        ],
      },
      {
        heading: 'Putting the agreement in writing',
        paragraphs: [
          'Once everyone agrees on the numbers using our free Roommate Rent Splitter calculator, drop the finalized monthly table into your flat WhatsApp group description. Pair that with monthly SplitEasy groups so rent, utilities, and maid payments stay neatly recorded and archived once settled.',
        ],
      },
    ],
  },
  {
    slug: 'restaurant-bill-gst-service-charge-splitting-guide-india',
    title: 'Restaurant Bill, GST & Service Charge Splitting Guide (India)',
    description:
      'Understand GST rates (5% vs 18%), voluntary service charges, tips, and fair ways to split group dinner bills accurately without awkward mental math at the table.',
    category: 'Money & Math',
    readTime: '5 min read',
    publishedAt: 'December 2026',
    takeaways: [
      'Most standalone Indian restaurants charge 5% GST (2.5% CGST + 2.5% SGST) without input tax credit; specified premises inside certain hotels may charge 18%.',
      'Service charge is optional/voluntary—always check the printed bill before paying extra tip on top of it.',
      'Calculate tax and tip proportionally rather than tacking a flat rupee fee onto the smallest diner’s order.',
    ],
    relatedCalculator: {
      href: '/calculators/restaurant-bill-splitter',
      label: 'Try Restaurant Bill & Tip Splitter',
    },
    relatedTemplate: {
      slug: 'friends-birthday-party',
      label: 'Friends Birthday Party Template',
    },
    sections: [
      {
        heading: 'Why restaurant totals always look higher than menu prices',
        paragraphs: [
          'Ordering as a group feels effortless until the final folder hits the table. A meal that looked like ₹2,400 from menu prices easily lands at ₹2,760 or ₹2,950 once CGST, SGST, packaging fees, and optional service charges or tips are added. Doing hasty mental division at the end of a fun evening almost always leaves the friend who paid their card short by a couple hundred rupees.',
        ],
      },
      {
        heading: 'Common GST rates on Indian dining bills',
        paragraphs: [
          'Checking the tax line takes five seconds and prevents confusion about whether the bill was calculated correctly.',
        ],
        bullets: [
          '5% GST (2.5% CGST + 2.5% SGST): applies to most standalone restaurants, cafes, and cloud kitchens.',
          '18% GST: typically applies to restaurants inside specified hotel premises where room tariffs exceed notified thresholds, or certain catered event packages.',
          'Service Charge vs GST: GST is a mandatory government tax; a restaurant "service charge" is separate and voluntary. Do not accidentally tip twice if a service charge is already included and accepted.',
        ],
      },
      {
        heading: 'Splitting fairly when orders vary',
        paragraphs: [
          'If everyone shared starters, mains, and drinks roughly equally, dividing the final grand total (food + GST + tip) evenly by the number of diners is fastest and friendliest. If one friend ordered only a ₹250 soup while others had ₹1,000 platters and mocktails, assign items separately and multiply each subtotal by the same effective tax-and-tip multiplier (for example, Grand Total ÷ Food Subtotal).',
        ],
      },
      {
        heading: 'Settle at the table before leaving',
        paragraphs: [
          'Use our free Restaurant Bill & Tip Splitter calculator to confirm exact GST, tip, and per-head amounts in seconds. If the dinner is part of a bigger birthday outing or trip, log the final paid total inside SplitEasy so it nets automatically against cab rides and cake expenses.',
        ],
      },
    ],
  },
  // {
  //   slug: '365-day-savings-challenge-guide-india',
  //   title: '365-Day Savings Challenge Guide in India (Save ₹66,795+ Easily)',
  //   description:
  //     'How the 365-day penny/rupee savings challenge works in India, realistic variations for students and salaried earners, and practical tips to finish all 365 days.',
  //   category: 'Money & Math',
  //   readTime: '5 min read',
  //   publishedAt: 'December 2026',
  //   takeaways: [
  //     'Saving ₹1 on Day 1, ₹2 on Day 2, up to ₹365 on Day 365 builds exactly ₹66,795 in one year.',
  //     'Reverse order (starting with ₹365 while motivation is high) or weekly bundling prevents December cash crunches.',
  //     'Pair the challenge with a dedicated bank account or sweep-in deposit so you never spend the saved pool casually.',
  //   ],
  //   relatedCalculator: {
  //     href: '/calculators/365-day-savings-challenge',
  //     label: 'Open 365-Day Savings Tracker',
  //   },
  //   sections: [
  //     {
  //       heading: 'Why small daily saving habits outperform strict budgets',
  //       paragraphs: [
  //         'Setting a giant goal like "save ₹70,000 this year" often feels overwhelming and gets abandoned by March. The 365-day savings challenge succeeds because it flips the script into tiny, predictable wins. On Day 1 you only set aside ₹1, on Day 2 you set aside ₹2, and each day adds just ₹1 more.',
  //         'By mathematical summation—N × (N + 1) ÷ 2—completing all 365 days produces exactly ₹66,795 without requiring a single painful lump-sum sacrifice early on.',
  //       ],
  //     },
  //     {
  //       heading: 'Choosing a variation that fits your income',
  //       paragraphs: [
  //         'Not everyone wants to save ₹365 every single day in December (nearly ₹10,850 during the final month alone!). Picking a variation matched to your cash flow makes finishing vastly more realistic.',
  //       ],
  //       table: {
  //         headers: ['Challenge Mode', 'Daily Rule', 'Year-End Total'],
  //         rows: [
  //           ['Classic ₹1 Ladder', '₹1 on Day 1, +₹1 each day', '₹66,795'],
  //           ['Fixed ₹100 / Day', 'Same ₹100 every day', '₹36,500'],
  //           ['₹50 Base + ₹1 / Day', '₹50 on Day 1, +₹1 each day', '₹84,680'],
  //           ['Reverse Classic', '₹365 on Day 1, down to ₹1', '₹66,795'],
  //           ['Double ₹2 Ladder', '₹2 on Day 1, +₹2 each day', '₹1,33,590'],
  //         ],
  //       },
  //     },
  //     {
  //       heading: 'Tips to actually complete all 365 days',
  //       paragraphs: [
  //         'Consistency matters far more than starting aggressively. A few simple safeguards double your odds of finishing the year.',
  //       ],
  //       bullets: [
  //         'Bundle weekly if daily transfers feel annoying: pay a whole week’s sum into a separate savings account every Sunday.',
  //         'Try the shuffle method: pick a high-value day right after payday and knock out tiny ₹5–₹20 days during tighter weeks.',
  //         'Name your goal concretely: "Goa + Ladakh Travel Fund" or "Emergency Buffer" motivates far more than an unnamed pile of cash.',
  //         'Track progress visibly: checking off boxes each day builds a streak you will not want to break.',
  //       ],
  //     },
  //     {
  //       heading: 'Start tracking your streak today',
  //       paragraphs: [
  //         'Try our free interactive 365-Day Savings Challenge Calculator & Tracker. Test custom base amounts or target goals, view 30/90/180-day milestones, and check off completed days right in your browser—saved locally with zero login required.',
  //       ],
  //     },
  //   ],
  // },
];
