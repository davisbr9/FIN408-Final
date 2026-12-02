/* Commercial Banking Final Review
   Plain JavaScript, no build step. Routing uses the URL hash (#/view/sub),
   so refreshing any tab works on GitHub Pages and when opening index.html locally.
   Progress and appearance are saved in localStorage. */
(function () {
'use strict';

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
};
const F = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const strip = s => String(s).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').toLowerCase();
const safeId = s => String(s).replace(/[^A-Za-z0-9_-]/g, '_');

/* =====================================================================
   STUDY CONTENT
   Copied unchanged from the original review page.
   ===================================================================== */

const topics=[
{id:'t-loan',tag:'Credit Risk I',t:'Pricing a loan and its real return',b:[
'<b>Loan types:</b> secured (backed by collateral, senior) vs unsecured. Spot loan (take it all now) vs loan commitment (draw when you want at a set rate, pay fees for the option).',
'<b>Fixed rate:</b> the lender eats the interest rate risk. <b>Floating rate:</b> passes it to the borrower, which is why banks like floating on long loans.',
'<b>Return on a loan</b> is more than BR + φ. Fees push it up, and compensating balances push it up because the bank lends less cash than the face amount. Reserve requirements pull it back down a little since part of the compensating balance sits at the Fed.',
'<b>Expected return</b> E(r) = p(1+k) − 1. Promised and realized returns can differ because of default.',
'<b>Higher rate isn\'t always better.</b> Past an optimal k*, raising the rate attracts riskier borrowers (adverse selection) and pushes borrowers into riskier projects, so p drops faster than k rises and E(r) falls. That\'s why banks ration credit.',
'<b>Retail vs wholesale:</b> retail is mostly accept/reject (credit rationing), mortgages sorted by loan-to-value. Wholesale uses both price and quantity.'],
trap:'A fixed-rate loan puts interest rate risk on the <i>lender</i>, not the borrower. And a higher reserve requirement <i>lowers</i> the bank\'s return.'},
{id:'t-models',tag:'Credit Risk II',t:'Measuring default risk',b:[
'<b>Qualitative factors.</b> Borrower-specific: reputation, leverage, earnings volatility, collateral. Market-specific: business cycle and interest rate level. More leverage and more volatile earnings mean a higher risk premium.',
'<b>Linear probability model:</b> PD = weighted sum of ratios. Big weakness: PD can land below 0 or above 1. <b>Logit</b> fixes that by forcing PD between 0 and 1.',
'<b>Altman Z:</b> Z &lt; 1.81 high default risk (reject), 1.81 to 2.99 gray zone, above 2.99 low risk. Weaknesses: only two outcomes (default or not), weights drift over time, ignores hard-to-measure stuff like reputation and the business cycle, no good database of defaulted loans.',
'<b>Term structure:</b> back out the market\'s default probability from the spread between a risky zero and a Treasury strip. Wider spread means higher implied PD.',
'<b>Mortality rates:</b> use history (defaults in year t / amount outstanding in year t). Survival probabilities multiply. Problem: results depend on the time period you pick.',
'<b>RAROC:</b> one-year income on the loan divided by loan risk (capital at risk). Approve if RAROC beats the bank\'s cost of equity / benchmark. Risk comes from duration (worst-case spread change) or from the unexpected default rate × loss given default.',
'<b>Option (KMV / Moody\'s) model:</b> equity is a call option on the firm\'s assets. It backs out asset value and volatility to get the expected default frequency (EDF). It\'s outperformed Z scores and rating changes at predicting distress.'],
trap:'A Z between 1.81 and 2.99 isn\'t "safe". It\'s the indeterminate zone. And the LPM\'s weakness is the 0 to 1 problem, not that it\'s too complicated.'},
{id:'t-op',tag:'Ch 17',t:'Operational and technology risk',b:[
'<b>Definition (Fed / BIS):</b> losses from inadequate or failed internal processes, people, and systems, or from external events.',
'<b>Four sources:</b> people (rogue trader at Barings), systems and technology (RBS data wipe), processes and policies (Wells Fargo fake accounts), external events (cyberattacks, disasters). They overlap.',
'<b>Top IT risks:</b> strategic IT risk, cybersecurity (phishing is #1), vendor/third-party risk, data management, ineffective risk management.',
'<b>Three lines of defense:</b> product and process owners manage risk, risk and compliance oversee them, internal audit gives independent assurance to the board.',
'<b>Economies of scale:</b> average cost falls as one product\'s output grows. <b>Economies of scope:</b> cost savings from producing several products with shared inputs. Diseconomies happen when it goes the other way.',
'<b>Tech investment</b> is like any NPV project. Profitability falls with setup costs and cost of capital, rises with expected net cash flows.',
'<b>Payments:</b> Fedwire and CHIPS. Daylight overdrafts are when a bank sends out more than it has during the day. On Fedwire the Fed guarantees finality (Reg J), so the Fed eats the credit risk. CHIPS can unwind transactions and keeps an escrow fund.',
'<b>Other tech risks:</b> crime and fraud, regulatory risk (locating where rules are loosest, like credit cards in South Dakota for usury ceilings), tax avoidance, competition risk from nonbanks.',
'<b>Basel capital for op risk:</b> Basic Indicator, Standardized, Advanced Measurement approaches.'],
trap:'Scale = one product getting bigger. Scope = several products sharing inputs. Swapping these is an easy T/F miss.'},
{id:'t-fut',tag:'Ch 23',t:'Forwards and futures',b:[
'<b>Spot:</b> agree and pay now. <b>Forward:</b> price set today, delivery later, custom and OTC, real counterparty default risk, delivery usually happens.',
'<b>Futures</b> differ: marked to market daily, standardized, exchange traded with a clearinghouse guarantee (lower default risk), and delivery rarely happens.',
'<b>Long</b> = agree to buy later (gains if price rises / rates fall). <b>Short</b> = agree to sell later (gains if rates rise).',
'<b>Naive hedge:</b> use a contract on the same asset so the gain on one side offsets the loss on the other.',
'<b>Microhedge</b> = one asset or liability. <b>Macrohedge</b> = the whole duration gap. Macro is cheaper because the balance sheet already nets a lot of risk out.',
'<b>Routine hedging</b> drives risk to the minimum (low risk, low return). <b>Selective hedging</b> hedges part based on rate views. Underhedging or overhedging starts to look like speculation.',
'<b>Basis risk:</b> spot and futures prices don\'t move one for one. Adjust NF by br. If br &lt; 1, futures move less, so you need more contracts.',
'<b>Credit derivatives</b> (credit forwards, options, swaps) let banks offload credit risk, but they can weaken the incentive to screen and monitor loans, which mattered in 2008.'],
trap:'A bank with long assets and short liabilities that <i>buys</i> futures adds risk. If rates rise, it loses on both the balance sheet and the futures.'},
{id:'t-swap',tag:'Ch 25',t:'Interest rate swaps',b:[
'<b>A swap is a succession of forward contracts</b>, marked to market at payment dates. An intermediary cuts counterparty risk (AIG is the cautionary tale for CDS).',
'<b>Swap buyer pays fixed, receives floating.</b> Swap seller pays floating, receives fixed.',
'<b>Who buys?</b> An FI with a positive gap (long fixed-rate assets, short floating funding, like a savings bank). Paying fixed makes its funding look long-term. <b>Who sells?</b> An FI with a negative gap (floating-rate loans, fixed-rate notes, like a money center bank).',
'<b>Why swaps if we have futures?</b> Longer maturities, cheaper than rolling a pile of forwards, symmetric payoffs like forwards, less credit risk than a forward because of the intermediary and periodic settlement.',
'<b>Comparative advantage:</b> each party borrows where it\'s relatively cheapest and swaps into what it wants. Net cost = cash market rate − swap receipt + swap payment.',
'<b>Basis risk in swaps:</b> the floating index on the swap may not match the one on the balance sheet, the credit premium can change, and amortizing loans don\'t match a fixed notional.'],
trap:'Buyer pays <i>fixed</i>. It sounds backwards, so it shows up on T/F.'}
];

const cards=[
{h:'Contractual return on a loan',e:`1 + k = 1 + ${F('of + (BR + φ)','1 − [b(1 − RR)]')}`,u:'of = fee, BR = base rate, φ = risk premium, b = compensating balance, RR = reserve ratio. Slide example: 10% loan, 0.125% fee, 8% comp balance, 10% RR gives k = 10.91%.'},
{h:'True cost with only a compensating balance',e:`k = ${F('rate','1 − b')}`,u:'No fees, no reserves. 9% with a 10% comp balance costs 10%.'},
{h:'Expected return with default risk',e:'E(r) = p(1 + k) − 1',u:'p = probability of full repayment, zero recovery if default.'},
{h:'Linear probability model',e:'PD = β₁X₁ + β₂X₂ + …',u:'Plug in the ratios. Probability of repayment = 1 − PD.',r:'Compare PD to the bank\'s max allowed PD.'},
{h:'Altman Z score',e:'Z = 1.2X₁ + 1.4X₂ + 3.3X₃ + 0.6X₄ + 1.0X₅',u:'X₁ working capital/TA, X₂ retained earnings/TA, X₃ EBIT/TA, X₄ market value of equity/book value of total liabilities, X₅ sales/TA. Working capital = current assets − current liabilities.',r:'Z &lt; 1.81 reject, 1.81 to 2.99 gray zone, Z &gt; 2.99 approve.'},
{h:'Default probability from the term structure',e:`p = ${F('1 + i','1 + k')} &nbsp; φ = k − i`,u:'i = Treasury strip yield, k = risky zero yield, same maturity. PD = 1 − p. Slide: i = 2.05%, k = 7.80% gives p = 0.9467, PD = 5.33%.'},
{h:'Term structure with partial recovery',e:'p(1 + k) + γ(1 − p)(1 + k) = 1 + i',u:'γ = fraction recovered if default. Solve: p = [(1+i)/(1+k) − γ] ÷ (1 − γ).'},
{h:'Mortality rates and cumulative default',e:`MMR<sub>t</sub> = ${F('defaults in year t','outstanding in year t')}`,u:'Cumulative PD = 1 − (1 − MMR₁)(1 − MMR₂)…(1 − MMRₙ). Slide: 5% then 7% gives 1 − (0.95)(0.93) = 11.65%.'},
{h:'RAROC',e:`RAROC = ${F('one-year net income on loan','loan risk (capital at risk)')}`,u:'Net income = (spread + fees) × loan amount, or income per dollar loaned.',r:'Approve if RAROC &gt; ROE benchmark (cost of equity).'},
{h:'Loan risk using duration',e:`ΔLN = −D<sub>LN</sub> × LN × ${F('ΔR','1 + R')}`,u:'ΔR = largest (99% worst case) increase in the credit spread, R = average rate on that class. Slide: D = 2.7, $1M, ΔR = 1.1%, R = 5% gives $28,286; income $3,000, RAROC 10.61%.'},
{h:'RAROC using default rates',e:`RAROC = ${F('income per $ loaned','unexpected default rate × LGD')}`,u:'Slide: 0.003 ÷ (0.04 × 0.8) = 9.375%. LGD = share of the loan not recovered.'},
{h:'Bond price change (forward hedge)',e:`ΔP = −D × P × ${F('ΔR','1 + R')}`,u:'Use the bond\'s price, not face. Slide: D = 9, $970,000, rates 8% to 10% gives −$161,667, offset by selling forward.'},
{h:'Change in equity (duration gap)',e:`ΔE = −(D<sub>A</sub> − kD<sub>L</sub>) × A × ${F('ΔR','1 + R')}`,u:'k = L / A. Slide: D<sub>A</sub> 5, D<sub>L</sub> 3, A $100M, L $90M, 10% to 11% gives −$2.091M.'},
{h:'Futures position value change',e:`ΔF = −D<sub>F</sub> × (N<sub>F</sub> × P<sub>F</sub>) × ${F('ΔR','1 + R')}`,u:'P<sub>F</sub> = quote × contract size / 100. Hedged when ΔF + ΔE = 0.'},
{h:'Number of futures contracts',e:`N<sub>F</sub> = ${F('(D<sub>A</sub> − kD<sub>L</sub>) × A','D<sub>F</sub> × P<sub>F</sub> × br')}`,u:'Drop br (set it to 1) if no basis risk. br &lt; 1 means more contracts, br &gt; 1 means fewer.',r:'Positive gap: sell this many. Negative gap: buy.'},
{h:'Swap notional for a macrohedge',e:`N<sub>S</sub> = ${F('(D<sub>A</sub> − kD<sub>L</sub>) × A','D<sub>Fixed</sub> − D<sub>Float</sub>')}`,u:'ΔS = −(D<sub>Fixed</sub> − D<sub>Float</sub>) × N<sub>S</sub> × ΔR/(1+R). Positive gap buys the swap.'},
{h:'Net cost after a swap',e:'net = cash liability − swap received + swap paid',u:'Do one column per bank. Compare to what each could get in the market on its own; both should save.'}
];

const P=[
{id:'10.1',ch:'10',c:0,q:'Why is credit risk analysis an important part of FI risk management? What has made it harder?',a:'It decides the loan\'s rate, maturity, collateral, and covenants. Weak analysis means more defaults, and with thin margins that can make an FI insolvent. It\'s gotten harder because FIs now take on credit risk off the balance sheet too (guarantees, commitments, derivatives), not just through loans and bonds.'},
{id:'10.2',ch:'10',c:0,q:'Secured vs unsecured loans. Who bears the risk in a fixed-rate loan? Why do FIs prefer floating rates on long loans?',a:'Secured loans are backed by collateral the lender can seize and are senior. Unsecured loans only have a general claim on assets. In a fixed-rate loan the <b>lender</b> bears interest rate risk. Long-term rates are hard to predict, so floating rates push that risk onto the borrower.'},
{id:'10.3',ch:'10',c:0,q:'Spot loan vs loan commitment. Pros and cons of a commitment for the borrower?',a:'Spot loan: the whole amount is taken now. Commitment: the borrower can draw up to a limit over a period at a preset rate. Pro: guaranteed funds at a locked rate, which is great when rates are rising. Con: it costs money, an up-front fee plus a back-end fee on the unused part.'},
{id:'10.10',ch:'10',c:1,q:'County Bank: 9% one-year loans with a 10% compensating balance. True cost? What if the comp balance is 15%? 20%? (No fees, no reserves.)',a:`True cost = 9% ÷ (1 − b)<div class="scroll"><table><tr><th>Comp balance</th><th class="n">True cost</th></tr><tr><td>10%</td><td class="n">10.00%</td></tr><tr><td>15%</td><td class="n">10.59%</td></tr><tr><td>20%</td><td class="n">11.25%</td></tr></table></div><div class="note">Cost rises at an increasing rate as the comp balance grows.</div>`},
{id:'10.11',ch:'10',c:1,q:'Metrobank: 9% base rate, 0.25% fee, 10% compensating balance, 6% reserve requirement, risk premium 2.5%. (a) Simple promised return? (b) Contractual gross return? (c) Which fee item matters most?',a:`(a) BR + φ = 9% + 2.5% = <b>11.5%</b><br>(b) 1 + k = 1 + (0.0025 + 0.115) ÷ (1 − 0.10 × 0.94) = 1 + 0.1175 ÷ 0.906<div class="final">k = 12.97%</div>(c) The compensating balance. Without it k is 11.75% (−1.22%). Without the fee, 12.69% (−0.28%). Without reserves, 13.06% (+0.09%).`},
{id:'10.15',ch:'10',c:0,q:'Borrower-specific vs market-specific factors in the credit decision, and their effect on the risk premium.',a:'Borrower-specific: <b>reputation</b> (better, lower premium), <b>leverage</b> (more debt, higher premium), <b>earnings volatility</b> (more volatile, higher), <b>collateral</b> (lowers it). Market-specific: <b>business cycle</b> (recession forecast, less lending) and <b>interest rate level</b> (high rates raise defaults). (a) Reputation hurts small, young businesses most since they have no track record. (b) High debt means bigger interest bills and less cash to repay principal. (c) Volatile earnings raise the odds of missing fixed payments.'},
{id:'10.19',ch:'10',c:1,q:'PD = 0.105(D/A) − 0.35(PM). Borrower A: D/A 0.65, PM 5%. Borrower B: D/A 0.45, PM 1%. PDs? Better candidate?',a:`PD<sub>A</sub> = 0.105(0.65) − 0.35(0.05) = <b>5.075%</b><br>PD<sub>B</sub> = 0.105(0.45) − 0.35(0.01) = <b>4.375%</b><div class="final">B is the better candidate. A's higher leverage outweighs its better profit margin.</div>`},
{id:'10.20',ch:'10',c:1,q:'PD = 0.03X₁ + 0.02X₂ − 0.05X₃ (X₁ D/E, X₂ earnings volatility, X₃ profit margin). X₁ 0.75, X₂ 0.25, X₃ 0.10. (a) PD? (b) Repayment probability if D/E is 2.5? (c) Main weakness of the LPM?',a:`(a) 0.03(0.75) + 0.02(0.25) − 0.05(0.10) = <b>2.25%</b><br>(b) PD = 0.03(2.5) + 0.005 − 0.005 = 7.5%, so repayment = <b>92.5%</b><br>(c) Estimated PDs can fall below 0 or above 1, which makes no sense.`},
{id:'10.22',ch:'10',c:1,q:'X₁ 0.75, X₂ 0.10, X₃ 0.05, X₄ 0.10, X₅ 0.65. Altman Z? What does it say?',a:`Z = 1.2(0.75) + 1.4(0.10) + 3.3(0.05) + 0.6(0.10) + 1.0(0.65) = 0.90 + 0.14 + 0.165 + 0.06 + 0.65<div class="final">Z = 1.915, gray zone (between 1.81 and 2.99)</div>Low earnings (X₂, X₃), heavy leverage (X₄), and weak sales (X₅). Lots of cash tied up in low-earning working capital. Don't lend until earnings improve.`},
{id:'10.23',ch:'10',c:1,q:'MNO Inc. ($000s): cash 20, AR 90, inventory 90, P&amp;E 500, TA 700. AP 30, notes 40, accruals 30, LTD 150, equity 450 (RE 300). Sales 500, COGS 360, MV equity = book. (a) Z? (b) Approve a loan? (c) Redo with sales 250 and MV equity half of book. (d) Does the function vary by industry or region?',a:`(a) X₁ = (200 − 100)/700 = 0.1429, X₂ = 300/700 = 0.4286, X₃ = 140/700 = 0.20, X₄ = 450/250 = 1.80, X₅ = 500/700 = 0.7143<br>Z = 0.1714 + 0.6000 + 0.6600 + 1.0800 + 0.7143 = <b>3.2257</b><br>(b) Z &gt; 2.99, <b>approve</b>.<br>(c) EBIT = 250 − 360 = −110, X₃ = −0.1571, X₄ = 225/250 = 0.90, X₅ = 0.3571. Z = <b>1.15</b> &lt; 1.81, <b>deny</b>.<br>(d) Yes, it can. The model is very sensitive to its weights, and industries and regions behave differently, so FIs need to build and validate it on the right sample.`},
{id:'10.25',ch:'10',c:1,q:'One-year Treasury strip yields 6%. Zero recovery. Repayment probability and risk premium for (a) an AA zero at 9.5% and (b) a BB zero at 13.5%?',a:`(a) p = 1.06/1.095 = 0.9680, PD = <b>3.20%</b>, premium = 9.5 − 6 = <b>3.5%</b><br>(b) p = 1.06/1.135 = 0.9339, PD = <b>6.61%</b>, premium = <b>7.5%</b>`},
{id:'10.29',ch:'10',c:1,q:'Marginal PD is 3% in year 1 and 5% in year 2. Cumulative PD over two years?',a:`Survive both years: (0.97)(0.95) = 0.9215<div class="final">Cumulative PD = 1 − 0.9215 = 7.85%</div>`},
{id:'10.37',ch:'10',c:1,q:'$5M loan, duration 4.3, AAA borrower. Average AAA rate 8%, 99% worst-case spread increase 1.2%. Spread 0.3%, fees 0.25%. Capital at risk and RAROC?',a:`ΔLN = −4.3 × $5M × (0.012/1.08) = <b>−$238,889</b><br>Income = 0.003($5M) + 0.0025($5M) = $15,000 + $12,500 = $27,500<div class="final">RAROC = 27,500 / 238,889 = 11.51%</div>`},
{id:'S1',ch:'S',c:1,q:'MC Bancorp (max PD: AAA 0.50%, A 1.25%; RAROC benchmark 8%). Loan 1: AAA one-year C&amp;I loan. Liquidity 2.15, debt/assets 45%, earnings volatility 0.13, profit margin 12%. PD = −0.08X₁ + 0.15X₂ + 1.25X₃ − 0.45X₄. Approve?',a:`PD = −0.08(2.15) + 0.15(0.45) + 1.25(0.13) − 0.45(0.12) = −0.172 + 0.0675 + 0.1625 − 0.054<div class="final">PD = 0.4% &lt; 0.5%, approve</div>`},
{id:'S2',ch:'S',c:1,q:'Loan 2: AA one-year C&amp;I loan, uses Altman Z ($M). Cash 40, AR 120, inventory 210, P&amp;E 1,100, TA 1,470. AP 55, notes 60, accruals 70, LTD 550, equity 735 (RE 200). Sales 1,250, COGS 930, MV equity = 2.2 × book. Approve?',a:`X₁ = (370 − 185)/1,470 = 0.1259, X₂ = 200/1,470 = 0.1361, X₃ = 320/1,470 = 0.2177, X₄ = 2.2(735)/735 = 2.2, X₅ = 1,250/1,470 = 0.8503<br>Z = 0.1510 + 0.1905 + 0.7184 + 1.32 + 0.8503<div class="final">Z = 3.23 &gt; 2.99, approve</div>`},
{id:'S3',ch:'S',c:1,q:'Loan 3: A-rated three-year corporate loan, mortality approach. Annual defaults 0.10%, 0.25%, 0.40%, 0.65%; cumulative 0.10, 0.325, 0.595, 1.858. Approve?',a:`Read the three-year cumulative default: 0.595%.<div class="final">0.595% &lt; 1.25% max, approve</div><div class="note">If you multiply survival rates yourself, 1 − (0.999)(0.9975)(0.996) ≈ 0.75%. Same decision either way.</div>`},
{id:'S4',ch:'S',c:1,q:'Loan 4: $2M, five-year BBB loan. Fee 75 bp, duration 4.5, cost of funds (RAROC benchmark) 8%, max risk premium change 5.5%, market rate 10%. Approve?',a:`ΔLN = −4.5 × $2M × (0.055/1.10) = <b>−$450,000</b><br>Income = 0.10($2M) + 0.0075($2M) − 0.08($2M) = 200,000 + 15,000 − 160,000 = $55,000<div class="final">RAROC = 55,000 / 450,000 = 12.22% &gt; 8%, approve</div>`},
{id:'S5',ch:'S',c:1,q:'Joan Doe mortgage scoring (Ch 10 #43): income $45,000, TDS 10%, checking account, 5 cards, age 27, own with mortgage, 2.5 years at residence, 5.5 years on job, missed 2 payments a year ago. Reject at 120 or below, approve at 190 or above.',a:`20 (income) + 40 (TDS) + 10 (checking) + 10 (5+ cards) + 25 (age) + 20 (mortgage) + 25 (residence) + 50 (job) − 15 (missed payment)<div class="final">Score = 185, goes to the loan committee</div>`},
{id:'S6',ch:'S',c:1,q:'Loan rate 8% (BR 5%, φ 3%), 0.10% fee, 5% compensating balance, 10% reserve requirement. ROA on the loan?',a:`1 + k = 1 + (0.001 + 0.08) ÷ (1 − 0.05 × 0.90) = 1 + 0.081 ÷ 0.955<div class="final">k = 8.48%</div>`},
{id:'17.1',ch:'17',c:0,q:'Describe the sources of operational risk with examples.',a:'<b>People:</b> fraud, breaking rules, poor training (Madoff\'s Ponzi scheme, Barings\' rogue trader). <b>Systems and technology:</b> hardware, software, outages (RBS data wipe). <b>Processes and policies:</b> bad incentives or unclear procedures (Wells Fargo\'s "eight is great" fake accounts). <b>External events:</b> disasters, terrorism, cybercrime (Equifax breach). The categories overlap.'},
{id:'17.8',ch:'17',c:0,q:'Economies of scale vs economies of scope.',a:'<b>Scale:</b> average cost falls as one product\'s output grows (getting bigger). <b>Scope:</b> average cost falls by using shared inputs to make several products (getting broader).'},
{id:'17.18',ch:'17',c:0,q:'What is a daylight overdraft? How does the risk differ on Fedwire vs CHIPS? What does CHIPS do about settlement risk?',a:'A daylight overdraft is when a bank sends out more money during the day than it has in its Fed account. On <b>Fedwire</b> the Fed guarantees every transfer, so the Fed bears the risk. <b>CHIPS</b> is private and can unwind transactions if a bank can\'t cover them. CHIPS members fund an escrow account to cover a failed bank\'s commitments.'},
{id:'17.21',ch:'17',c:0,q:'How have electronic payment systems changed crime and fraud risk?',a:'Fraud now takes more technical skill (hacking in to make unauthorized transfers), but it\'s also created a new kind of white-collar crime and new security problems.'},
{id:'17.22',ch:'17',c:0,q:'What are usury ceilings? How does technology create regulatory risk?',a:'Usury ceilings are state caps on interest rates for things like consumer loans and credit cards. Technology lets FIs run products from the least regulated place (credit cards out of South Dakota or Delaware), which sidesteps the rules regulators meant to enforce.'},
{id:'17.23',ch:'17',c:0,q:'How has technology changed competition risk?',a:'It let nontraditional players (industrial loan companies, car finance firms, airlines issuing cards, FinTech) into financial services, which squeezes the franchise value of banks and thrifts.'},
{id:'23.2',ch:'23',c:0,q:'Differences between futures and forwards, and how both differ from spot.',a:'Spot: pay and deliver now. Forward and futures: price set now, exchange later. <b>Futures</b> are marked to market daily, standardized, exchange traded with the exchange guaranteeing performance (so less default risk), and usually closed out before delivery. <b>Forwards</b> are custom OTC deals, settled only at the end, carry counterparty default risk, and usually end in delivery.'},
{id:'23.4',ch:'23',c:1,q:'FI holds a 15-year $10M par bond priced at 104, YTM 7%, duration 8. Plans to sell in two months and expects rates to hit 8%. Two-month forwards are at 104. What hedge, and show it works.',a:`ΔP = −8 × $10.4M × (0.01/1.07) = <b>−$777,570</b> (price falls to about 96.22)<br>Hedge: <b>sell</b> $10M of the bond forward at 104. If rates rise, buy the bond at about 96.22 and deliver at 104.<div class="final">Forward gain ≈ $777,570 offsets the bond loss</div>`},
{id:'23.5',ch:'23',c:0,q:'Short vs long in futures.',a:'Short = you\'ve agreed to sell the asset later. Long = you\'ve agreed to buy it later. Price and date are set today either way.'},
{id:'23.6',ch:'23',c:1,q:'FI buys a 20-year T-bond futures contract at 95. (a) Obligation? (b) What kind of hedge? (c) Price falls to 94? (d) Price rises to 97?',a:`(a) Take delivery of $100,000 face of 20-year T-bonds for $95,000 later.<br>(b) A <b>long hedge</b>, protecting against falling rates.<br>(c) <b>Loss of $1,000</b> (pays 95,000 for bonds worth 94,000).<br>(d) <b>Gain of $2,000</b>.`},
{id:'23.8',ch:'23',c:0,q:'Buy or sell a forward? (a) Bank holds 3-month CDs as liabilities. (b) Insurer plans to buy bonds in two months. (c) Savings bank will sell Treasuries next month. (d) U.S. bank lends to a French firm in euros. (e) Finance company with D<sub>A</sub> 6 and D<sub>L</sub> 13.',a:'(a) <b>Buy</b>, protects against falling rates.<br>(b) <b>Buy</b>, protects against falling rates (bonds getting pricier).<br>(c) <b>Sell</b>, protects against rising rates.<br>(d) <b>Sell euros forward</b>, protects against the euro falling.<br>(e) <b>Buy</b>, since falling rates would raise liabilities more than assets.'},
{id:'23.9',ch:'23',c:1,q:'20-year 8% T-bond at par, duration 10.292, semiannual. (a) Price impact if rates rise 50 bp? (c) You sold a futures contract at 95; change in value? (d) Bought the bond at par and sold the futures: net?',a:`(a) ΔP = −10.292 × (0.005/1.04) × $100,000 = <b>−$4,948.08</b><br>(c) ΔF = −10.292 × (0.005/1.04) × $95,000 = −$4,700.67, which is a <b>gain of $4,700.67</b> for the short.<br>(d) −4,948.08 + 4,700.67 = <b>−$247.41</b> net`},
{id:'23.10',ch:'23',c:0,q:'Microhedge vs macrohedge. Why is macro usually more efficient?',a:'A microhedge covers one specific asset or liability. A macrohedge covers the duration gap of the whole balance sheet. Macro is cheaper because many positions already offset each other on the balance sheet, so you only hedge what\'s left over instead of paying to hedge everything twice.'},
{id:'23.21',ch:'23',c:1,q:'Assets $950M (D = 10), liabilities $860M (D = 2), equity $90M. (a) Duration gap? (b) Exposure? (c) How to macrohedge? (d) ΔE if ΔR/(1+R) = 1%? (e) T-bond futures at 96, D<sub>F</sub> = 9: change per contract? (f) How many contracts?',a:`(a) 10 − (860/950)(2) = <b>8.19 years</b><br>(b) Hurt if rates <b>rise</b>.<br>(c) <b>Sell</b> futures or forwards.<br>(d) ΔE = −8.19 × $950M × 0.01 = <b>−$77.8M</b><br>(e) ΔF = −9 × $96,000 × 0.01 = −$8,640 per contract, a gain for the short.<br>(f) N<sub>F</sub> = 77.8M / 8,640<div class="final">≈ 9,005 contracts</div><div class="note">The key says 9.005 because it treated $950M as $950,000. With br = 0.90 (problem 22), you\'d need about 10,005.</div>`},
{id:'23.27',ch:'23',c:1,q:'Dudley Hill: A $425M, L $380M, E $45M, D<sub>A</sub> 6, D<sub>L</sub> 2, rates 8% to 9%. (a) Loss to equity? (b) T-bond futures at 122.03125, D<sub>F</sub> 14.5: contracts, buy or sell? (d) Eurodollar futures at 98, D = 0.25, $1M contract? (e) With br = 1.15?',a:`(a) ΔE = −(6 − (380/425)(2)) × $425M × (0.01/1.08) = −4.2118 × 425M × 0.009259<div class="final">ΔE = −$16,574,074 (about 37% of equity)</div>(b) P<sub>F</sub> = $122,031.25. N<sub>F</sub> = (4.2118 × 425M) / (14.5 × 122,031.25) = <b>1,011.6 contracts, sell</b><br>(d) N<sub>F</sub> = 1,790M / (0.25 × 980,000) = <b>7,306 contracts</b><br>(e) 1,011.6 / 1.15 = <b>879.7 contracts</b>`},
{id:'25.1',ch:'25',c:0,q:'How is a swap like a forward?',a:'A forward is one exchange at a set future date and price. A swap is a series of set payments at set dates, so it\'s basically a bundle of forward contracts.'},
{id:'25.2',ch:'25',c:0,q:'FIs already had forwards, futures, and options. Why did they need swaps?',a:'Swaps last longer than the others, so they hedge long-term positions cheaply. An intermediary cuts credit risk and monitoring costs compared to a pile of separate forwards. They\'re marked to market at each payment date, so less credit risk builds up than in a forward. And they cost less than options, which need an up-front premium.'},
{id:'25.3',ch:'25',c:0,q:'Swap buyer vs swap seller. Where does each have its comparative advantage?',a:'The <b>buyer pays fixed</b> and has the advantage in fixed-rate markets. The <b>seller pays floating</b> and has the advantage in floating-rate markets.'},
{id:'25.4',ch:'25',c:1,q:'Insurer: $50M floating bonds at LIBOR + 1%, funded by fixed GICs at 10%. Bank: $50M fixed auto loans at 14%, funded by CDs at LIBOR + 4%. (a, b) Exposures? (c) Goals? (d) Buyer and seller? (f) A workable swap?',a:`(a) Insurer is hurt by <b>falling</b> rates (asset income drops). (b) Bank is hurt by <b>rising</b> rates (funding cost climbs).<br>(c) Insurer wants floating-rate liabilities; bank wants fixed-rate liabilities.<br>(d) Bank pays fixed, so it\'s the <b>buyer</b>. Insurer pays floating, so it\'s the <b>seller</b>.<br>(f) Bank pays insurer 12% fixed, insurer pays bank LIBOR + 2.5%.<div class="scroll"><table><tr><th></th><th>Bank</th><th>Insurer</th></tr><tr><td>Cash liability</td><td>LIBOR + 4%</td><td>10%</td></tr><tr><td>− Swap received</td><td>−(LIBOR + 2.5%)</td><td>−12%</td></tr><tr><td>+ Swap paid</td><td>+12%</td><td>+(LIBOR + 2.5%)</td></tr><tr><td><b>Net cost</b></td><td><b>13.5% fixed</b></td><td><b>LIBOR + 0.5%</b></td></tr></table></div>`},
{id:'25.5',ch:'25',c:0,q:'Basis risk in swaps. (a) Sources? (b) How the buyer ends up with an imperfect hedge? (c) The seller?',a:'(a) The floating index on the swap may not match the one on the balance sheet, and the credit premium over the index can change. (b) The notional is fixed, but the buyer\'s fixed-rate assets shrink over time as loans amortize or prepay. (c) The seller faces the index mismatch and premium changes from (a).'},
{id:'25.6',ch:'25',c:1,q:'Commercial bank: $200M floating loans at T-bill + 2%, funded by fixed deposits at 9% (could issue floating at T-bill + 1.5%). Savings bank: $200M fixed mortgages at 13%, funded by CDs at T-bill + 3% (could issue fixed at 12.5%). (a) Risks? (b, c) A swap that works for both? (d) Cash flows if T-bills are 1.75%, 2.00%, 2.25%, 2.50%? (e) Practical problems?',a:`(a) Commercial bank hurt by <b>falling</b> rates; savings bank hurt by <b>rising</b> rates.<br>(b) Commercial bank pays T-bill + 1%, savings bank pays 9% fixed.<div class="scroll"><table><tr><th></th><th>Savings bank</th><th>Commercial bank</th></tr><tr><td>Cash liability</td><td>T + 3%</td><td>9%</td></tr><tr><td>− Received</td><td>−(T + 1%)</td><td>−9%</td></tr><tr><td>+ Paid</td><td>+9%</td><td>+(T + 1%)</td></tr><tr><td><b>Net</b></td><td><b>11%</b> (vs 12.5% alone)</td><td><b>T + 1%</b> (vs T + 1.5% alone)</td></tr></table></div>(d) Savings bank pays 9% × $200M = $18M each year.<div class="scroll"><table><tr><th>Year</th><th class="n">T + 1%</th><th class="n">Bank pays</th><th class="n">SB pays</th><th class="n">SB net pays</th></tr><tr><td>1</td><td class="n">2.75%</td><td class="n">$5.5M</td><td class="n">$18M</td><td class="n">$12.5M</td></tr><tr><td>2</td><td class="n">3.00%</td><td class="n">$6.0M</td><td class="n">$18M</td><td class="n">$12.0M</td></tr><tr><td>3</td><td class="n">3.25%</td><td class="n">$6.5M</td><td class="n">$18M</td><td class="n">$11.5M</td></tr><tr><td>4</td><td class="n">3.50%</td><td class="n">$7.0M</td><td class="n">$18M</td><td class="n">$11.0M</td></tr></table></div>Net interest yields lock in: commercial bank (T + 2%) − (T + 1%) = <b>1%</b>, savings bank 13% − 11% = <b>2%</b>.<br>(e) Basis risk if the floating rates use different indexes, and amortizing mortgages won\'t match a fixed notional.<div class="note">The solution manual\'s table has typos (it shows $22M and wrong years 2 and 3). These numbers are recomputed.</div>`}
];

const Q=[
['T/F: Raising the loan rate always raises the bank\'s expected return on the loan.',['True','False'],1,'Past the optimal rate k*, higher rates attract riskier borrowers and push them into riskier projects, so repayment probability falls faster than the rate rises.'],
['T/F: In a fixed-rate loan, the borrower bears most of the interest rate risk.',['True','False'],1,'The lender does. If rates rise, the lender is stuck earning below market.'],
['Which of these would LOWER a bank\'s contractual return on a loan, all else equal?',['A higher origination fee','A higher compensating balance','A higher reserve requirement on demand deposits','A higher risk premium'],2,'Reserves held at the Fed reduce the benefit of the compensating balance, so the denominator 1 − b(1 − RR) gets bigger and k falls.'],
['At the retail level, credit decisions are usually',['priced by adjusting the loan rate for each borrower','simple accept/reject decisions (credit rationing)','based only on collateral value','made by syndicates'],1,'Retail lending mostly accepts or rejects. Wholesale uses both price and quantity.'],
['T/F: The major weakness of the linear probability model is that estimated default probabilities can lie outside the 0 to 1 range.',['True','False'],0,'That\'s exactly the problem the logit model fixes.'],
['A borrower has an Altman Z score of 2.4. This means',['low default risk, approve','high default risk, reject','the borrower is in the indeterminate (gray) zone','the model can\'t be used'],2,'Between 1.81 and 2.99 is the gray zone.'],
['Which is NOT one of the five Altman Z score ratios?',['Working capital / total assets','Retained earnings / total assets','Debt / equity','Sales / total assets'],2,'X₄ is market value of equity over book value of total liabilities, not debt/equity.'],
['T/F: If the spread between a corporate zero and a Treasury strip of the same maturity widens, the market-implied probability of default rises.',['True','False'],0,'p = (1+i)/(1+k). Bigger k relative to i means smaller p.'],
['T/F: Mortality rate models avoid the problem of being sensitive to the time period used.',['True','False'],1,'They share that weakness with credit scoring models.'],
['Under RAROC, a loan should be approved when',['RAROC is positive','RAROC exceeds the bank\'s benchmark cost of equity','RAROC is below the risk-free rate','the duration of the loan is under 5 years'],1,'Compare RAROC to the ROE benchmark.'],
['The KMV / Moody\'s option model treats a firm\'s equity as',['a put option on the firm\'s debt','a call option on the firm\'s assets','a forward contract on earnings','a swap of fixed for floating'],1,'Equity holders get whatever assets are worth above the debt, like a call.'],
['T/F: Higher leverage and more volatile earnings both lead to a higher risk premium.',['True','False'],0,'Both are borrower-specific factors that raise default risk.'],
['Which is NOT a source of operational risk under the BIS definition?',['People','Systems and technology','Processes and policies','Changes in market interest rates','External events'],3,'Rate changes are interest rate risk, not operational risk.'],
['T/F: Economies of scope occur when average cost falls as the output of a single product increases.',['True','False'],1,'That\'s economies of scale. Scope is about producing multiple products with shared inputs.'],
['In the three lines of defense model, internal audit',['identifies and manages risk day to day','provides independent assurance to the board and senior management','sets product pricing','is the first line'],1,'Owners are line one, risk and compliance line two, internal audit line three.'],
['T/F: Because the Fed guarantees payment finality on Fedwire, the Fed bears the credit risk if a bank with a daylight overdraft fails.',['True','False'],0,'Regulation J guarantees finality, so the risk lands on the Fed.'],
['Compared with forwards, futures contracts are',['custom, OTC, and settled at maturity','marked to market daily, standardized, and exchange traded','riskier in terms of counterparty default','usually settled by delivery'],1,'Exchange trading and daily settlement cut default risk; delivery rarely happens.'],
['T/F: An FI with a positive duration gap that expects rates to rise should buy interest rate futures.',['True','False'],1,'It should sell. Buying would add a loss on the futures to the loss on the balance sheet.'],
['An insurance company plans to buy bonds in two months. To hedge, it should',['sell a forward','buy a forward','do nothing, it benefits if rates fall','sell futures on its liabilities'],1,'It\'s hurt if rates fall and bond prices rise, so it locks in today\'s price by buying forward.'],
['T/F: Macrohedging the duration gap is generally more efficient than hedging each position with microhedges.',['True','False'],0,'The balance sheet already offsets a lot of risk internally.'],
['If the basis risk ratio br = 0.90, the FI needs',['fewer futures contracts than with no basis risk','more futures contracts than with no basis risk','the same number','no futures at all'],1,'Futures rates move less than spot, so each contract does less work. Divide by 0.9.'],
['T/F: Routine hedging reduces risk to the lowest level possible, but also lowers expected return.',['True','False'],0,'Low risk, low return. Overhedging or selective hedging can look speculative.'],
['T/F: The swap buyer pays floating and receives fixed.',['True','False'],1,'The buyer pays fixed.'],
['A savings bank holding long-term fixed-rate mortgages funded with one-year CDs would most likely',['sell a swap (pay floating)','buy a swap (pay fixed, receive floating)','buy futures','lengthen its CDs with a forward purchase'],1,'Positive gap, hurt by rising rates. Paying fixed and receiving floating turns its short funding into long fixed funding.'],
['T/F: An interest rate swap can be viewed as a succession of forward contracts.',['True','False'],0,'Each payment date is like a forward settling.'],
['A main concern with credit derivatives is that they',['raise interest rate risk','can reduce lenders\' incentive to screen and monitor loans','are illegal for commercial banks','eliminate counterparty risk'],1,'Offloading credit risk can lead to sloppy underwriting, which was a factor in 2008-2009.']
];

const OT=[
{tag:'Exam 1',t:'What FIs do and why they exist',b:[
'<b>Delegated monitor:</b> savers let the FI watch borrowers for them, which cuts agency costs. Without FIs, monitoring would fall on individuals and make investing in corporate debt and equity less attractive and riskier.',
'<b>Asset transformation:</b> FIs buy primary securities (loans, bonds) and issue secondary claims (deposits) that are <i>more</i> liquid and less risky. Diversification is what lets them do it.',
'<b>Maturity intermediation</b> = mismatching the maturities of assets and liabilities. <b>Denomination intermediation</b> = letting small savers own pieces of big assets. Also information production, brokerage, and running the payments system.',
'<b>Agency costs:</b> the risk that owners or managers act against the promises in their securities\' covenants.',
'Managing the money supply is the Fed\'s job, not a function of FIs.'],
trap:'Secondary claims have <i>better</i> liquidity than primary securities, not worse. And bank loans give FIs <i>more</i> monitoring power, not less.'},
{tag:'Exam 1',t:'Banks, their balance sheet, and regulation',b:[
'<b>Depository institutions:</b> commercial banks, savings institutions, credit unions. Investment banks are not.',
'<b>Deposits are liabilities</b> (a source of funds) and the largest one. Loans are the biggest asset. The reserve for loan losses is a contra-asset subtracted from loans.',
'<b>Banks are highly leveraged</b> compared with nonfinancial firms. The number of banks has been <i>falling</i>, and small banks are a shrinking share of assets.',
'<b>Dual banking system:</b> national and state chartered banks coexist. National banks must join the Fed; state banks can choose. Big perk of membership: the discount window.',
'<b>FDIC</b> runs the deposit insurance fund for banks and savings institutions. <b>Safety and soundness regulation</b> covers minimum capital. Dodd-Frank (2010) created the <b>CFPB</b> to protect consumers of financial products.',
'<b>Fed raising rates</b> is contractionary, aimed at cooling inflation. Other tools to do the same: sell securities in open market operations or raise the discount rate (raising reserve requirements works in theory too).',
'Credit unions are nonprofits run to serve members, so ROA isn\'t their main goal.'],
trap:'Not every commercial bank has to be a Fed member, only national banks.'},
{tag:'Exam 1',t:'Bank performance ratios',b:[
'<b>ROE = ROA × EM.</b> ROA = NI / TA, EM (equity multiplier) = TA / equity.',
'<b>ROA = PM × AU.</b> PM = NI / total operating income, AU = total operating income / TA.',
'Total operating income = total interest income + total noninterest income.',
'<b>Net income:</b> interest income − interest expense − provision for loan losses + noninterest income − noninterest expense − taxes. A <i>negative</i> provision adds to income.',
'Explaining "which bank is better": higher ROE, then break it down. Is it from real profitability (PM), using assets well (AU), or just more leverage (EM)? Leverage-driven ROE is riskier.'],
trap:'Round only at the end. On Exam 1 rounding early turned 21.0% into 20.9% and 4.0% into 3.9%, both marked wrong.'},
{tag:'Exam 2',t:'The risks FIs face',b:[
'<b>Interest rate risk:</b> mismatched maturities and durations of assets and liabilities. <b>Market risk:</b> from actively trading assets and liabilities.',
'<b>Credit risk</b>, <b>off-balance-sheet risk</b> (contingencies like loan commitments getting exercised), <b>FX risk</b>, <b>sovereign risk</b> (a foreign government limits or stops payments for political reasons), <b>technology/operational</b>, <b>liquidity</b>, and <b>insolvency</b>.',
'The risks are interrelated. Sovereign risk can\'t be hedged away in the FX market.'],
trap:'Politically motivated limits on foreign currency payments are sovereign risk, not FX risk.'},
{tag:'Exam 2',t:'Liquidity risk',b:[
'Demand deposits create liquidity risk since they can be pulled any time. A <b>net deposit drain</b> means withdrawals are <i>bigger</i> than new deposits. Runs can start from worries about a bank\'s solvency.',
'<b>Purchased liquidity management:</b> borrow (fed funds, repos, CDs) to cover the drain. Balance sheet size stays the same, but borrowed funds are expensive.',
'<b>Stored liquidity management:</b> sell assets (cash, securities) to cover it. Cheap and in-house, but the balance sheet shrinks and you give up income on the assets sold. Banks mix both.',
'<b>Liquidity index:</b> the weighted ratio of fire-sale prices to fair prices. Closer to 1 is more liquid. It measures what you\'d lose dumping assets fast.',
'<b>Liquidity coverage ratio (LCR):</b> high-quality liquid assets ÷ net cash outflows over 30 days, must be at least 100%.'],
trap:'An expected net deposit drain means withdrawals exceed inflows, not the other way around.'},
{tag:'Exam 2',t:'Repricing gap and duration',b:[
'<b>Repricing gap</b> = rate-sensitive assets − rate-sensitive liabilities in a maturity bucket. ΔNII = gap × ΔR. Checking accounts are often left out since their rates don\'t track the market.',
'Positive gap: NII rises when rates rise and falls when rates fall (income moves more than expense). Negative gap is the reverse.',
'<b>Weakness:</b> the repricing model ignores market value effects, so it\'s an incomplete picture of rate risk. Duration fixes that.',
'<b>Duration</b> is the weighted average time to get your cash flows back, and it\'s the asset\'s <b>interest elasticity</b>: ΔP/P = −D × ΔR/(1+R). Higher duration means a bigger price change. Price and rates move in opposite directions.',
'Duration goes <i>up</i> with longer maturity (at a decreasing rate) and <i>down</i> with a higher coupon or a higher yield.',
'<b>Leverage-adjusted duration gap</b> = D<sub>A</sub> − kD<sub>L</sub>. The bigger it is in absolute value, the more exposed the FI. <b>Immunized</b> when it\'s zero: changes in asset values exactly offset changes in liabilities.'],
trap:'Duration and price don\'t move together. When rates rise, prices fall, and a higher duration just makes the fall bigger.'}
];

const OC=[
{h:'ROE breakdown (DuPont)',e:'ROE = ROA × EM = PM × AU × EM',u:'ROA = NI/TA, EM = TA/equity, PM = NI/total operating income, AU = total operating income/TA.'},
{h:'Repricing gap',e:'ΔNII = (RSA − RSL) × ΔR',u:'Only count items that reprice inside the bucket. A 2-year fixed loan isn\'t rate sensitive in a 1-year bucket; a 1-year CD is.'},
{h:'Liquidity index',e:`I = Σ w<sub>i</sub> × ${F('fire-sale price<sub>i</sub>','fair price<sub>i</sub>')}`,u:'w = portfolio weight. Exam 2: 0.5(98/100) + 0.5(90/92) = 0.979.'},
{h:'Liquidity coverage ratio',e:`LCR = ${F('HQLA','net cash outflows over 30 days')} ≥ 100%`,u:'HQLA haircuts: Level 1 0%, Level 2A 15%, Level 2B 50%. Caps: Level 2 at most 40% of HQLA, 2B at most 15%. Outflows = each liability × its run-off rate.'},
{h:'Duration',e:`D = ${F('Σ t × PV(CF<sub>t</sub>)','Σ PV(CF<sub>t</sub>)')}`,u:'t in years. For semiannual bonds use half the coupon and half the yield per period, then t = period/2. Exam 2: 8% 2-year at par = 1.93; 10% semiannual 2-year at par = 1.86.'},
{h:'Duration price change',e:`${F('ΔP','P')} = −D × ${F('ΔR','1 + R')}`,u:'Semiannual: use ΔR/(1 + R/2). The minus sign is the whole point: rates up, price down.'},
{h:'Leverage-adjusted duration gap',e:'DGAP = D<sub>A</sub> − kD<sub>L</sub>, &nbsp;k = L/A',u:'Exam 2: A 800, E 50, so L 750 and k = 0.9375. 1.21 − 0.9375(0.25) = 0.976.'}
];

const PO=[
{id:'E1-NI',ch:'E1',c:1,q:'Exam 1: Calculate net income. Bank #1: interest income 22,554, interest expense 725, provision for loan losses −7, noninterest income 6,229, noninterest expense 15,447, taxes 168. Bank #2: 28,641; 1,364; 2,881; 17,993; 26,698; 5,043.',a:`NI = interest income − interest expense − provision + noninterest income − noninterest expense − taxes<br>Bank #1: 22,554 − 725 − (−7) + 6,229 − 15,447 − 168<div class="final">Bank #1 = 12,450 &nbsp; Bank #2 = 10,648</div><div class="note">You put 12,443 for Bank #1. The −7 provision gets <i>added</i> back, not subtracted.</div>`},
{id:'E1-RAT',ch:'E1',c:1,q:'Exam 1: Bank #1 NI 9,960, total interest income 18,043, noninterest income 4,983, TA 450,498, total liabilities 403,038. Bank #2 NI 11,713, interest income 31,505, noninterest income 19,792, TA 1,291,092, liabilities 1,128,410. Find ROE, ROA, EM, PM, AU. Which bank is doing better?',a:`Equity: 47,460 and 162,682. Total operating income: 23,026 and 51,297.<div class="scroll"><table><tr><th></th><th class="n">Bank #1</th><th class="n">Bank #2</th></tr><tr><td>ROE = NI/equity</td><td class="n">21.0%</td><td class="n">7.2%</td></tr><tr><td>ROA = NI/TA</td><td class="n">2.2%</td><td class="n">0.9%</td></tr><tr><td>EM = TA/equity</td><td class="n">9.5</td><td class="n">7.9</td></tr><tr><td>PM = NI/op. income</td><td class="n">43.3%</td><td class="n">22.8%</td></tr><tr><td>AU = op. income/TA</td><td class="n">5.1%</td><td class="n">4.0%</td></tr></table></div>Bank #1 is better: higher ROE driven by a much higher profit margin and better asset use, not just leverage.<div class="note">You lost points on 20.9% (it\'s 20.99%, so 21.0%) and 3.9% (3.97%, so 4.0%). Keep full decimals until the end.</div>`},
{id:'E1-W1',ch:'E1',c:0,q:'Exam 1 written: The Fed recently raised rates. What is it trying to do, and what else could it do to get the same result?',a:'It\'s trying to slow the economy and bring inflation back toward its 2% target by making borrowing more expensive (contractionary policy). It could also sell Treasuries in open market operations, raise the discount rate, or raise reserve requirements.'},
{id:'E1-W2',ch:'E1',c:0,q:'Exam 1 written: What agency did Dodd-Frank (2010) create and what does it do?',a:'The Consumer Financial Protection Bureau (CFPB). It writes and enforces rules protecting consumers of financial products like mortgages, credit cards, and loans, which was a response to abusive lending before the crisis.'},
{id:'E2-LI',ch:'E2',c:1,q:'Exam 2: A DI holds 50% one-month T-bills and 50% real estate loans. T-bills fetch $98 per $100 today or $100 at maturity in a month. Loans fetch $90 today or $92 in a month. One-month liquidity index?',a:`I = 0.5(98/100) + 0.5(90/92) = 0.49 + 0.4891<div class="final">I = 0.979</div>`},
{id:'E2-GAP',ch:'E2',c:1,q:'Exam 2: Rates rise 75 bp for an FI with a repricing gap of −$15 million. Change in NII?',a:`ΔNII = −$15M × 0.0075<div class="final">−$112,500</div>`},
{id:'E2-RG',ch:'E2',c:1,q:'Exam 2: An FI funds a $250,000 two-year fixed-rate loan with a $200,000 one-year CD. (a) One-year repricing gap? (b) Effect on NII of a 100 bp rate <i>decrease</i>?',a:`(a) RSA = 0 (the loan doesn't reprice within a year), RSL = $200,000. Gap = <b>−$200,000</b><br>(b) ΔNII = −200,000 × (−0.01)<div class="final">−$200,000 gap; NII rises $2,000</div>`},
{id:'E2-DG',ch:'E2',c:1,q:'Exam 2: Assets $800, equity $50, D<sub>A</sub> = 1.21, D<sub>L</sub> = 0.25. Leverage-adjusted duration gap?',a:`L = 750, k = 750/800 = 0.9375<br>1.21 − 0.9375(0.25) = 1.21 − 0.2344<div class="final">0.976</div>`},
{id:'E2-D1',ch:'E2',c:1,q:'Exam 2: Duration of an 8% annual-pay two-year note selling at par?',a:`PV: 8/1.08 = 7.407, 108/1.08² = 92.593<br>D = (1 × 7.407 + 2 × 92.593) / 100<div class="final">D = 1.93 years</div>`},
{id:'E2-D2',ch:'E2',c:1,q:'Exam 2: Duration of a two-year Treasury with a 10% semiannual coupon trading at par?',a:`Per period: $5 coupon, 5% yield, 4 periods. PVs: 4.762, 4.535, 4.319, 86.384<br>D = (0.5 × 4.762 + 1 × 4.535 + 1.5 × 4.319 + 2 × 86.384) / 100<div class="final">D = 1.86 years</div>`},
{id:'E2-LCR',ch:'E2',c:1,q:'Exam 2: Assets: cash 12, Fed deposits 19, Treasuries 125 (all Level 1), GNMA 94 and AA corporate loans 138 (Level 2A), BB corporate loans 106 (Level 2B), premises 20. Liabilities and run-off: stable retail 55 (3%), less stable retail 20 (10%), stable small business 80 (5%), less stable small business 49 (10%), nonfinancial corporates 250 (75%), equity 60. LCR?',a:`Net outflows = 55(0.03) + 20(0.10) + 80(0.05) + 49(0.10) + 250(0.75) = 1.65 + 2 + 4 + 4.9 + 187.5 = <b>$200.05</b><br>HQLA before caps: Level 1 = 156, Level 2A = 232 × 0.85 = 197.2, Level 2B = 106 × 0.5 = 53. Level 2 is way over the 40% cap, so it gets cut back.<div class="final">Exam key: LCR = 1.1226</div><div class="note">Heads up: the key implies HQLA of about $224.6, but the standard Basel cap math gives HQLA = $260 (LCR ≈ 1.30). Check the liquidity slides for exactly how your professor applies the caps. The outflow side ($200.05) is solid either way. You entered 2.26, which is roughly what you get with no haircuts or caps.</div>`},
{id:'E2-W1',ch:'E2',c:0,q:'Exam 2 written: Two ways a DI can offset a net deposit drain. How do they differ, with costs and benefits?',a:'<b>Purchased liquidity management:</b> borrow in the money markets (fed funds, repos, CDs) to replace the lost deposits. The asset side and balance sheet size stay the same, but borrowed funds cost more and depend on market access. <b>Stored liquidity management:</b> sell liquid assets like cash and securities. It\'s cheaper and in-house, but the balance sheet shrinks and you lose the income on what you sold. Most banks use a mix.'},
{id:'E2-W2',ch:'E2',c:0,q:'Exam 2 written: How is duration related to the interest elasticity of a fixed-income security? What\'s the relationship between duration and price?',a:'Duration <i>is</i> the interest elasticity: ΔP/P = −D × ΔR/(1+R), so it measures how much the price changes for a given rate change. Higher duration, bigger price swings. Price and rates move in opposite directions, and duration scales that move. Duration rises with maturity (at a decreasing rate) and falls with a higher coupon or yield.<div class="note">Your answer said duration and price move together. They don\'t. Duration sets how far price falls when rates rise.</div>'}
];

const OQ=[
['T/F: If FIs didn\'t do the monitoring, investing in corporate debt and equity would be less attractive and riskier for individuals.',['True','False'],0,'That\'s the delegated monitor role.'],
['T/F: The risk that an asset\'s sale price will be below its purchase price is called liquidity risk.',['True','False'],1,'That\'s price risk. Liquidity risk is about needing cash fast.'],
['T/F: Because bank loans are shorter than most debt contracts, FIs have less monitoring power over borrowers.',['True','False'],1,'Shorter maturities give FIs more power, since they can refuse to roll the loan over.'],
['T/F: FIs provide secondary claims to savers that are less liquid than primary securities like stocks and bonds.',['True','False'],1,'Secondary claims like deposits are more liquid. That\'s the whole appeal.'],
['T/F: As a delegated monitor, an FI\'s actions reduce agency costs.',['True','False'],0,'One monitor beats thousands of small investors each trying to watch the borrower.'],
['T/F: All commercial banks must be members of the Federal Reserve System.',['True','False'],1,'Only nationally chartered banks must. State banks can choose.'],
['T/F: A major difference between banks and nonfinancial firms is banks\' low leverage.',['True','False'],1,'Banks are highly leveraged.'],
['Which of the following refers to "maturity intermediation"?',['Creating a mature secondary market','Overcoming large minimum denominations','Mismatching the maturities of assets and liabilities','Reducing information costs'],2,'FIs take on short-term deposits and make long-term loans.'],
['The possibility that owners or managers act against the promises in their securities\' covenants is',['liquidity risk','price risk','credit risk','agency costs'],3,'Agency costs come from managers not acting in the investors\' interest.'],
['Requiring a minimum level of capital is part of',['investor protection regulation','safety and soundness regulation','entry regulation','consumer protection regulation'],1,'Capital is the buffer that keeps the FI solvent.'],
['A primary advantage of Federal Reserve membership is',['correspondent banking services','lower reserves','direct access to the discount window','lower compliance costs'],2,'Members can borrow from the Fed directly.'],
['Which agency manages the deposit insurance fund for both banks and savings institutions?',['FSLIC','OCC','FDIC','The Fed'],2,'FSLIC no longer exists; FDIC runs it all.'],
['T/F: An expected net deposit drain means withdrawals are less than deposit inflows.',['True','False'],1,'A drain means withdrawals exceed inflows.'],
['T/F: A positive repricing gap means a rate decrease will cut interest expense more than interest income.',['True','False'],1,'With more RSA than RSL, income falls more, so NII drops.'],
['T/F: The repricing gap is an incomplete measure of interest rate risk because it ignores the market value effects of rate changes.',['True','False'],0,'That\'s the key weakness, and why we use duration.'],
['T/F: For a given maturity, duration increases as the coupon payment declines.',['True','False'],0,'Less cash comes back early, so the weighted time is longer.'],
['T/F: For a given maturity, duration decreases as the market yield increases.',['True','False'],0,'Higher yields shrink the weight on distant cash flows.'],
['Politically motivated limits on payments of foreign currency expose an FI to',['FX risk','off-balance-sheet risk','sovereign risk','credit risk'],2,'It\'s a government choosing not to pay, not a currency move.'],
['The potential exercise of unanticipated contingencies, like loan commitments, can cause',['interest rate risk','technology risk','off-balance-sheet risk','FX risk'],2,'Contingent claims sit off the balance sheet until they\'re used.'],
['A disadvantage of purchased liquidity management is',['the balance sheet shrinks','the relatively high cost of purchased liabilities','tax considerations','no access to money markets'],1,'Borrowing on short notice is expensive.'],
['A disadvantage of stored liquidity management is',['the high cost of purchased liabilities','the balance sheet shrinks','it depends on market access','it increases leverage'],1,'You sell assets, so the balance sheet gets smaller.'],
['Which is true about the leverage-adjusted duration gap?',['It equals D<sub>A</sub> − D<sub>L</sub>','The larger it is in absolute value, the more exposed the FI is to rate shocks','It equals duration divided by (1 + R)','It shows the dollar size of net worth'],1,'It\'s D<sub>A</sub> − kD<sub>L</sub>, and bigger means more exposure.'],
['A balance sheet is immunized when',['the maturity gap is zero','the repricing gap is zero','changes in asset values from a rate move are exactly offset by changes in liability values','modified duration equals dollar duration'],2,'That happens when the leverage-adjusted duration gap is zero.']
];

const W=[
['Why might a bank refuse to raise the rate on a risky borrower and just turn them down instead?','Past a certain rate, charging more backfires. Higher rates attract riskier borrowers (adverse selection) and push existing borrowers toward riskier projects (risk shifting). The repayment probability drops faster than the rate goes up, so the expected return E(r) = p(1 + k) − 1 actually falls. So instead of pricing up, the bank rations credit and says no.'],
['Compare two ways to calculate RAROC.','Both use one-year income on the loan (spread plus fees) on top. The <b>duration method</b> estimates loan risk as the drop in the loan\'s value from a worst-case (99th percentile) jump in the credit spread: ΔLN = −D × LN × ΔR/(1+R). The <b>default rate method</b> uses the unexpected default rate times loss given default. Either way, approve the loan if RAROC beats the bank\'s cost of equity.'],
['Compare futures and forward contracts. Why do FIs use futures more for hedging?','Both lock in a price today for a trade later. Forwards are custom, traded OTC, settled once at the end, carry counterparty default risk, and usually end in delivery. Futures are standardized, exchange traded, marked to market daily, and guaranteed by the exchange, so default risk is lower and positions are easy to close. That liquidity and lower credit risk is why FIs hedge with futures more often.'],
['How can a bank with a positive duration gap hedge with futures and with a swap?','A positive gap means assets are longer than liabilities, so rising rates cut equity. With <b>futures</b>, the bank sells N<sub>F</sub> = (D<sub>A</sub> − kD<sub>L</sub>)A / (D<sub>F</sub> × P<sub>F</sub>) contracts; if rates rise, the short gains and offsets the equity loss. With a <b>swap</b>, it buys the swap (pays fixed, receives floating) with notional N<sub>S</sub> = (D<sub>A</sub> − kD<sub>L</sub>)A / (D<sub>Fixed</sub> − D<sub>Float</sub>). Basis risk means neither hedge is perfect.'],
['What are the weaknesses of credit scoring (discriminant) models like Altman\'s Z?','They only sort borrowers into two groups (default or not) when reality is a spectrum. The weights aren\'t stable over time. They ignore hard-to-measure factors like reputation and the business cycle. And there\'s no good database of defaulted loans to test them against.'],
['Describe operational risk and how banks try to manage it.','Operational risk is losses from failed internal processes, people, and systems, or from external events. Sources include rogue employees, system failures, bad incentives, and cyberattacks. Banks manage it with the three lines of defense (business owners, risk and compliance oversight, internal audit), vendor due diligence, data management, and holding capital for it under Basel (basic indicator, standardized, or advanced measurement approaches).']
];

const rnd=(a,b,s)=>{const n=Math.round((Math.random()*(b-a)+a)/s)*s;return +n.toFixed(6)};
const pc=x=>(x*100).toFixed(2)+'%';
const money=x=>'$'+Math.round(x).toLocaleString('en-US');
const gens={
 loan:{n:'Loan return k',g(){const br=rnd(4,8,.25),ph=rnd(1,4,.25),of=rnd(.05,.5,.05),b=rnd(0,15,1),rr=rnd(0,10,1);const k=(of/100+(br+ph)/100)/(1-(b/100)*(1-rr/100));return{t:`Base rate ${br}%, risk premium ${ph}%, origination fee ${of}%, compensating balance ${b}%, reserve requirement ${rr}%. What is the contractual return k?`,ans:k*100,u:'%',s:`1 + k = 1 + (${of/100} + ${(br+ph)/100}) ÷ (1 − ${b/100}(1 − ${rr/100})) = 1 + ${(of/100+(br+ph)/100).toFixed(4)} ÷ ${(1-(b/100)*(1-rr/100)).toFixed(4)}, so k = ${pc(k)}`}}},
 lpm:{n:'Linear probability',g(){const b1=rnd(.05,.2,.005),b2=rnd(.1,.5,.05),x1=rnd(.3,.8,.05),x2=rnd(.01,.12,.01);const pd=b1*x1-b2*x2;return{t:`PD = ${b1}(D/A) − ${b2}(profit margin). The borrower has D/A = ${x1} and a profit margin of ${(x2*100).toFixed(0)}%. What is the PD?`,ans:pd*100,u:'%',s:`${b1}(${x1}) − ${b2}(${x2}) = ${(b1*x1).toFixed(5)} − ${(b2*x2).toFixed(5)} = ${pc(pd)}`}}},
 term:{n:'Term structure PD',g(){const i=rnd(2,6,.25),k=+(i+rnd(1,6,.25)).toFixed(2);const p=(1+i/100)/(1+k/100);return{t:`One-year Treasury strip yields ${i}% and a one-year corporate zero yields ${k}%. Assuming zero recovery, what is the probability of default?`,ans:(1-p)*100,u:'%',s:`p = ${(1+i/100).toFixed(4)} ÷ ${(1+k/100).toFixed(4)} = ${p.toFixed(4)}, so PD = 1 − p = ${pc(1-p)}. Risk premium = ${(k-i).toFixed(2)}%.`}}},
 cum:{n:'Cumulative PD',g(){const m=[rnd(1,4,.5),rnd(2,6,.5),rnd(2,7,.5)];const s=m.reduce((a,x)=>a*(1-x/100),1);return{t:`Marginal default probabilities are ${m[0]}% in year 1, ${m[1]}% in year 2, and ${m[2]}% in year 3. What is the cumulative probability of default over three years?`,ans:(1-s)*100,u:'%',s:`Survival = ${m.map(x=>(1-x/100).toFixed(3)).join(' × ')} = ${s.toFixed(4)}, so cumulative PD = ${pc(1-s)}`}}},
 raroc:{n:'RAROC (duration)',g(){const D=rnd(2,6,.1),L=rnd(1,10,1),dR=rnd(.5,2,.1),R=rnd(4,9,.5),sp=rnd(.2,.5,.05),fe=rnd(.1,.3,.05);const risk=D*L*1e6*(dR/100)/(1+R/100);const inc=(sp+fe)/100*L*1e6;return{t:`$${L} million loan, duration ${D} years. Average rate on this rating class is ${R}%, and the 99% worst-case spread increase is ${dR}%. Spread is ${sp}% and fees are ${fe}%. What is the RAROC?`,ans:inc/risk*100,u:'%',s:`ΔLN = ${D} × $${L}M × (${dR/100} ÷ ${(1+R/100).toFixed(3)}) = ${money(risk)}. Income = (${sp}% + ${fe}%) × $${L}M = ${money(inc)}. RAROC = ${money(inc)} ÷ ${money(risk)} = ${(inc/risk*100).toFixed(2)}%`}}},
 de:{n:'Change in equity',g(){const A=rnd(100,500,10),L=+(A*rnd(.85,.93,.01)).toFixed(0),da=rnd(3,8,.5),dl=rnd(1,3,.5),R=rnd(5,9,1),dr=rnd(.5,1.5,.25);const gap=da-(L/A)*dl;const dE=-gap*A*(dr/100)/(1+R/100);return{t:`Assets $${A}M (D = ${da}), liabilities $${L}M (D = ${dl}). Rates rise from ${R}% to ${R+dr}%. What is the change in equity, in $ millions?`,ans:dE,u:'$M',s:`Gap = ${da} − (${L}/${A})(${dl}) = ${gap.toFixed(4)}. ΔE = −${gap.toFixed(4)} × $${A}M × (${dr/100} ÷ ${(1+R/100).toFixed(2)}) = ${dE.toFixed(3)} million`}}},
 nf:{n:'Futures contracts',g(){const A=rnd(100,500,10),L=+(A*rnd(.85,.93,.01)).toFixed(0),da=rnd(3,9,.5),dl=rnd(1,3,.5),df=rnd(8,15,.5),q=rnd(94,122,.25);const gap=da-(L/A)*dl;const PF=q*1000;const nf=gap*A*1e6/(df*PF);return{t:`Assets $${A}M (D = ${da}), liabilities $${L}M (D = ${dl}). T-bond futures are quoted at ${q} per $100 ($100,000 contract), D<sub>F</sub> = ${df}. No basis risk. How many contracts to fully hedge?`,ans:nf,u:'contracts',s:`P<sub>F</sub> = ${money(PF)}. Gap = ${gap.toFixed(4)}. N<sub>F</sub> = (${gap.toFixed(4)} × $${A}M) ÷ (${df} × ${money(PF)}) = ${nf.toFixed(1)}. Gap is ${gap>0?'positive, so sell':'negative, so buy'}.`}}},
 gap:{n:'Repricing gap ΔNII',g(){const g=rnd(-40,40,5)||10,d=rnd(-150,150,25)||50;const v=g*1e6*d/10000;return{t:`An FI has a one-year repricing gap of ${g<0?'−':''}$${Math.abs(g)} million. Rates ${d>0?'rise':'fall'} ${Math.abs(d)} basis points. What is the change in NII, in dollars?`,ans:v,u:'$',s:`ΔNII = gap × ΔR = ${g}M × ${(d/10000).toFixed(4)} = ${v<0?'−':''}${money(Math.abs(v))}`}}},
 dur:{n:'Bond duration',g(){const c=rnd(4,10,1),y=rnd(3,11,1),n=rnd(2,4,1);let pv=0,w=0;for(let t=1;t<=n;t++){const cf=c+(t==n?100:0);const v=cf/Math.pow(1+y/100,t);pv+=v;w+=t*v}const D=w/pv;return{t:`What is the duration of a ${n}-year bond with a ${c}% annual coupon when the yield is ${y}%?`,ans:D,u:'years',s:`Discount each cash flow at ${y}%, weight by year: Σ t × PV = ${w.toFixed(3)}, price = ${pv.toFixed(3)}. D = ${w.toFixed(3)} ÷ ${pv.toFixed(3)} = ${D.toFixed(3)} years`}}},
 roe:{n:'ROE breakdown',g(){const ta=rnd(200,1500,50)*1000,ni=Math.round(ta*rnd(.006,.02,.001)),eq=Math.round(ta*rnd(.08,.13,.005)),oi=Math.round(ta*rnd(.04,.07,.005));return{t:`Total assets ${ta.toLocaleString('en-US')}, equity ${eq.toLocaleString('en-US')}, net income ${ni.toLocaleString('en-US')}, total operating income ${oi.toLocaleString('en-US')}. What is ROE? (Then check it equals PM × AU × EM.)`,ans:ni/eq*100,u:'%',s:`ROE = ${ni.toLocaleString('en-US')} ÷ ${eq.toLocaleString('en-US')} = ${(ni/eq*100).toFixed(2)}%. PM = ${(ni/oi*100).toFixed(2)}%, AU = ${(oi/ta*100).toFixed(2)}%, EM = ${(ta/eq).toFixed(2)}, and ${(ni/oi*100).toFixed(2)}% × ${(oi/ta).toFixed(4)} × ${(ta/eq).toFixed(2)} = ${(ni/eq*100).toFixed(2)}%`}}},
 ns:{n:'Swap notional',g(){const A=rnd(200,800,50),L=+(A*rnd(.85,.93,.01)).toFixed(0),da=rnd(5,10,.5),dl=rnd(1,4,.5),dx=rnd(4,8,.5),dfl=rnd(.5,2,.5);const gap=da-(L/A)*dl;const ns=gap*A/(dx-dfl);return{t:`Assets $${A}M (D = ${da}), liabilities $${L}M (D = ${dl}). Swap fixed side has duration ${dx}, floating side ${dfl}. What notional (in $ millions) fully hedges?`,ans:ns,u:'$M',s:`Gap = ${da} − (${L}/${A})(${dl}) = ${gap.toFixed(4)}. N<sub>S</sub> = (${gap.toFixed(4)} × $${A}M) ÷ (${dx} − ${dfl}) = $${ns.toFixed(2)}M. Positive gap, so buy the swap (pay fixed).`}}}
};


/* =====================================================================
   SITE STRUCTURE
   ===================================================================== */
const CHAPTERS = [
  { key: 'credit-1', name: 'Credit Risk I', ch: 'Chapter 10', topic: 't-loan', practice: '10', formulas: true },
  { key: 'credit-2', name: 'Credit Risk II', ch: 'Chapter 10', topic: 't-models', practice: '10', formulas: true },
  { key: 'operational', name: 'Operational Risk', ch: 'Chapter 17', topic: 't-op', practice: '17', formulas: false },
  { key: 'futures', name: 'Futures & Forwards', ch: 'Chapter 23', topic: 't-fut', practice: '23', formulas: true },
  { key: 'swaps', name: 'Swaps', ch: 'Chapter 25', topic: 't-swap', practice: '25', formulas: true }
];

/* "When to use" lines for the formula sheet, in the same order as the formula lists above. */
const USE_NEW = [
  'Pricing a loan that has an origination fee, a compensating balance, and reserve requirements.',
  'The only add-on to the stated rate is a compensating balance.',
  'Adjusting a promised loan return for the chance of default.',
  'You are given a linear probability model and the borrower\'s ratios.',
  'Scoring a corporate borrower from its balance sheet and income statement.',
  'Backing out the market-implied default probability from a risky zero and a Treasury strip, with zero recovery.',
  'Same setup as the term structure model, but part of the loan is recovered in default.',
  'Using historical default data to get marginal and cumulative default probabilities.',
  'Deciding whether a loan earns enough for the risk it adds.',
  'Estimating capital at risk for RAROC from the loan\'s duration.',
  'Estimating capital at risk from the unexpected default rate and loss given default.',
  'Measuring the loss on a bond position you plan to hedge with a forward.',
  'Finding how much equity changes when rates move.',
  'Finding the gain or loss on a futures position.',
  'Sizing a futures macrohedge of the duration gap.',
  'Sizing a swap macrohedge of the duration gap.',
  'Checking that a swap lowers each party\'s funding cost.'
];
const USE_OLD = [
  'Comparing bank performance and explaining where ROE comes from.',
  'Estimating the change in net interest income for a given rate change.',
  'Measuring how much value an FI gives up by selling assets quickly.',
  'Checking whether an FI holds enough liquid assets to cover 30 days of outflows.',
  'Computing the weighted average time to receive a bond\'s cash flows.',
  'Estimating a bond\'s price change for a given rate change.',
  'Measuring how exposed the FI\'s equity is to rate changes.'
];
const FGROUPS = [
  { key: 'credit-1', name: 'Credit Risk I', list: cards, use: USE_NEW, idx: [0, 1, 2] },
  { key: 'credit-2', name: 'Credit Risk II', list: cards, use: USE_NEW, idx: [3, 4, 5, 6, 7, 8, 9, 10] },
  { key: 'futures', name: 'Futures & Forwards', list: cards, use: USE_NEW, idx: [11, 12, 13, 14] },
  { key: 'swaps', name: 'Swaps', list: cards, use: USE_NEW, idx: [15, 16] },
  { key: 'exams', name: 'Exams 1 & 2', list: OC, use: USE_OLD, idx: OC.map((_, i) => i) }
];

const TITLES = {
  home: 'Home', review: 'Chapter Review', formulas: 'Formula Sheet', calculations: 'Calculation Practice',
  practice: 'Practice Problems', quiz: 'Concept Quiz', written: 'Written Questions', exams: 'Exams 1 & 2'
};
const EXAM_SUBS = ['concepts', 'formulas', 'problems', 'quiz'];

/* =====================================================================
   SHARED HELPERS
   ===================================================================== */
function setReveal(btn, panel, open) {
  panel.classList.toggle('open', open);
  if (btn) btn.setAttribute('aria-expanded', String(open));
}
function pressed(buttons, test) {
  buttons.forEach(b => b.setAttribute('aria-pressed', String(test(b))));
}
const listeners = [];
function onProgress(fn) { listeners.push(fn); }
function progressChanged() { listeners.forEach(fn => fn()); }

/* =====================================================================
   THEME
   ===================================================================== */
const themeBtn = $('#theme-toggle');
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
}
applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
themeBtn.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  store.set('bk-theme', next);
});

