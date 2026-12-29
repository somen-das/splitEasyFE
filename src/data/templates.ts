export interface BudgetTemplateItem {
  title: string;
  category: string;
  estimatedAmount: number;
  note: string;
}

export interface BudgetTemplate {
  slug: string;
  title: string;
  category: 'Trip' | 'Flat' | 'Event' | 'Work';
  durationLabel: string;
  defaultMembers: number;
  description: string;
  suggestedGroupTitle: string;
  items: BudgetTemplateItem[];
  tips: string[];
}

export const BUDGET_TEMPLATES: BudgetTemplate[] = [
  {
    slug: 'weekend-goa-trip',
    title: 'Weekend Goa Trip Template',
    category: 'Trip',
    durationLabel: '3 Days / 2 Nights',
    defaultMembers: 4,
    description:
      'A balanced budget template for a friends getaway to North or South Goa covering stay, two-wheeler rentals, fuel, shack meals, and activities.',
    suggestedGroupTitle: 'Goa Weekend Trip',
    items: [
      {
        title: 'Hotel / Airbnb Stay (2 Nights)',
        category: 'Stay',
        estimatedAmount: 9600,
        note: 'Mid-range AC homestay or 2 shared rooms near Calangute, Anjuna, or Colva.',
      },
      {
        title: 'Scooty Rentals (2 Bikes × 3 Days)',
        category: 'Transport',
        estimatedAmount: 2400,
        note: 'Approx ₹400/day per scooter; keep extra refundable deposit note separately.',
      },
      {
        title: 'Petrol & Local Cab Transfers',
        category: 'Transport',
        estimatedAmount: 1800,
        note: 'Station/airport pickup & drop split plus scooter fuel top-ups.',
      },
      {
        title: 'Beach Shack Lunches & Dinners',
        category: 'Food',
        estimatedAmount: 6400,
        note: 'Estimated ₹400 per person per main meal across 4 friends.',
      },
      {
        title: 'Breakfast Cafes, Water & Snacks',
        category: 'Food',
        estimatedAmount: 2000,
        note: 'Morning chai, bakeries, hydration, and late-night snacks.',
      },
      {
        title: 'Water Sports / Sunset Cruise',
        category: 'Activities',
        estimatedAmount: 3600,
        note: 'Optional parasailing, jet-ski combo, or Mandovi river cruise.',
      },
      {
        title: 'Buffer & Emergency Fund',
        category: 'Buffer',
        estimatedAmount: 1200,
        note: 'Parking fees, tolls, first-aid, or unplanned detours.',
      },
    ],
    tips: [
      'Assign one person to book the stay and log the advance immediately.',
      'Track optional activities separately by unchecking friends who skip them.',
      'Close the trip only after every UPI transfer is confirmed received.',
    ],
  },
  {
    slug: 'bachelor-flat-monthly',
    title: 'Bachelor Flat Monthly Expense Template',
    category: 'Flat',
    durationLabel: 'Monthly Recurring',
    defaultMembers: 3,
    description:
      'Keep shared apartment expenses stress-free every month with clear line items for rent, electricity, internet, domestic help, and common supplies.',
    suggestedGroupTitle: 'Flat Monthly Bills',
    items: [
      {
        title: 'Monthly House Rent',
        category: 'Housing',
        estimatedAmount: 24000,
        note: 'Split equally or adjust if one roommate has an attached balcony/bath.',
      },
      {
        title: 'Electricity Bill',
        category: 'Utilities',
        estimatedAmount: 2700,
        note: 'Varies sharply in summer when ACs run overnight.',
      },
      {
        title: 'Broadband WiFi Plan',
        category: 'Utilities',
        estimatedAmount: 900,
        note: 'High-speed fiber connection shared equally by all flatmates.',
      },
      {
        title: 'Maid & Cook Salary',
        category: 'Services',
        estimatedAmount: 4500,
        note: 'Cleaning + daily cooking split across everyone using the service.',
      },
      {
        title: 'LPG Cylinder & RO Water Cans',
        category: 'Kitchen',
        estimatedAmount: 1300,
        note: 'Average monthly gas refill plus drinking water jar deliveries.',
      },
      {
        title: 'Common Groceries & Cleaning Supplies',
        category: 'Groceries',
        estimatedAmount: 2100,
        note: 'Dish soap, floor cleaner, spices, cooking oil, milk, and garbage bags.',
      },
      {
        title: 'Society Maintenance / Parking',
        category: 'Housing',
        estimatedAmount: 1500,
        note: 'Check if included in rent or billed separately by the society.',
      },
    ],
    tips: [
      'Create one group per calendar month (e.g., "Flat Bills — Jan 2027") so settled months archive cleanly.',
      'Exclude roommates who travel for more than 10 days from cook or variable grocery costs if agreed.',
      'Use the Roommate Rent Splitter calculator first when rooms differ in size.',
    ],
  },
  {
    slug: 'friends-birthday-party',
    title: 'Friends Birthday Party Budget Template',
    category: 'Event',
    durationLabel: 'One Evening',
    defaultMembers: 6,
    description:
      'Organize a surprise birthday dinner or house party without one friend getting stuck chasing reimbursements on WhatsApp for weeks.',
    suggestedGroupTitle: 'Birthday Party Split',
    items: [
      {
        title: 'Birthday Cake & Candles',
        category: 'Cake',
        estimatedAmount: 1200,
        note: '1 kg custom bakery cake plus candles, topper, and knife.',
      },
      {
        title: 'Dinner / Main Course Order',
        category: 'Food',
        estimatedAmount: 4800,
        note: 'Restaurant bill or bulk delivery including GST.',
      },
      {
        title: 'Beverages & Starters',
        category: 'Drinks',
        estimatedAmount: 2400,
        note: 'Mocktails, soft drinks, snacks, chips, and dips.',
      },
      {
        title: 'Decorations & Balloons',
        category: 'Decor',
        estimatedAmount: 750,
        note: 'Balloons, fairy lights, tape, and happy birthday banner.',
      },
      {
        title: 'Shared Gift Contribution',
        category: 'Gift',
        estimatedAmount: 3000,
        note: 'Pool equally among everyone contributing to the group gift.',
      },
      {
        title: 'Cab / Late-Night Return',
        category: 'Transport',
        estimatedAmount: 900,
        note: 'Split only among friends sharing the cab.',
      },
    ],
    tips: [
      'Decide up front whether the birthday person is excluded from every split.',
      'Upload or double-check restaurant GST & service charge totals before logging.',
      'Share the WhatsApp settlement summary right after the party while details are fresh.',
    ],
  },
  {
    slug: 'manali-road-trip',
    title: 'Manali Hill Station Trip Template',
    category: 'Trip',
    durationLabel: '4 Days / 3 Nights',
    defaultMembers: 5,
    description:
      'Budget planner for a Delhi/Chandigarh to Manali friends trip including overnight Volvo or SUV fuel, homestay, cafes, and mountain sightseeing.',
    suggestedGroupTitle: 'Manali Friends Trip',
    items: [
      {
        title: 'Overnight Volvo / SUV Fuel & Tolls',
        category: 'Transport',
        estimatedAmount: 12500,
        note: 'Round-trip highway fuel, FASTag tolls, or semi-sleeper bus tickets.',
      },
      {
        title: 'Old Manali Homestay (3 Nights)',
        category: 'Stay',
        estimatedAmount: 13500,
        note: 'Mountain-view rooms with heater option during winter months.',
      },
      {
        title: 'Local Sightseeing Cab',
        category: 'Transport',
        estimatedAmount: 5500,
        note: 'Solang Valley, Atal Tunnel, and Kasol/Sissu day excursion.',
      },
      {
        title: 'Meals & Old Manali Cafes',
        category: 'Food',
        estimatedAmount: 9000,
        note: 'Breakfast, highway dhabas, and evening cafe dinners.',
      },
      {
        title: 'Adventure Activities & Permits',
        category: 'Activities',
        estimatedAmount: 5000,
        note: 'Zipline, snow gear rental, or paragliding depending on season.',
      },
    ],
    tips: [
      'Carry small cash notes for mountain parking and roadside dhabas and log them immediately.',
      'Uncheck non-participants on adventure activities like paragliding.',
    ],
  },
  {
    slug: 'digha-weekend-escape',
    title: 'Digha 2-Day Friends Escape Template',
    category: 'Trip',
    durationLabel: '2 Days / 1 Night',
    defaultMembers: 4,
    description:
      'Quick, pocket-friendly coastal trip template from Kolkata or nearby cities covering train tickets, hotel, seafood meals, and local auto rides.',
    suggestedGroupTitle: 'Digha Weekend Escape',
    items: [
      {
        title: 'Train / Bus Tickets (Round Trip)',
        category: 'Transport',
        estimatedAmount: 2400,
        note: 'Tamralipta/Kandari Express or AC bus round trip for 4 friends.',
      },
      {
        title: 'Hotel Room (1 Night, New Digha)',
        category: 'Stay',
        estimatedAmount: 3600,
        note: 'Clean sea-side hotel room or 2 standard non-sea-view rooms.',
      },
      {
        title: 'Seafood Meals & Tea',
        category: 'Food',
        estimatedAmount: 3200,
        note: 'Breakfast, lunch, evening fish fry, and dinner.',
      },
      {
        title: 'Local Toto / Auto Rides',
        category: 'Transport',
        estimatedAmount: 600,
        note: 'Old Digha, Shankarpur, Mohona, and Udaipur beach hops.',
      },
    ],
    tips: [
      'Pre-book return train tickets together so one person logs one combined ticket expense.',
      'Use the Trip Budget Splitter calculator to test peak-weekend hotel rates before booking.',
    ],
  },
  {
    slug: 'office-team-lunch',
    title: 'Office Team Lunch & Celebration Template',
    category: 'Work',
    durationLabel: 'Single Outing',
    defaultMembers: 8,
    description:
      'Ideal for colleague farewells, Friday team lunches, or potluck deliveries where everyone orders together and splits GST and delivery fairly.',
    suggestedGroupTitle: 'Team Lunch Split',
    items: [
      {
        title: 'Main Course Combo / Thali',
        category: 'Food',
        estimatedAmount: 5600,
        note: 'Approx ₹700 per person for sit-down restaurant dining.',
      },
      {
        title: 'Starters & Mocktails',
        category: 'Drinks',
        estimatedAmount: 2400,
        note: 'Shared appetizers and beverages across the table.',
      },
      {
        title: 'GST & Tip',
        category: 'Tax',
        estimatedAmount: 900,
        note: '5% restaurant GST plus optional voluntary tip.',
      },
      {
        title: 'Farewell Cake / Dessert',
        category: 'Dessert',
        estimatedAmount: 1100,
        note: 'Exclude the departing colleague if the team is treating them.',
      },
    ],
    tips: [
      'Ask everyone to add their UPI ID once so settling takes less than a minute after lunch.',
      'Exclude any team member who skipped starters/drinks if splitting selectively.',
    ],
  },
];

export function getTemplateBySlug(slug: string): BudgetTemplate | undefined {
  return BUDGET_TEMPLATES.find((t) => t.slug === slug);
}
