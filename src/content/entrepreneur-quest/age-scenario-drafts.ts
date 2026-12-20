/** Editorial source drafts for BLD-01/STG-01. Not runtime content. Fictional money only; no real transactions. Requires review, localization, branching outcomes and UI integration. */
export const entrepreneurAgeScenarioDrafts = [
  {
    "stageId": "find-a-problem",
    "builder": "Observe three illustrated school-fair inconveniences; match a useful product to one.",
    "strategist": "Compare fictional interview evidence for three problems; distinguish frequency, severity and willingness to pay."
  },
  {
    "stageId": "create-an-idea",
    "builder": "Assemble two product mockups from available pieces; test which solves the chosen problem.",
    "strategist": "Compare two prototypes against cost, usability, repairability and customer needs; revise the weaker assumption."
  },
  {
    "stageId": "research-demand",
    "builder": "Count pretend customer preference tokens; compare two designs.",
    "strategist": "Compare a small biased survey with a more diverse sample; identify uncertainty and plan a low-cost follow-up."
  },
  {
    "stageId": "test-the-idea",
    "builder": "Spend three fictional tokens on a small trial rather than making ten products immediately; observe sales.",
    "strategist": "Compare a small pilot with a large inventory purchase under uncertain demand; calculate downside and set a stop rule."
  },
  {
    "stageId": "name-your-business",
    "builder": "Combine illustrated name cards and check whether customers recognize the product.",
    "strategist": "Compare candidate names for clarity, accessibility and potential confusion; simulate a trademark search without claiming legal clearance."
  },
  {
    "stageId": "create-your-logo",
    "builder": "Arrange shapes and colours; test recognition at small size.",
    "strategist": "Compare logo variants at mobile and print sizes; test contrast and recognition, avoid copying existing brands."
  },
  {
    "stageId": "choose-your-product",
    "builder": "Choose materials and assemble a product within a token budget.",
    "strategist": "Compare physical and digital product options using unit cost, delivery, support and environmental impact."
  },
  {
    "stageId": "choose-your-customer",
    "builder": "Match product features to fictional customer needs without stereotyping.",
    "strategist": "Segment fictional customers by needs and constraints; choose a target and explain who might be excluded."
  },
  {
    "stageId": "understand-costs",
    "builder": "Combine materials and packaging tokens to calculate cost per item.",
    "strategist": "Separate fixed and variable costs, delivery and platform fees; compare unit cost at two production volumes."
  },
  {
    "stageId": "set-your-price",
    "builder": "Set a price above fictional unit cost and observe customer choices.",
    "strategist": "Compare three prices with demand assumptions and fees; calculate contribution per sale and break-even volume."
  },
  {
    "stageId": "create-your-marketing",
    "builder": "Build an accurate picture advertisement and remove a misleading claim.",
    "strategist": "Compare truthful campaigns with different acquisition costs; reject deceptive claims and unnecessary personal data collection."
  },
  {
    "stageId": "make-your-first-sale",
    "builder": "Pack a pretend order, accept fictional payment and update stock.",
    "strategist": "Complete a fictional online order including fees, delivery and refund reserve; reconcile cash and stock."
  },
  {
    "stageId": "calculate-your-profit",
    "builder": "Subtract cost tokens from sales tokens; compare two orders.",
    "strategist": "Calculate revenue, variable costs, fixed costs and profit; explain why positive profit can coexist with low cash."
  },
  {
    "stageId": "handle-competition",
    "builder": "Compare quality, price and service rather than automatically lowering price.",
    "strategist": "Model a competitor price cut; compare margin, differentiation and customer retention without collusion."
  },
  {
    "stageId": "handle-a-customer-problem",
    "builder": "Inspect a wrong order and offer a replacement or fictional refund.",
    "strategist": "Investigate a defective order; compare fair remedies, costs and root-cause prevention, respecting privacy."
  },
  {
    "stageId": "make-a-business-decision",
    "builder": "Choose whether to accept extra orders with limited materials and time.",
    "strategist": "Model capacity, cash and supplier constraints; choose a feasible order volume and communicate honest delivery dates."
  },
  {
    "stageId": "grow-your-business",
    "builder": "Reinvest some fictional profit in materials or a useful tool; retain a reserve.",
    "strategist": "Compare reinvestment, reserve and expansion under demand shocks; assess cash runway and downside risk."
  },
  {
    "stageId": "create-your-final-pitch",
    "builder": "Arrange product, customer, price and learning cards into a visual presentation.",
    "strategist": "Present a fictional venture using evidence, unit economics, risks, ethical safeguards and a next experiment."
  }
] as const;