/* Keep sticky offsets in sync with the header height. */
const header = $('#site-header');
function syncHeader() { document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px'); }
syncHeader();
if ('ResizeObserver' in window) new ResizeObserver(syncHeader).observe(header); else window.addEventListener('resize', syncHeader);

/* =====================================================================
   CHAPTER REVIEW
   ===================================================================== */
const topicById = {};
topics.forEach(t => { topicById[t.id] = t; });
$('#review-tabs').innerHTML = CHAPTERS.map(c => `<a href="#/review/${c.key}" data-sub="${c.key}">${c.name}</a>`).join('');
$('#review-body').innerHTML = CHAPTERS.map(c => {
  const t = topicById[c.topic];
  const rel = [];
  if (c.formulas) rel.push(`<a href="#/formulas/${c.key}">Formulas for this chapter</a>`);
  rel.push(`<a href="#/practice/${c.practice}">${c.ch} practice problems</a>`);
  return `<article class="chapter sub" data-sub="${c.key}" hidden>
    <p class="eyebrow">${c.ch}</p>
    <h2>${c.name}</h2>
    <p class="lede">${t.t}</p>
    <ul class="notes">${t.b.map(x => `<li>${x}</li>`).join('')}</ul>
    <aside class="callout" aria-label="Common mistake"><p class="callout-label">Common mistake</p><p>${t.trap}</p></aside>
    <p class="related">Related: ${rel.join(' · ')}</p>
  </article>`;
}).join('');

/* =====================================================================
   EXAM CONCEPTS
   ===================================================================== */
$('#exam-concepts').innerHTML = OT.map(t => `<section class="concept">
  <p class="eyebrow">${t.tag}</p>
  <h2>${t.t}</h2>
  <ul class="notes">${t.b.map(x => `<li>${x}</li>`).join('')}</ul>
  <aside class="callout" aria-label="Common mistake"><p class="callout-label">Common mistake</p><p>${t.trap}</p></aside>
</section>`).join('');

/* =====================================================================
   FORMULAS
   ===================================================================== */
function formulaHTML(c, use) {
  return `<div class="f-item" data-search="${strip(c.h + ' ' + c.e + ' ' + c.u + ' ' + (c.r || '') + ' ' + use).replace(/"/g, '')}">
    <div class="f-head"><h3>${c.h}</h3><p class="f-when">${use}</p></div>
    <div class="f-body">
      <div class="eq">${c.e}</div>
      <dl class="f-dl"><dt>Variables and notes</dt><dd>${c.u}</dd>${c.r ? `<dt>Decision rule</dt><dd class="rule">${c.r}</dd>` : ''}</dl>
    </div>
  </div>`;
}
$('#formula-list').innerHTML = FGROUPS.map(g => `<section class="f-group" data-group="${g.key}"><h2>${g.name}</h2>${g.idx.map(i => formulaHTML(g.list[i], g.use[i] || '')).join('')}</section>`).join('');
$('#exam-formulas').innerHTML = OC.map((c, i) => formulaHTML(c, USE_OLD[i] || '')).join('');

const fFilters = $('#formula-filters');
fFilters.innerHTML = `<button type="button" class="chip" data-f="all">All</button>` + FGROUPS.map(g => `<button type="button" class="chip" data-f="${g.key}">${g.name}</button>`).join('');
const fSearch = $('#formula-search');
const hedge = $('#hedge-table');
const hedgeText = strip(hedge.textContent);
let fFilter = 'all';
function applyFormulaFilter() {
  const q = fSearch.value.trim().toLowerCase();
  let shown = 0;
  $$('#formula-list .f-group').forEach(g => {
    const inGroup = fFilter === 'all' || fFilter === g.dataset.group;
    let n = 0;
    $$('.f-item', g).forEach(it => {
      const vis = inGroup && (!q || it.dataset.search.includes(q));
      it.hidden = !vis;
      if (vis) n++;
    });
    g.hidden = n === 0;
    shown += n;
  });
  const hedgeVis = ['all', 'futures', 'swaps'].includes(fFilter) && (!q || hedgeText.includes(q));
  hedge.hidden = !hedgeVis;
  $('#formula-empty').hidden = shown > 0 || hedgeVis;
  pressed($$('button', fFilters), b => b.dataset.f === fFilter);
}
fFilters.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  fFilter = b.dataset.f; applyFormulaFilter();
});
fSearch.addEventListener('input', applyFormulaFilter);
applyFormulaFilter();

/* =====================================================================
   PRACTICE PROBLEM LISTS (used for Practice Problems and Exam problems)
   ===================================================================== */
let done = store.get('bk-done', {});

function ProblemList(opts) {
  const root = opts.root;
  const state = { ch: 'all', type: 'all', hide: false };
  const chipRow = (name, label, options) => `<div class="filter-row"><span class="label">${label}</span><div class="chips" role="group" aria-label="${label}">${options.map(([v, t]) => `<button type="button" class="chip" data-${name}="${v}">${t}</button>`).join('')}</div></div>`;
  root.innerHTML = chipRow('ch', opts.chapterLabel, opts.chapters) + chipRow('type', 'Type', opts.types) +
    `<div class="practice-head">
      <label class="check"><input type="checkbox" class="hide-done"> Hide completed problems</label>
      <div class="practice-progress"><span class="count"></span><div class="bar"><i></i></div></div>
    </div>
    <div class="problem-list">${opts.items.map(p => {
      const aid = 'ans-' + safeId(p.id);
      return `<article class="problem ${done[p.id] ? 'done' : ''}" data-id="${p.id}" data-ch="${p.ch}" data-c="${p.c}">
        <div class="problem-meta"><span class="pid">${opts.label(p)}</span><span>${p.c ? 'Calculation' : opts.conceptName}</span><span class="status">Completed</span></div>
        <p class="problem-q">${p.q}</p>
        <div class="problem-actions">
          <button type="button" class="btn" data-act="show" aria-expanded="false" aria-controls="${aid}">Show answer</button>
          <button type="button" class="btn" data-act="done" aria-pressed="${done[p.id] ? 'true' : 'false'}">${done[p.id] ? 'Completed' : 'Mark complete'}</button>
        </div>
        <div class="reveal" id="${aid}"><div><div class="answer">${p.a}</div></div></div>
      </article>`;
    }).join('')}</div>
    <p class="empty" hidden>No problems match these filters.</p>`;

  const items = $$('.problem', root);
  function apply() {
    let shown = 0;
    items.forEach(el => {
      const p = el.dataset;
      const vis = (state.ch === 'all' || p.ch === state.ch) &&
        (state.type === 'all' || (state.type === 'calc' ? p.c === '1' : p.c === '0')) &&
        !(state.hide && done[p.id]);
      el.hidden = !vis; if (vis) shown++;
    });
    $('.empty', root).hidden = shown > 0;
    pressed($$('[data-ch]', root).filter(b => b.tagName === 'BUTTON'), b => b.dataset.ch === state.ch);
    pressed($$('[data-type]', root), b => b.dataset.type === state.type);
    const n = opts.items.filter(p => done[p.id]).length;
    $('.count', root).textContent = `${n} of ${opts.items.length} complete`;
    $('.practice-progress .bar > i', root).style.width = (100 * n / opts.items.length) + '%';
  }
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ch && b.classList.contains('chip')) { state.ch = b.dataset.ch; apply(); return; }
    if (b.dataset.type) { state.type = b.dataset.type; apply(); return; }
    const card = b.closest('.problem'); if (!card) return;
    if (b.dataset.act === 'show') {
      const panel = $('.reveal', card);
      const open = !panel.classList.contains('open');
      setReveal(b, panel, open);
      b.textContent = open ? 'Hide answer' : 'Show answer';
    } else if (b.dataset.act === 'done') {
      const id = card.dataset.id;
      done[id] = !done[id];
      if (!done[id]) delete done[id];
      store.set('bk-done', done);
      card.classList.toggle('done', !!done[id]);
      b.setAttribute('aria-pressed', String(!!done[id]));
      b.textContent = done[id] ? 'Completed' : 'Mark complete';
      apply();
      progressChanged();
    }
  });
  $('.hide-done', root).addEventListener('change', e => { state.hide = e.target.checked; apply(); });
  apply();
  return {
    setChapter(ch) { if (opts.chapters.some(([v]) => v === ch)) { state.ch = ch; apply(); } },
    count() { return opts.items.filter(p => done[p.id]).length; },
    total: opts.items.length
  };
}