/** Copy and examples for independent educational review before UI integration. */
export const entrepreneurProfitActivity = {
  stageId: "calculate-your-profit",
  builder: {
    prompt: "You earn 8 pretend coins. The materials you used cost 5 coins. How many coins did you make after paying for materials?",
    choices: [
      { value: 3, feedback: "Yes. Take away 5 from 8. Three coins are left.", canContinue: true },
      { value: 8, feedback: "Eight coins came in. Move 5 coins aside for materials, then count what is left.", canContinue: false },
      { value: 13, feedback: "Adding gives 13. Materials cost you coins, so take 5 away from 8.", canContinue: false },
    ],
    transfer: "Try another sale. Six coins come in and materials cost four. Move the four cost coins aside.",
  },
  strategist: {
    prompt: "You start with 23 tokens. Each of the 10 kits costs 2 tokens to make, and the stall costs 3 tokens. Four kits sell for 5 tokens each. The platform takes half a token per sale. Why is cash lower even though you earned a profit?",
    inputs: { price: 500, unitCost: 200, unitFee: 50, fixedCost: 300, stock: 10, demand: 4, openingCash: 2300 },
    choices: [
      { label: "Six unsold kits still tie up cash.", feedback: "Yes. Cash fell from 23 to 18 tokens. You have 12 tokens in unsold stock and made 7 tokens of profit on the period.", canContinue: true },
      { label: "All stock purchased is a cost of the four sales.", feedback: "Cash paid for all ten kits. To calculate this period's profit, count the kit costs for the four you sold. The six unsold kits still have inventory value in this simulation.", canContinue: false },
      { label: "The platform charges a fee on every kit we made.", feedback: "The fee applies only when a kit sells. Recalculate the fees for four sales, then compare cash and profit.", canContinue: false },
    ],
    transfer: "A supplier wants 20 tokens today. Can you pay from the 18 tokens in your cash balance? Explain what would need to change.",
  },
} as const;

/** English source for independent educational review. All prices are pretend. */
export const entrepreneurPricingActivity = {
  stageId: "set-your-price",
  builder: {
    prompt: "It costs 3 pretend coins to make a bookmark. Try a price that leaves at least 1 coin after you sell one and pay its cost.",
    unitCost: 3,
    minimumSurplus: 1,
    choices: [
      { price: 3, canContinue: false, feedback: "The sale pays back the 3 coins you spent. Slide 3 coins into the cost tray. Is there a coin left?" },
      { price: 4, canContinue: true, feedback: "Four coins come in. Move 3 to the cost tray and keep 1. You met your goal." },
      { price: 5, canContinue: true, feedback: "Five coins come in. Move 3 to the cost tray and keep 2. Next, see which price your pretend customers would pick." },
    ],
    transfer: "A card costs 4 coins to make. Which prices would leave you at least 1 coin after a sale?",
  },
  strategist: {
    prompt: "You make 8 kits. Each costs 3 tokens and the stall costs 6 tokens. You start with 30 tokens and pay a 1-token fee per sale. Choose a price that can leave 24 tokens in cash, then test what happens if two fewer kits sell. Demand figures are estimates.",
    inputs: { unitCost: 3, unitFee: 1, fixedCost: 6, stock: 8, openingCash: 30 },
    cashTarget: 24,
    demandDrop: 2,
    choices: [
      { price: 5, demand: 8, canContinue: true, feedback: "At 8 sales you make 2 tokens of profit and finish with 32 in cash. At 6 sales you break even and still have 24 in cash." },
      { price: 6, demand: 6, canContinue: true, feedback: "At 6 sales you make 6 tokens of profit and finish with 30 in cash. At 4 sales you still make 2 in profit, but cash falls to 20. Choose this price only if you have a plan for the shortfall." },
      { price: 8, demand: 2, canContinue: false, feedback: "You make 2 tokens of profit, but finish with 14 in cash because six kits remain unsold. Compare the prices that meet the 24-token cash target." },
    ],
    transfer: "You need 24 tokens even on a slow day. Which price meets that target in both demand estimates? What new evidence would make you reconsider?",
  },
} as const;