const practice = ProblemList({
  root: $('#practice'), items: P, chapterLabel: 'Chapter', conceptName: 'Concept',
  chapters: [['all', 'All'], ['10', 'Ch 10'], ['S', 'Loan analysis slides'], ['17', 'Ch 17'], ['23', 'Ch 23'], ['25', 'Ch 25']],
  types: [['all', 'All'], ['calc', 'Calculation'], ['concept', 'Concept']],
  label: p => p.ch === 'S' ? 'Slides ' + p.id : 'Ch ' + p.id
});
const examProblems = ProblemList({
  root: $('#exam-problems'), items: PO, chapterLabel: 'Exam', conceptName: 'Written / concept',
  chapters: [['all', 'All'], ['E1', 'Exam 1'], ['E2', 'Exam 2']],
  types: [['all', 'All'], ['calc', 'Calculation'], ['concept', 'Written / concept']],
  label: p => p.ch === 'E1' ? 'Exam 1' : 'Exam 2'
});

/* =====================================================================
   QUIZZES (Concept Quiz and Exams 1 & 2 quiz)
   ===================================================================== */
function Quiz(root, questions, key) {
  let ans = store.get(key, {});
  let mode = store.get(key + '-mode', 'one');
  let cur = 0;
  const N = questions.length;

  root.className = 'quiz';
  root.innerHTML = `<div class="quiz-bar">
      <div class="seg" role="group" aria-label="Display questions">
        <button type="button" data-mode="one">One at a time</button><button type="button" data-mode="all">All questions</button>
      </div>
      <div class="quiz-stats"><span>Score <b class="score">0 / 0</b></span><div class="bar" aria-hidden="true"><i></i></div><span class="answered-count"></span></div>
      <div class="quiz-actions"><button type="button" class="btn" data-act="retry">Retry incorrect</button><button type="button" class="btn" data-act="reset">Reset</button></div>
    </div>
    <div class="quiz-list">${questions.map((_, i) => `<div class="q" data-i="${i}"></div>`).join('')}</div>
    <div class="quiz-nav"><span class="pos"></span><button type="button" class="btn" data-act="prev">Previous</button><button type="button" class="btn btn-primary" data-act="next">Next</button></div>
    <div class="quiz-summary" hidden aria-live="polite"></div>`;
  const qEls = $$('.q', root);

  function paint(i, fresh) {
    const q = questions[i], a = ans[i], answered = a != null, ok = a === q[2];
    const el = qEls[i];
    el.classList.toggle('answered', answered);
    el.innerHTML = `<div class="q-num">Question ${i + 1} of ${N}</div>
      <p class="q-text">${q[0]}</p>
      <div class="opts" role="group" aria-label="Answer choices">${q[1].map((o, j) => {
        let cls = '', sr = '';
        if (answered && j === q[2]) { cls = 'correct'; sr = ' (correct answer)'; }
        else if (answered && j === a) { cls = 'incorrect'; sr = ' (your answer)'; }
        return `<button type="button" class="opt ${cls}" data-j="${j}"${answered ? ' aria-disabled="true"' : ''}><span class="key" aria-hidden="true">${'ABCDEF'[j]}</span><span>${o}<span class="sr-only">${sr}</span></span></button>`;
      }).join('')}</div>
      <div class="reveal${answered && !fresh ? ' open' : ''}" aria-live="polite"><div><p class="feedback">${answered ? (ok ? '<b class="verdict-ok">Correct.</b> ' : '<b class="verdict-no">Incorrect.</b> ') + q[3] : ''}</p></div></div>`;
    if (fresh) requestAnimationFrame(() => requestAnimationFrame(() => { const r = $('.reveal', el); if (r) r.classList.add('open'); }));
  }

  function stats() {
    const keys = Object.keys(ans);
    const correct = keys.filter(i => ans[i] === questions[i][2]).length;
    return { answered: keys.length, correct, wrong: keys.length - correct, total: N };
  }

  function update() {
    const s = stats();
    $('.score', root).textContent = `${s.correct} / ${s.answered}`;
    $('.answered-count', root).textContent = `${s.answered} of ${N} answered`;
    $('.quiz-stats .bar > i', root).style.width = (100 * s.answered / N) + '%';
    $('[data-act="retry"]', root).disabled = s.wrong === 0;
    $('[data-act="reset"]', root).disabled = s.answered === 0;
    root.dataset.mode = mode;
    pressed($$('.seg button', root), b => b.dataset.mode === mode);
    qEls.forEach((el, i) => { el.hidden = mode === 'one' && i !== cur; });
    $('.pos', root).textContent = `Question ${cur + 1} of ${N}`;
    $('[data-act="prev"]', root).disabled = cur === 0;
    $('[data-act="next"]', root).disabled = cur === N - 1;
    const sum = $('.quiz-summary', root);
    if (s.answered === N) {
      sum.hidden = false;
      sum.innerHTML = `<p><b>Quiz complete.</b> You answered ${s.correct} of ${N} correctly (${Math.round(100 * s.correct / N)}%).</p>` +
        (s.wrong ? `<button type="button" class="btn btn-primary" data-act="retry">Retry the ${s.wrong} incorrect question${s.wrong === 1 ? '' : 's'}</button>` : '<p class="muted" style="margin:0">Every answer was correct.</p>');
    } else sum.hidden = true;
  }

  const firstUnanswered = () => { for (let i = 0; i < N; i++) if (ans[i] == null) return i; return 0; };

  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('opt')) {
      const i = +b.closest('.q').dataset.i;
      if (ans[i] != null) return;
      ans[i] = +b.dataset.j;
      store.set(key, ans);
      paint(i, true);
      const nb = qEls[i].querySelector(`[data-j="${b.dataset.j}"]`); if (nb) nb.focus({ preventScroll: true });
      update(); progressChanged();
      return;
    }
    if (b.dataset.mode) {
      mode = b.dataset.mode; store.set(key + '-mode', mode);
      if (mode === 'one') cur = Math.min(cur, N - 1);
      update(); return;
    }
    switch (b.dataset.act) {
      case 'prev': if (cur > 0) { cur--; update(); } break;
      case 'next': if (cur < N - 1) { cur++; update(); } break;
      case 'retry': {
        const wrong = Object.keys(ans).filter(i => ans[i] !== questions[i][2]).map(Number);
        wrong.forEach(i => { delete ans[i]; paint(i); });
        store.set(key, ans);
        cur = firstUnanswered();
        update(); progressChanged();
        scrollToQuestion(wrong.length ? (mode === 'one' ? cur : wrong[0]) : cur);
        break;
      }
      case 'reset':
        if (!window.confirm('Reset all answers for this quiz?')) return;
        ans = {}; store.set(key, ans);
        qEls.forEach((_, i) => paint(i));
        cur = 0; update(); progressChanged();
        scrollToQuestion(0);
        break;
    }
  });

  function scrollToQuestion(i) {
    const top = root.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 16;
    const el = qEls[i];
    const target = mode === 'all' && el ? el.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 80 : top;
    if (window.scrollY > target) window.scrollTo(0, Math.max(0, target));
  }

  qEls.forEach((_, i) => paint(i));
  cur = firstUnanswered();
  update();
  return { stats };
}

const quiz = Quiz($('#quiz'), Q, 'bk-quiz');
const examQuiz = Quiz($('#exam-quiz'), OQ, 'bk-oquiz');

/* =====================================================================
   WRITTEN QUESTIONS
   ===================================================================== */
const chevron = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
$('#written').innerHTML = W.map((w, i) => `<div class="wq">
  <h2><button type="button" class="wq-btn" aria-expanded="false" aria-controls="wq-${i}"><span>${w[0]}</span>${chevron}</button></h2>
  <div class="reveal" id="wq-${i}"><div><div class="wq-answer"><p>${w[1]}</p></div></div></div>
</div>`).join('');
$('#written').addEventListener('click', e => {
  const b = e.target.closest('.wq-btn'); if (!b) return;
  const panel = document.getElementById(b.getAttribute('aria-controls'));
  setReveal(b, panel, !panel.classList.contains('open'));
});

/* =====================================================================
   CALCULATION PRACTICE
   ===================================================================== */
let dt = store.get('bk-calc-type', 'loan');
if (!gens[dt]) dt = 'loan';
let calcScore = store.get('bk-calc', { c: 0, n: 0 });
let cur = null;
const cText = $('#calc-text'), cInput = $('#calc-input'), cRes = $('#calc-result'), cTypes = $('#calc-types');
cTypes.innerHTML = Object.keys(gens).map(k => `<button type="button" class="type-btn" data-t="${k}">${gens[k].n}</button>`).join('');

function showScore() { $('#calc-score').textContent = calcScore.c + ' / ' + calcScore.n; }
function setResult(kind, verdict, steps) {
  cRes.className = 'calc-result';
  void cRes.offsetWidth;
  cRes.className = 'calc-result show ' + kind;
  cRes.innerHTML = `<p class="verdict">${verdict}</p><p class="steps">${steps}</p>`;
}
function newProblem(focus) {
  cur = gens[dt].g();
  $('#calc-label').textContent = gens[dt].n;
  cText.classList.remove('entering'); void cText.offsetWidth; cText.classList.add('entering');
  cText.innerHTML = cur.t;
  $('#calc-unit').textContent = cur.u;
  cInput.value = '';
  cRes.className = 'calc-result'; cRes.innerHTML = '';
  pressed($$('button', cTypes), b => b.dataset.t === dt);
  if (focus) cInput.focus({ preventScroll: true });
}
cTypes.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  dt = b.dataset.t; store.set('bk-calc-type', dt); newProblem(true);
});
$('#calc-form').addEventListener('submit', e => {
  e.preventDefault();
  const v = parseFloat(cInput.value.replace(/[$,%\s]/g, '').replace(/[−–]/g, '-'));
  if (isNaN(v)) { setResult('no', 'Enter a numeric answer.', ''); return; }
  const ok = Math.abs(v - cur.ans) <= Math.max(Math.abs(cur.ans) * 0.006, 0.011);
  calcScore.n++; if (ok) calcScore.c++;
  store.set('bk-calc', calcScore); showScore();
  if (ok) setResult('ok', 'Correct.', cur.s);
  else setResult('no', 'Incorrect. Answer: ' + cur.ans.toFixed(2) + ' ' + cur.u + '.', cur.s);
});
$('#calc-show').addEventListener('click', () => setResult('info', 'Answer: ' + cur.ans.toFixed(2) + ' ' + cur.u, cur.s));
$('#calc-next').addEventListener('click', () => newProblem(true));
$('#calc-reset').addEventListener('click', () => { calcScore = { c: 0, n: 0 }; store.set('bk-calc', calcScore); showScore(); });
showScore();
newProblem(false);

/* =====================================================================
   HOME PROGRESS
   ===================================================================== */
function renderHome() {
  const qs = quiz.stats(), oqs = examQuiz.stats();
  const rows = [
    ['Practice problems', '#/practice', practice.count(), practice.total, 'complete'],
    ['Concept quiz', '#/quiz', qs.answered, qs.total, 'answered', qs.answered ? `${qs.correct} correct` : ''],
    ['Exam 1 & 2 problems', '#/exams/problems', examProblems.count(), examProblems.total, 'complete'],
    ['Exam 1 & 2 quiz', '#/exams/quiz', oqs.answered, oqs.total, 'answered', oqs.answered ? `${oqs.correct} correct` : '']
  ];
  $('#home-progress').innerHTML = rows.map(([name, href, n, t, word, extra]) => `<div class="progress-row">
    <a href="${href}"><span>${name}</span><span class="count">${n} of ${t} ${word}${extra ? ' · ' + extra : ''}</span></a>
    <div class="bar" aria-hidden="true"><i style="width:${(100 * n / t).toFixed(1)}%"></i></div>
  </div>`).join('');
}
onProgress(renderHome);
renderHome();

/* =====================================================================
   ROUTER
   ===================================================================== */
const views = {};
$$('.view').forEach(v => { views[v.dataset.view] = v; });
const mainTabs = $$('#main-tabs a');
const lastSub = { review: 'credit-1', exams: 'concepts' };
const scrollMemory = {};
let current = null;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

function parse() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  return { view: views[parts[0]] ? parts[0] : 'home', sub: parts[1] || '' };
}
function showSub(container, sub) {
  $$('.sub[data-sub]', container).forEach(el => { el.hidden = el.dataset.sub !== sub; });
  const nav = $('.subtabs', container);
  if (nav) $$('a', nav).forEach(a => {
    if (a.dataset.sub === sub) { a.setAttribute('aria-current', 'page'); a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    else a.removeAttribute('aria-current');
  });
}

function route(initial) {
  let { view, sub } = parse();
  let key = view;

  if (view === 'review') {
    if (!CHAPTERS.some(c => c.key === sub)) sub = lastSub.review;
    lastSub.review = sub;
    showSub(views.review, sub);
    key = 'review/' + sub;
  } else if (view === 'exams') {
    if (!EXAM_SUBS.includes(sub)) sub = lastSub.exams;
    lastSub.exams = sub;
    showSub(views.exams, sub);
    key = 'exams/' + sub;
  } else if (view === 'formulas' && sub) {
    if (FGROUPS.some(g => g.key === sub)) { fFilter = sub; fSearch.value = ''; applyFormulaFilter(); }
    history.replaceState(null, '', '#/formulas');
  } else if (view === 'practice' && sub) {
    practice.setChapter(sub);
    history.replaceState(null, '', '#/practice');
  }

  /* Canonical hash for views with sub tabs, so back/forward and refresh land in the same place. */
  if ((view === 'review' || view === 'exams') && location.hash !== '#/' + key) history.replaceState(null, '', '#/' + key);
  if (!location.hash && view === 'home') history.replaceState(null, '', '#/home');

  mainTabs.forEach(a => {
    if (a.dataset.view === 'review') a.setAttribute('href', '#/review/' + lastSub.review);
    if (a.dataset.view === 'exams') a.setAttribute('href', '#/exams/' + lastSub.exams);
    if (a.dataset.view === view) { a.setAttribute('aria-current', 'page'); a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    else a.removeAttribute('aria-current');
  });

  if (current) scrollMemory[current] = window.scrollY;
  const changedView = !current || current.split('/')[0] !== view;
  Object.keys(views).forEach(k => { views[k].hidden = k !== view; });
  const v = views[view];
  if (changedView) { v.classList.remove('entering'); void v.offsetWidth; v.classList.add('entering'); }
  else { const s = $('.sub:not([hidden])', v); if (s) { s.classList.remove('entering'); void s.offsetWidth; s.classList.add('entering'); } }

  document.title = (view === 'home' ? '' : TITLES[view] + ' · ') + 'Commercial Banking Final Review';
  window.scrollTo(0, initial ? 0 : (scrollMemory[key] || 0));
  if (!initial && changedView) { const h = $('h1', v); if (h) h.focus({ preventScroll: true }); }
  current = key;
}
window.addEventListener('hashchange', () => route(false));
route(true);

})();
