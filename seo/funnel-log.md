# PadhleBeta daily funnel log

## 2026-12-17 (first entry; tracking and price test started today ~12:00 IST, so the 7d and 1d windows are the same)

**Funnel (unique browsers/accounts, 7d = 1d)**

| stage | users | step conv |
|---|---|---|
| land | 574 | |
| dl_try | 355 | 61.8% of land |
| dl_free | 344 | 96.9% of dl_try |
| wall | 172 | 48.5% of dl_try |
| logo_try | 85 | (side path) |
| logo_dl | 22 | (side path) |
| signin | 58 | 33.7% of wall |
| offer | 61 | 105.2% of signin (includes returning sign-ins) |
| pay_click | 17 | 27.9% of offer |
| paid | 18 | 105.9% of pay_click |
| unlock | 20 | |

**Price test (arms [30, 40])**
- ₹30: offer 42, pay_click 12, paid 13, conv 31.0%, ₹/offer 9.76
- ₹40: offer 21, pay_click 3, paid 4, conv 19.0%, ₹/offer 7.62
- ₹50 post-timer: pay_click 2, paid 0 (by event); unassigned paid 1 (₹30)
- Decision: keep testing (needs ≥150 offers per arm and ≥12 payments, or 21 days; day 1). Note: arms are uneven (42 vs 21 offers). Check the assignment if this persists.

**Real revenue (Razorpay, captured, last 7d):** 20 payments = 15 × ₹30 + 4 × ₹40 + 1 × ₹50 = **₹660 gross**. No ₹20 one-time-offer payments yet.

**Biggest drop (≥100 entering):** wall → signin, 172 → 58 (33.7% retained).
**Change:** the line under the features on the Pro card (before sign-in) changed from "Sign in to pay" to "Step 1 of 2: sign in so Pro is saved to your Google account". It now says why sign-in is needed and that payment comes next. The rest of the card is unchanged.

## 2026-12-18 (day 2 of tracking; the 7d window covers ~1.5 days)

**Funnel (unique browsers/accounts)**

| stage | 7d | step conv | 1d | step conv |
|---|---|---|---|---|
| land | 1336 | | 828 | |
| dl_try | 821 | 61.5% | 491 | 59.3% |
| dl_free | 807 | 98.3% | 463 | 94.3% |
| wall | 395 | 48.1% of dl_free | 234 | 47.7% |
| logo_try (side path) | 192 | 48.6% of wall | 109 | 46.6% |
| logo_dl (side path) | 51 | 26.6% of logo_try | 30 | 27.5% |
| signin | 138 | 34.9% of wall | 82 | 35.0% |
| offer | 144 | 104.3% of signin | 85 | 103.7% |
| pay_click | 49 | 34.0% of offer | 32 | 37.6% |
| paid | 37 | 75.5% of pay_click | 19 | 59.4% |
| unlock | 39 | | 19 | |

**Price test:** already ended earlier today (18 Dec) by the owner: ARMS = [30], ₹40 removed. The script's 7d numbers back that call: ₹30 offer 122, paid 32, conv 26.2%, ₹8.69/offer vs ₹40 offer 27, paid 4, conv 14.8%, ₹5.93/offer (₹30 is 47% better per offer user). No ARMS change this run. ₹299 lifetime test (group B, 20%): 0 ₹299 payments so far in Razorpay; the funnel script does not yet split by lifetime group.

**Real revenue (Razorpay, captured, last 7d):** 39 payments = 30 × ₹30 + 4 × ₹40 + 5 × ₹50 = **₹1,310 gross**. Last 24h: 19 payments = 15 × ₹30 + 4 × ₹50 = ₹650. Also 5 not completed (4 UPI timeouts at payment_authentication, 1 still in 'created'); 2 of the 4 timed-out buyers retried and paid.

**Biggest drop (≥100 entering, main path):** offer → pay_click, 144 → 49 (34.0% retained), just ahead of wall → signin, 395 → 138 (34.9%). The logo side path (logo_try → logo_dl 26.6%) is worse, but it is not on the pay path.

**Change:** none. Paywall/card copy and landing copy are paused by the owner (18 Dec). Yesterday's "Step 1 of 2: sign in…" line: wall → signin went 33.7% → 34.9%, so no sign it hurt; keep it.

**Suggested (not made):** for offer → pay_click, an honest line under the pay button such as "Pay with any UPI app · Pro unlocks right after payment" so people know what happens after tapping. For the UPI timeouts, a short "finish the payment in your UPI app within a few minutes" note on the Razorpay page/return screen.

## 2026-12-19 (day 3 of tracking; the 7d window covers ~2.4 days)

**Funnel (unique browsers/accounts)**

| stage | 7d | step conv | 1d | step conv |
|---|---|---|---|---|
| land | 2039 | | 792 | |
| dl_try | 1244 | 61.0% | 472 | 59.6% |
| dl_free | 1228 | 98.7% | 421 | 89.2% |
| wall | 598 | 48.1% of dl_free | 225 | 47.7% |
| logo_try (side path) | 293 | 49.0% of wall | 102 | 45.3% |
| logo_dl (side path) | 80 | 27.3% of logo_try | 29 | 28.4% |
| signin | 191 | 31.9% of wall | 63 | 28.0% |
| offer | 201 | 105.2% of signin | 64 | 101.6% |
| pay_click | 70 | 34.8% of offer | 21 | 32.8% |
| paid | 47 | 67.1% of pay_click | 10 | 47.6% |
| unlock | 51 | | 12 | |

(The script prints logo_dl as "13.4% of prev"; that is against signin's row order. Against logo_try it is 27.3% / 28.4%.)

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No change this run. 7d by arm: ₹30 offer 180, paid 32, conv 17.8%, ₹5.89/offer; ₹40 offer 27, paid 4, ₹5.93/offer (all ₹40 offers are from before the test ended). **Script issue:** for 'paid' events the script reads the arm from blob3, which since the lifetime test went live now holds the lifetime group (A/B), not the price. So today's 1d line "₹30: paid 0" is wrong; the 10 paid show up as arm ₹A 8 / ₹B 2. ₹/offer by price from the script is unreliable from 18 Dec on; use Razorpay below.

**Lifetime ₹299 test (group B, 20%):** paid events A 8, B 2 (1d). 0 ₹299 payments in Razorpay so far (day 1).

**Real revenue (Razorpay, captured, last 7d):** 55 payments = 44 × ₹30 + 4 × ₹40 + 7 × ₹50 = **₹1,830 gross**. Last 24h: 16 payments = 14 × ₹30 + 2 × ₹50 = **₹520**. Notes on the last 24h: one ₹30 payment is from the owner's own account (likely a test); one buyer paid ₹30 three times within ~6 minutes (3 captured payments, same email/phone, 3 different UPI IDs). Possibly a buyer who didn't see the unlock; the owner may want to check and refund 2. Failed in 24h: 2 (insufficient funds, then the same buyer paid; one wallet UPI "account type not allowed").

**Biggest drop (≥100 entering, main pay path):** wall → signin, 598 → 191 (31.9% retained; 1d 28.0%, down from 34.9% on 18 Dec). offer → pay_click is next at 34.8%. Side path logo_try → logo_dl is lower (27.3%) but not on the pay path.

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec).

**Suggested (not made):** (1) Fix scripts/funnel.mjs so 'paid' rows store/read the price arm separately from the lifetime group. (2) wall → signin fell to 28% in 1d. Check whether the ₹299 lifetime line (group B) or the "Step 1 of 2" line changed it, by splitting wall → signin by group. (3) Duplicate-payment guard: if an account already has an active pass, show "Pro is already active" instead of the pay button.

## 2026-12-20 (day 4 of tracking; run at 23:48 IST; 7d window covers ~3.4 days)

**Funnel (unique browsers/accounts)**

| stage | 7d | step conv | 1d | step conv |
|---|---|---|---|---|
| land | 2795 | | 787 | |
| dl_try | 1681 | 60.1% | 443 | 56.3% |
| dl_free | 1665 | 99.0% | 409 | 92.3% |
| wall | 819 | 49.2% of dl_free | 213 | 52.1% |
| logo_try (side path) | 399 | 48.7% of wall | 97 | 45.5% |
| logo_dl (side path) | 109 | 27.3% of logo_try | 28 | 28.9% |
| signin | 264 | 32.2% of wall | 69 | 32.4% |
| offer | 275 | 104.2% of signin | 72 | 104.3% |
| pay_click | 104 | 37.8% of offer | 30 | 41.7% |
| paid | 73 | 70.2% of pay_click | 22 | 73.3% |
| unlock | 79 | | 24 | |

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No change this run. Script 7d by arm: ₹30 offer 254, paid 32 (only paid events before the lifetime test went live), ₹40 offer 27, paid 4. Paid events since 18 Dec are still recorded under the lifetime group (A 26 / B 10 in 7d; A 15 / B 7 in 1d), so the script's per-price ₹/offer is still unreliable. Real ₹ per offer user from Razorpay: last 24h ₹700 / 72 offers = **₹9.72** (all ₹30/₹50).

**Lifetime ₹299 test (group B, 20%):** 0 ₹299 payments in Razorpay (7d). Group B paid 7 of 22 in the last 24h (32%), more than its 20% share. All B payments were ₹30/₹50, so the ₹299 option shown alongside isn't taking sales away from ₹30.

**Real revenue (Razorpay, captured, last 7d; earliest payment 17 Dec):** 81 payments = 67 × ₹30 + 4 × ₹40 + 10 × ₹50 = **₹2,670 gross**. Last 24h: 22 payments = 20 × ₹30 + 2 × ₹50 = **₹700** (best day so far; 19 Dec was ₹520). Failed in 7d: 14; in 24h: 4, all UPI `payment_timed_out`. No duplicate captured payments by the same buyer in 24h, no refunds.

**Biggest drop (≥100 entering, main pay path):** wall → signin, 819 → 264 (32.2% retained; 1d 32.4%, recovered from 28.0% on 19 Dec). offer → pay_click comes next at 37.8% (1d 41.7%, up from 32.8%). The logo side path is lower (27.3%) but isn't on the pay path.

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec).

**Suggested (not made):** (1) Still open: fix scripts/funnel.mjs so 'paid' rows keep the price arm separate from the lifetime group A/B. (2) Split wall → signin by lifetime group, to see whether the ₹299 line affects sign-in. (3) UPI timeouts (4/day) are now the main loss after pay_click. Once the pause lifts, add an honest "finish the payment in your UPI app within a few minutes" note on the return/waiting screen.

## 2026-12-22 (day 6 of tracking; run at 08:05 IST; 7d window)

**Funnel (unique browsers/accounts)**

| stage | 7d | step conv | 1d | step conv |
|---|---|---|---|---|
| land | 3721 | | 993 | |
| dl_try | 2228 | 59.9% | 569 | 57.3% |
| dl_free | 2209 | 99.1% | 519 | 91.2% |
| wall | 1072 | 48.1% of dl_free | 269 | 47.3% |
| logo_try (side path) | 506 | 47.2% of wall | 105 | 39.0% |
| logo_dl (side path) | 146 | 13.6% of logo_try... script prints vs prev stage; 28.9% of logo_try on 7d | 36 | |
| signin | 369 | 34.4% of wall | 104 | 38.7% |
| offer | 377 | 102.2% of signin | 103 | 99.0% |
| pay_click | 142 | 37.7% of offer | 36 | 35.0% |
| paid | 102 | 71.8% of pay_click | 27 | 75.0% |
| unlock | 110 | | 29 | |

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No decision this run. Script per-price rows are still unreliable (paid events are stored under lifetime group A/B). Real ₹ per offer user from Razorpay, last 24h: ₹890 / 103 offers = **₹8.64**.

**Real revenue (Razorpay, captured, last 7d; 131 attempts):** 110 payments = 92 × ₹30 + 4 × ₹40 + 14 × ₹50 = **₹3,620 gross**. Last 24h: 27 payments = 23 × ₹30 + 4 × ₹50 = **₹890** (best day so far, previous best ₹700). Failed in 7d: 21 (mostly UPI payment_timed_out). One buyer has more than one captured payment in the window; owner may want to check for a duplicate refund.

**Biggest drop (>=100 entering, main pay path):** wall -> signin, 1072 -> 369 (34.4% retained; 1d 38.7%, better than 32.4% on 20 Dec). offer -> pay_click next at 37.7% (1d 35.0%). Logo side path (logo_dl 13.6% of logo_try... note stage order in script) is lower but off the pay path.

**Lifetime ₹299 test:** no ₹299 payments in Razorpay in 7d.

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec).

**Suggested (not made):** (1) Fix scripts/funnel.mjs so 'paid' rows keep the price arm separate from lifetime group A/B. (2) Split wall -> signin by lifetime group. (3) UPI timeouts remain the main loss after pay_click: once the pause lifts, add an honest "finish the payment in your UPI app within a few minutes" note on the waiting screen.

## 2026-12-22, second run (day 6 of tracking; run at 23:46 IST; 7d window)

**Funnel (unique browsers/accounts)**

| stage | 7d | step conv | 1d | step conv |
|---|---|---|---|---|
| land | 4610 | | 1103 | |
| dl_try | 2768 | 60.0% | 646 | 58.6% |
| dl_free | 2747 | 99.2% | 572 | 88.5% |
| wall | 1317 | 47.9% of dl_free | 298 | 52.1% of dl_free |
| logo_try (side path) | 620 | 47.1% of wall | 124 | 41.6% of wall |
| logo_dl (side path) | 182 | 29.4% of logo_try | 38 | 30.6% of logo_try |
| signin | 438 | 33.3% of wall | 85 | 28.5% of wall |
| offer | 450 | 102.7% of signin | 91 | 107.1% of signin |
| pay_click | 172 | 38.2% of offer | 34 | 37.4% of offer |
| paid | 125 | 72.7% of pay_click | 24 | 70.6% of pay_click |
| unlock | 133 | | 24 | |

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No decision this run. Script arms (7d): 30 = 429 offers / 32 paid, 40 = 27 / 4; paid events since 18 Dec sit under lifetime group A (63) / B (25), so per-price ₹/offer from the script is not usable. Real ₹ per offer user, last 24h: ₹1,039 / 91 offers = **₹11.42**.

**Real revenue (Razorpay, captured; window from 15 Dec 23:46, earliest payment 17 Dec):** 133 payments = 110 × ₹30 + 4 × ₹40 + 18 × ₹50 + 1 × ₹299 = **₹4,659 gross**, no refunds. Last 24h: 23 payments = 18 × ₹30 + 4 × ₹50 + 1 × ₹299 = **₹1,039**. By calendar day: 17th ₹690, 18th ₹670, 19th ₹610, 20th ₹700, 21st ₹920, 22nd ₹1,069 (to 22:23). Failed: 27 in 7d (22 UPI payment_timed_out), 6 in 24h (4 timeouts).

**Lifetime ₹299 test:** first ₹299 sale, 22 Dec 09:07 IST.

**Biggest drop (>=100 entering, main pay path):** wall -> signin, 1317 -> 438 (33.3%; 1d 28.5%, down from 38.7% in the morning run's 1d window). offer -> pay_click next at 38.2%.

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec).

**Suggested (not made):** unchanged from the morning run (keep price arm separate from lifetime group in scripts/funnel.mjs; split wall -> signin by group; a UPI "finish payment in time" note once the pause lifts).

## 2026-12-23 (day 7 of tracking; run at 21:34 IST; 7d window)

**Funnel (unique browsers/accounts)**

| stage | 7d | step conv | 1d | step conv |
|---|---|---|---|---|
| land | 5422 | | 1009 | |
| dl_try | 3249 | 59.9% | 572 | 56.7% |
| dl_free | 3225 | 99.3% | 512 | 89.5% |
| wall | 1509 | 46.8% of dl_free | 238 | 46.5% of dl_free |
| logo_try (side path) | 720 | 47.7% of wall | 115 | 48.3% of wall |
| logo_dl (side path) | 200 | 27.8% of logo_try | 24 | 20.9% of logo_try |
| signin | 493 | 32.7% of wall | 65 | 27.3% of wall |
| offer | 507 | 102.8% of signin | 67 | 103.1% of signin |
| pay_click | 200 | 39.4% of offer | 31 | 46.3% of offer |
| paid | 144 | 72.0% of pay_click | 19 | 61.3% of pay_click |
| unlock | 153 | | 20 | |

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No decision this run. Script arms (7d): 30 = 486 offers / 32 paid (₹2.18 per offer), 40 = 27 / 4 (₹5.93 per offer). These two figures are not comparable: paid events since 18 Dec sit under lifetime group A (73) / B (34), so almost all recent ₹30 sales are missing from the 30 row. Real ₹ per offer user, last 24h: ₹1,108 / 67 offers = **₹16.54**, of which ₹598 is two ₹299 sales; without them, ₹510 / 67 = ₹7.61.

**Real revenue (Razorpay, captured, last 7d; earliest payment 17 Dec):** 152 payments = 127 × ₹30 + 4 × ₹40 + 18 × ₹50 + 3 × ₹299 = **₹5,767 gross**, no refunds. Last 24h: 19 payments = 17 × ₹30 + 2 × ₹299 = **₹1,108**. By calendar day: 17th ₹690, 18th ₹670, 19th ₹610, 20th ₹700, 21st ₹920, 22nd ₹1,069, 23rd ₹1,108 (to 21:34). Failed attempts: 30 in 7d (24 UPI payment_timed_out), 4 in 24h (3 timeouts). One buyer paid ₹30 three times within 8 minutes on 19 Dec: possible ₹60 duplicate, owner to check.

**Lifetime ₹299 test:** 3 sales so far (22 Dec 09:07, 23 Dec 12:08 and 15:35 IST). The share of new students seeing it went 20% -> 50% -> 70% during 23 Dec (owner), so today mixes three splits. Decision is the owner's, due 30 Dec.

**Biggest drop (>=100 entering, main pay path):** wall -> signin, 1509 -> 493 (32.7%; 1d 27.3%, after 28.5% in last night's run). offer -> pay_click next at 39.4%. The logo side path is lower (27.8%) but off the pay path.

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec).

**Suggested (not made):** (1) wall -> signin has been under 30% in two 1d windows running; check the signin_err, g_blank and g_fail events first, to see if Google sign-in is failing or students are just leaving. (2) Keep the price arm separate from the lifetime group in scripts/funnel.mjs. (3) A UPI "finish payment in time" note once the pause lifts.

## 2026-12-24 (day 8 of tracking; run at 21:34 IST; 7d window)

**Funnel (unique browsers/accounts)**

| stage | 7d | step conv | 1d | step conv |
|---|---|---|---|---|
| land | 5821 | | 1001 | |
| dl_try | 3431 | 58.9% | 543 | 54.2% |
| dl_free | 3354 | 97.8% | 473 | 87.1% |
| wall | 1577 | 47.0% of dl_free | 243 | 51.4% of dl_free |
| logo_try (side path) | 753 | 47.7% of wall | 117 | 48.1% of wall |
| logo_dl (side path) | 213 | 28.3% of logo_try | 34 | 29.1% of logo_try |
| signin | 513 | 32.5% of wall | 79 | 32.5% of wall |
| offer | 518 | 101.0% of signin | 74 | 93.7% of signin |
| pay_click | 200 | 38.6% of offer | 18 | 24.3% of offer |
| paid | 142 | 71.0% of pay_click | 16 | 88.9% of pay_click |
| unlock | 153 | | 20 | |

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No decision this run. Script arms (7d): 30 = 515 offers / 19 paid (3.7%, ₹1.26 per offer), 40 = 6 / 0. Not usable: paid events since 18 Dec sit under lifetime group A (78) / B (45). Real ₹ per offer user, last 24h: ₹500 / 74 offers = **₹6.76** (yesterday ₹16.54, or ₹7.61 without its two ₹299 sales).

**Real revenue (Razorpay, captured, last 7d from 17 Dec 21:34):** 148 payments = 127 × ₹30 + 18 × ₹50 + 3 × ₹299 = **₹5,607 gross**, no refunds. Last 24h: 16 payments = 15 × ₹30 + 1 × ₹50 = **₹500**. By calendar day: 18th ₹670, 19th ₹610, 20th ₹700, 21st ₹920, 22nd ₹1,069, 23rd ₹1,138, 24th ₹470 (to 21:34). Failed attempts: 31 in 7d (24 UPI payment_timed_out), 1 in 24h. The buyer who paid ₹30 three times within 8 minutes on 19 Dec is still not refunded: owner to check.

**Lifetime ₹299 test:** no new sale in the last 24h; 3 in total. Decision is the owner's, due 30 Dec.

**Biggest drop (>=100 entering, main pay path):** wall -> signin, 1577 -> 513 (32.5%; 1d 32.5%, up from 27.3% yesterday).

**Watch: offer -> pay_click fell.** By calendar day (IST): 18-23 Dec 184 clicks / 481 offers = 38.3% (daily range 32-45%); 24 Dec 16 / 68 = 23.5% (to 21:34). The timing matches the pay-screen releases (7332304 on 23 Dec 21:58, fb80af1 on 24 Dec 15:45), and the pay_click tracking condition did not change in them. Paid / offer moved less: 126 / 481 = 26.2% before, 15 / 68 = 22.1% on 24 Dec, which is within normal noise. One day, on 24 Dec, does not prove the cause. Not reverted: the owner approved both changes and paywall edits are paused.

**Google sign-in check (yesterday's suggestion):** signin_err 0 recorded in 7d. g_fail 5 browsers in 7d, 2 in 1d. g_blank 174 browsers vs g_shown 1152 in 7d; 34 vs 262 in 1d. g_blank can also fire when the student has already signed in or closed the card within 2.5s, so it overstates real failures, and one browser can be in both counts. Failed loads and account-check errors are too few to explain the wall -> signin drop; how much of g_blank is real is unknown.

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec).

**Suggested (not made):** (1) Re-check offer -> pay_click after 2-3 more full days; if it stays under 30%, ask the owner about undoing the new pay-screen text, starting with the "₹30 price ended, it is ₹50 now" line. (2) Fire g_blank only when the sign-in step is still open, so it counts real failures. (3) Keep the price arm separate from the lifetime group in scripts/funnel.mjs.

## 2026-12-25 (day 9 of tracking; scheduled 21:30 IST, ran late at 08:26 IST on 26 Dec; 7d window)

**Funnel (unique browsers/accounts)**

| stage | 7d | step conv | 1d | step conv |
|---|---|---|---|---|
| land | 5855 | | 866 | |
| dl_try | 3413 | 58.3% | 462 | 53.3% |
| dl_free | 3285 | 96.2% | 405 | 87.7% |
| wall | 1563 | 47.6% of dl_free | 220 | 54.3% of dl_free |
| logo_try (side path) | 747 | 47.8% of wall | 104 | 47.3% of wall |
| logo_dl (side path) | 204 | 27.3% of logo_try | 25 | 24.0% of logo_try |
| signin | 498 | 31.9% of wall | 58 | 26.4% of wall |
| offer | 507 | 101.8% of signin | 67 | 115.5% of signin |
| pay_click | 193 | 38.1% of offer | 23 | 34.3% of offer |
| paid | 146 | 75.6% of pay_click | 20 | 87.0% of pay_click |
| unlock | 157 | | 20 | |

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No decision this run. Script arms (7d): 30 = 507 offers / 0 paid, because every paid event in the window sits under lifetime group A (92) / B (54). Not usable per price. Real ₹ per offer user: 7d ₹5,687 / 507 = **₹11.22**; last 24h ₹660 / 67 = **₹9.85**.

**Real revenue (Razorpay, captured, last 7d from 19 Dec 08:26):** 152 payments = 133 × ₹30 + 16 × ₹50 + 3 × ₹299 = **₹5,687 gross**, no refunds. Last 24h: 20 payments = 17 × ₹30 + 3 × ₹50 = **₹660**. By calendar day: 19th ₹610, 20th ₹700, 21st ₹920, 22nd ₹1,069, 23rd ₹1,138, 24th ₹500, 25th ₹720 (22 payments), 26th ₹30 (to 08:26). Failed attempts: 27 in 7d (20 UPI payment_timed_out), 2 in 24h (both timeouts). The buyer who paid ₹30 three times within 8 minutes on 19 Dec is still not refunded: owner to check.

**Lifetime ₹299 test:** no new sale since 23 Dec 15:35; 3 in total. Decision is the owner's, due 30 Dec.

**Biggest drop (>=100 entering, main pay path):** wall -> signin, 1563 -> 498 (31.9%; 1d 26.4%). By calendar day, 17-25 Dec: 34%, 35%, 28%, 32%, 39%, 29%, 28%, 33%, 30%. It moves around with no clear trend; the 7d figure has slipped slightly each day since 22 Dec (33.3, 32.7, 32.5, 31.9).

**Follow-up on 24 Dec's offer -> pay_click dip:** recovered on 25 Dec to 26 / 72 = 36.1% (24 Dec final: 17 / 73 = 23.3%; 18-23 Dec 38.3%). Paid / offer on 25 Dec was 22 / 72 = 30.6%. So the one low day has not repeated with the new pay screen live. This is one full day; keep watching.

**Google sign-in check:** g_fail 5 browsers in 7d, 0 in 1d; no signin_err recorded. g_blank 211 vs g_shown 1376 in 7d; 32 vs 218 in 1d (g_blank overstates real failures, see 24 Dec).

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec). Build checked: passes, 430 pages.

**Suggested (not made):** (1) Keep the new pay screen; no case for undoing it on this data. (2) Fire g_blank only while the sign-in step is still open, so it counts real failures. (3) Keep the price arm separate from the lifetime group in scripts/funnel.mjs.

## 2026-12-26 (day 10 of tracking; run at 21:34 IST; 7d window)

**Funnel (unique browsers/accounts)**

| stage | 7d | step conv | 1d | step conv |
|---|---|---|---|---|
| land | 5972 | | 944 | |
| dl_try | 3420 | 57.3% | 486 | 51.5% |
| dl_free | 3285 | 96.1% | 419 | 86.2% |
| wall | 1565 | 47.6% of dl_free | 237 | 56.6% of dl_free |
| logo_try (side path) | 742 | 47.4% of wall | 107 | 45.1% of wall |
| logo_dl (side path) | 206 | 27.8% of logo_try | 31 | 29.0% of logo_try |
| signin | 506 | 32.3% of wall | 69 | 29.1% of wall |
| offer | 515 | 101.8% of signin | 77 | 111.6% of signin |
| pay_click | 193 | 37.5% of offer | 20 | 26.0% of offer |
| paid | 151 | 78.2% of pay_click | 16 | 80.0% of pay_click |
| unlock | 160 | | 17 | |

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No decision this run. Script arms (7d): 30 = 515 offers / 0 paid, because all paid events sit under lifetime group A (89) / B (62). Not usable per price. Real ₹ per offer user: 7d ₹5,657 / 515 = **₹10.98**; last 24h ₹500 / 77 = **₹6.49**.

**Real revenue (Razorpay, captured, last 7d from 19 Dec 21:34):** 151 payments = 132 × ₹30 + 16 × ₹50 + 3 × ₹299 = **₹5,657 gross**, no refunds on them. Last 24h: 16 payments = 15 × ₹30 + 1 × ₹50 = **₹500**. By calendar day: 20th ₹700, 21st ₹920, 22nd ₹1,069, 23rd ₹1,138, 24th ₹500, 25th ₹720, 26th ₹470 (15 payments, to 21:34). Failed attempts: 26 in 7d (21 payment_timed_out), 1 in 24h (timeout). The 19 Dec triple ₹30 payment is now outside this window, so its refund status was not re-checked this run; it was unrefunded this morning.

**Lifetime ₹299 test:** no new sale since 23 Dec 15:35; 3 in total. The owner cut it from 70% to 30% of new students at about 20:45 today (190852f), so today mixes two splits. Decision is the owner's, due 30 Dec.

**Biggest drop (>=100 entering, main pay path):** wall -> signin, 1565 -> 506 (32.3%; 1d 29.1%). Today by calendar day 64 / 217 = 29.5%, inside the usual 28-39% range.

**Watch: offer -> pay_click is low again.** 26 Dec: 19 / 70 = 27.1% (to 21:34). 24-26 Dec together: 62 / 215 = 28.8%, against 184 / 481 = 38.3% on 18-23 Dec. A gap this size is unlikely to be chance alone, so yesterday's "recovered" was too early. Paid / offer has hardly moved: 53 / 215 = 24.7% against 126 / 481 = 26.2%. So fewer students click, but about the same share pay. The cause is not proven: the new pay-screen text, the 70% lifetime split and Christmas all fall in the same days. The owner removed the "₹30 price ended" note and cut the split tonight, both in one evening, so a rebound will not show which one mattered.

**Google sign-in check:** g_fail 5 browsers in 7d, 0 in 1d; no signin_err recorded. g_blank 234 vs g_shown 1560 in 7d; 31 vs 246 in 1d (g_blank overstates real failures, see 24 Dec).

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec).

**Suggested (not made):** (1) Leave the pay screen alone until 29 Dec and compare 27-29 Dec offer -> pay_click with 38.3% (before) and 28.8% (24-26 Dec). (2) Fire g_blank only while the sign-in step is still open. (3) Keep the price arm separate from the lifetime group in scripts/funnel.mjs.

## 2026-12-27 (day 11 of tracking; funnel read at 22:57 IST, payments at 23:15 IST; 7d window)

**Funnel (unique browsers/accounts)**

| stage | 7d | step conv | 1d | step conv |
|---|---|---|---|---|
| land | 6047 | | 823 | |
| dl_try | 3425 | 56.6% | 431 | 52.4% |
| dl_free | 3254 | 95.0% | 374 | 86.8% |
| wall | 1553 | 47.7% of dl_free | 197 | 52.7% of dl_free |
| logo_try (side path) | 742 | 47.8% of wall | 98 | 49.7% of wall |
| logo_dl (side path) | 203 | 27.4% of logo_try | 24 | 24.5% of logo_try |
| signin | 504 | 32.5% of wall | 69 | 35.0% of wall |
| offer | 515 | 102.2% of signin | 71 | 102.9% of signin |
| pay_click | 189 | 36.7% of offer | 28 | 39.4% of offer |
| paid | 144 | 76.2% of pay_click | 19 | 67.9% of pay_click |
| unlock | 153 | | 21 | |

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No decision this run. Script arms (7d): 30 = 515 offers / 0 paid, because all paid events sit under lifetime group A (84) / B (60). Not usable per price. Real ₹ per offer user: 7d ₹5,447 / 515 = **₹10.58**; last 24h ₹630 / 71 = **₹8.87**.

**Real revenue (Razorpay, captured, last 7d from 20 Dec 22:57):** 144 payments = 125 × ₹30 + 16 × ₹50 + 3 × ₹299 = **₹5,447 gross**, no refunds on them. Last 24h: 19 payments = 16 × ₹30 + 3 × ₹50 = **₹630**. By calendar day: 21st ₹920, 22nd ₹1,069, 23rd ₹1,138, 24th ₹500, 25th ₹720, 26th ₹470, 27th ₹630 (19 payments, to 23:15). No student paid twice in the window. Failed attempts: 37 in 7d (21 payment_timed_out), 16 in 24h. The 16 come from only 5 payers retrying (one tried a wallet 6 times, one an international card 3 times); 1 of the 5 went on to pay. Not a gateway problem.

**Lifetime ₹299 test:** no new sale since 23 Dec 15:35; 3 in total. First full day at the 30% split. Decision is the owner's, due 30 Dec.

**Biggest drop (>=100 entering, main pay path):** wall -> signin, 1553 -> 504 (32.5%; 1d 35.0%). Inside the usual 28-39% range.

**Follow-up on offer -> pay_click:** last 24h 28 / 71 = 39.4%, back at the 18-23 Dec level (38.3%) after 28.8% on 24-26 Dec. Paid / offer 19 / 71 = 26.8% (24-26 Dec 24.7%; 18-23 Dec 26.2%). This is the first day after the owner removed the "₹30 price ended" note and cut the lifetime split to 30%, and also the first day after Christmas. One day, about 70 students: a good sign, not proof, and it cannot say which of the three caused it.

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec).

**Run note:** `npx wrangler whoami` (the token refresh at the top of scripts/funnel.mjs) hung for over 30 minutes; the numbers above come from the same queries run with the saved token, which was valid until 23:05 IST. If the token cannot refresh, tomorrow's run will fail until `npx wrangler login` is run by the owner. The Razorpay connector timed out once and worked on retry.

**Suggested (not made):** (1) Leave the pay screen alone through 29 Dec and compare 27-29 Dec offer -> pay_click with 38.3% and 28.8%. (2) Fire g_blank only while the sign-in step is still open. (3) Keep the price arm separate from the lifetime group in scripts/funnel.mjs. (4) Give the `wrangler whoami` call in scripts/funnel.mjs a timeout so a stuck refresh fails fast.

## 2026-12-28 (day 12 of tracking; run at 21:35 IST; payments only, NO funnel data)

**Funnel: not read.** `node scripts/funnel.mjs` failed for both 7d and 1d: the saved Cloudflare login expired at 01:24 IST on 28 Dec and wrangler says it "could not be refreshed". No stage counts, step conversions, biggest drop or ₹ per offer user for today; nothing is estimated here. Fix (owner): run `npx wrangler login` in worker/. Then `node scripts/funnel.mjs 7` can cover this day too, as events are read from Cloudflare over a rolling window.

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No decision this run. Arm results not readable today.

**Real revenue (Razorpay, captured, last 7d from 21 Dec 21:35):** 133 payments = 117 × ₹30 + 13 × ₹50 + 3 × ₹299 = **₹5,057 gross**, no refunds on them. Last 24h: 18 payments = 18 × ₹30 = **₹540** (no ₹50 sale). By calendar day: 22nd ₹1,069, 23rd ₹1,138, 24th ₹500, 25th ₹720, 26th ₹470, 27th ₹630, 28th ₹450 (15 payments, to 21:35; 27th was ₹540 / 16 payments by the same time). No student paid twice in the window. Failed attempts: 34 in 7d (16 payment_timed_out), 4 in 24h from 3 payers, 1 of whom also paid.

**Lifetime ₹299 test:** no new sale since 23 Dec 15:35; 3 in total. Decision is the owner's, due 30 Dec; the per-group numbers for it also need the Cloudflare login.

**Follow-up on offer -> pay_click:** the 27-29 Dec comparison cannot be updated until the login is renewed.

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec). Build checked: passes, 442 pages.

**Suggested (not made):** (1) Renew the Cloudflare login before 30 Dec. (2) Leave the pay screen alone through 29 Dec. (3) Fire g_blank only while the sign-in step is still open. (4) Keep the price arm separate from the lifetime group in scripts/funnel.mjs, and make the script print wrangler's login error and time out instead of hanging.

## 2026-12-29 (day 13 of tracking; run at 21:35 IST; payments only, NO funnel data, second day running)

**Funnel: not read.** `node scripts/funnel.mjs` failed again for both 7d and 1d. `npx wrangler whoami` says: "Not logged in. Your auth token has expired and could not be refreshed". No stage counts, step conversions, biggest drop or ₹ per offer user for today; nothing is estimated here. Fix (owner): run `npx wrangler login` in worker/. Events are read from Cloudflare over a rolling window, so a 7d read after the login still covers 28 and 29 Dec.

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No decision this run. Arm results not readable today.

**Real revenue (Razorpay, captured, last 7d from 22 Dec 21:35):** 128 payments = 114 × ₹30 + 12 × ₹50 + 2 × ₹299 = **₹4,618 gross**, no refunds on them. Last 24h: 21 payments = 17 × ₹30 + 4 × ₹50 = **₹710**. By calendar day: 23rd ₹1,138, 24th ₹500, 25th ₹720, 26th ₹470, 27th ₹630, 28th ₹570 (19 payments), 29th ₹590 (17 payments, to 21:35; 28th was ₹450 / 15 payments by the same time). The 7d total is lower than yesterday's ₹5,057 mainly because 22 Dec (₹1,069, which had a ₹299 sale) left the window; the last six days sit at ₹470-720 a day. No student paid twice in the window. Failed attempts: 30 in 7d (14 payment_timed_out, 5 cancelled, 5 international card not allowed), 2 in 24h from 2 payers, 1 of whom also paid.

**Lifetime ₹299 test:** no new sale since 23 Dec 15:35; 2 inside this 7d window. Per-group numbers need the Cloudflare login.

**Follow-up on offer -> pay_click:** the 27-29 Dec comparison (against 38.3% on 18-23 Dec and 28.8% on 24-26 Dec) is still open; it needs the login. Paying students per day are steady (19, 19, 17 so far on 27-29 Dec against 16, 22, 15 on 24-26 Dec), which says nothing clear either way without the offer counts.

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec).

**Suggested (not made):** (1) Renew the Cloudflare login; two days of funnel reads are now missing from this log. (2) Fire g_blank only while the sign-in step is still open. (3) Keep the price arm separate from the lifetime group in scripts/funnel.mjs, and make the script print wrangler's login error and time out instead of hanging.

## 2026-12-30 (day 14 of tracking; run at 21:35 IST; funnel readable again after two missed days)

**Funnel (unique browsers/accounts)**

| stage | 7d | step conv | 1d | step conv |
|---|---|---|---|---|
| land | 6013 | | 988 | |
| dl_try | 3348 | 55.7% | 554 | 56.1% |
| dl_free | 3116 | 93.1% | 476 | 85.9% |
| wall | 1492 | 47.9% of dl_free | 239 | 50.2% of dl_free |
| logo_try (side path) | 688 | 46.1% of wall | 87 | 36.4% of wall |
| logo_dl (side path) | 174 | 25.3% of logo_try | 22 | 25.3% of logo_try |
| signin | 460 | 30.8% of wall | 66 | 27.6% of wall |
| offer | 479 | 104.1% of signin | 66 | 100.0% of signin |
| pay_click | 163 | 34.0% of offer | 24 | 36.4% of offer |
| paid | 128 | 78.5% of pay_click | 19 | 79.2% of pay_click |
| unlock | 143 | | 22 | |

**Missed days, filled in (IST calendar days):**

| day | land | wall | signin | offer | pay_click | paid |
|---|---|---|---|---|---|---|
| 28 Dec | 964 | 214 | 74 | 77 | 29 | 19 |
| 29 Dec | 1098 | 270 | 68 | 75 | 23 | 19 |
| 30 Dec (to 21:35) | 900 | 221 | 61 | 61 | 20 | 17 |

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No decision this run. Script arms (7d): 30 = 479 offers / 0 paid, because all paid events sit under lifetime group A (76) / B (52). Not usable per price. Real ₹ per offer user: 7d ₹4,140 / 479 = **₹8.64**; last 24h ₹630 / 66 = **₹9.55**.

**Real revenue (Razorpay, captured, last 7d from 23 Dec 21:34):** 128 payments = 113 × ₹30 + 15 × ₹50 + 0 × ₹299 = **₹4,140 gross**, no refunds on them. Last 24h: 19 payments = 16 × ₹30 + 3 × ₹50 = **₹630**. By calendar day: 24th ₹500, 25th ₹720, 26th ₹470, 27th ₹630, 28th ₹570, 29th ₹650, 30th ₹570 (17 payments, to 21:34; 29th was ₹590 / 17 by the same time). The 7d total fell from ₹4,618 yesterday mainly because 23 Dec (₹1,138, with two ₹299 sales) left the window. No student paid twice in the window. Failed attempts: 27 in 7d (11 payment_timed_out), 1 in 24h, whose payer also paid.

**Lifetime ₹299 test:** no sale since 23 Dec 15:35, so none in this 7d window. Decision is the owner's; no change made here.

**Biggest drop (>=100 entering, main pay path):** wall -> signin, 1492 -> 460 (30.8%; 1d 27.6%). **Watch:** 29 Dec 68 / 270 = 25.2% (lowest day since 18 Dec) and 30 Dec 61 / 221 = 27.6%; together 26.3%, against 816 / 2557 = 31.9% on 18-28 Dec. Two days only, and the cause is not known. The Google button does not look worse: g_blank 33 vs g_shown 252 in 1d (13%), 231 vs 1562 in 7d (15%); g_fail 1 in 1d, 5 in 7d; signin_err 1.

**Follow-up on offer -> pay_click (27-29 Dec comparison, now closed):** 81 / 224 = 36.2%, against 38.3% on 18-23 Dec and 28.7% on 24-26 Dec. Paid / offer: 57 / 224 = 25.4%, against 26.2% and 24.5%. Clicks look mostly recovered, but the gap to 24-26 Dec is within what chance could produce, and paying share hardly moved throughout. It cannot be tied to the removed "₹30 price ended" note, the 30% lifetime split or the end of Christmas.

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec). Build checked: passes, 442 pages.

**Suggested (not made):** (1) Check wall -> signin again on 31 Dec and 1 Jan before touching the sign-in step. (2) Fire g_blank only while the sign-in step is still open. (3) Keep the price arm separate from the lifetime group in scripts/funnel.mjs, and make the script time out and print wrangler's login error.

## 2026-12-31 (day 15 of tracking; run at 21:43 IST)

**Funnel (unique browsers/accounts)**

| stage | 7d | step conv | 1d | step conv |
|---|---|---|---|---|
| land | 6049 | | 1027 | |
| dl_try | 3380 | 55.9% | 569 | 55.4% |
| dl_free | 3142 | 93.0% | 499 | 87.7% |
| wall | 1507 | 48.0% of dl_free | 248 | 49.7% of dl_free |
| logo_try (side path) | 698 | 46.3% of wall | 128 | 51.6% of wall |
| logo_dl (side path) | 181 | 25.9% of logo_try | 39 | 30.5% of logo_try |
| signin | 465 | 30.9% of wall | 84 | 33.9% of wall |
| offer | 488 | 104.9% of signin | 85 | 101.2% of signin |
| pay_click | 164 | 33.6% of offer | 19 | 22.4% of offer |
| paid | 130 | 79.3% of pay_click | 18 | 94.7% of pay_click |
| unlock | 144 | | 21 | |

**By IST calendar day:**

| day | land | wall | signin | offer | pay_click | paid |
|---|---|---|---|---|---|---|
| 30 Dec (full) | 985 | 242 | 68 | 70 | 22 | 20 |
| 31 Dec (to 21:43) | 944 | 227 | 77 | 75 | 17 | 15 |

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No decision this run. Script arms (7d): 30 = 488 offers / 0 paid, because all paid events sit under lifetime group A (81) / B (49). Not usable per price. Real ₹ per offer user: 7d ₹4,489 / 488 = **₹9.20**; last 24h ₹849 / 85 = **₹9.99** (₹550 / 85 = ₹6.47 without the one ₹299 sale).

**Real revenue (Razorpay, captured, last 7d from 24 Dec 21:43):** 130 payments = 113 × ₹30 + 16 × ₹50 + 1 × ₹299 = **₹4,489 gross**, no refunds on them. Last 24h: 18 payments = 15 × ₹30 + 2 × ₹50 + 1 × ₹299 = **₹849**. By calendar day: 25th ₹720, 26th ₹470, 27th ₹630, 28th ₹570, 29th ₹650, 30th ₹929 (20 payments), 31st ₹490 (15 payments, to 21:43; 30th was ₹570 / 17 by the same time). No student paid twice in the window. Failed attempts: 27 in 7d from 15 payers (12 payment_timed_out), 6 of whom also paid; 1 in 24h, whose payer has not paid.

**Lifetime ₹299 test:** one new sale, 30 Dec 22:11 IST, the first since 23 Dec 15:35; 4 in total. One sale settles nothing. Decision is the owner's; no change made here.

**Biggest drop (>=100 entering, main pay path):** wall -> signin, 1507 -> 465 (30.9%; 1d 33.9%).

**Follow-up on wall -> signin:** 31 Dec is 77 / 227 = 33.9%, back in the usual 28-39% range after 25.2% on 29 Dec and 28.1% on 30 Dec (full day). The dip did not continue, so there is no case for touching the sign-in step. g_blank 247 vs g_shown 1578 in 7d (15.7%), 49 vs 269 in 1d (18.2%); g_fail 4 in 7d, 1 in 1d.

**Watch, offer -> pay_click:** 31 Dec 17 / 75 = 22.7% and 30 Dec 22 / 70 = 31.4%; together 39 / 145 = 26.9%, against 81 / 224 = 36.2% on 27-29 Dec. Two days, within reach of chance, cause not known (New Year's Eve is one possibility, not shown). Paid / offer hardly moved: 35 / 145 = 24.1% against 57 / 224 = 25.4%. So fewer students opened the payment page, but nearly as many paid.

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec). Build checked: passes, 442 pages.

**Suggested (not made):** (1) Recheck offer -> pay_click on 1-3 Jan before reading anything into it; judge by paid / offer, not clicks alone. (2) Fire g_blank only while the sign-in step is still open. (3) Keep the price arm separate from the lifetime group in scripts/funnel.mjs, and make the script time out and print wrangler's login error.

## 2027-01-01 (day 16 of tracking; run at 21:48 IST)

**Funnel (unique browsers/accounts)**

| stage | 7d | step conv | 1d | step conv |
|---|---|---|---|---|
| land | 6006 | | 803 | |
| dl_try | 3359 | 55.9% | 424 | 52.8% |
| dl_free | 3105 | 92.4% | 362 | 85.4% |
| wall | 1487 | 47.9% of dl_free | 181 | 50.0% of dl_free |
| logo_try (side path) | 682 | 45.9% of wall | 81 | 44.8% of wall |
| logo_dl (side path) | 184 | 27.0% of logo_try | 25 | 30.9% of logo_try |
| signin | 455 | 30.6% of wall | 55 | 30.4% of wall |
| offer | 472 | 103.7% of signin | 53 | 96.4% of signin |
| pay_click | 150 | 31.8% of offer | 12 | 22.6% of offer |
| paid | 121 | 80.7% of pay_click | 13 | 108.3% of pay_click |
| unlock | 137 | | 14 | |

**By IST calendar day:**

| day | land | wall | signin | offer | pay_click | paid |
|---|---|---|---|---|---|---|
| 31 Dec (full) | 991 | 236 | 82 | 81 | 20 | 18 |
| 1 Jan (to 21:48) | 755 | 171 | 50 | 48 | 10 | 10 |

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No decision this run. Script arms (7d): 30 = 472 offers / 0 paid, because all paid events sit under lifetime group A (77) / B (44). Not usable per price. Real ₹ per offer user: 7d ₹4,488 / 472 = **₹9.51** (₹8.24 without the two ₹299 sales); last 24h ₹719 / 53 = **₹13.57** (₹7.92 without the one ₹299 sale).

**Real revenue (Razorpay, captured, last 7d from 25 Dec 21:48):** 121 payments = 103 × ₹30 + 16 × ₹50 + 2 × ₹299 = **₹4,488 gross**, no refunds on them. Last 24h: 13 payments = 9 × ₹30 + 3 × ₹50 + 1 × ₹299 = **₹719**. By calendar day: 26th ₹470, 27th ₹630, 28th ₹570, 29th ₹650, 30th ₹929, 31st ₹849 (18 payments), 1 Jan ₹360 (10 payments, to 21:48; 31st was ₹490 / 15 by the same time). No student paid twice in the window. Failed attempts: 27 in 7d from 15 payers (12 payment_timed_out), 6 of whom also paid; 2 in 24h from 2 payers, 1 of whom also paid.

**Shared Razorpay account (new today):** one ₹99 payment on 1 Jan belongs to the owner's other site (labelled in notes.site) and is left out of every figure above. All orders since 31 Dec 20:43 were checked for the label as well; no other paid one carries it.

**Lifetime ₹299 test:** one new sale, 31 Dec 21:48 IST, a day after the previous one; 5 in total. Still few. Decision is the owner's; no change made here.

**Biggest drop (>=100 entering, main pay path):** wall -> signin, 1487 -> 455 (30.6%; 1d 30.4%), just ahead of offer -> pay_click, 472 -> 150 (31.8%; 1d 22.6%). 1 Jan alone: 50 / 171 = 29.2%, within the usual range. g_blank 244 vs g_shown 1558 in 7d (15.7%), 29 vs 188 in 1d (15.4%); g_fail 6 in 7d, 1 in 1d; signin_err 1.

**Traffic:** 1 Jan is down on 31 Dec at about the same hour: land 755 vs 944 (-20%), wall 171 vs 227 (-25%). Most of the lower sales today goes with fewer visitors. New Year's Day is a possible reason, not shown.

**Watch, offer -> pay_click (third day low):** 1 Jan 10 / 48 = 20.8%, 31 Dec (full) 20 / 81 = 24.7%, 30 Dec 22 / 70 = 31.4%; together 52 / 199 = 26.1%, against 81 / 224 = 36.2% on 27-29 Dec. Paid / offer is still close: 48 / 199 = 24.1% against 57 / 224 = 25.4%. Fewer students open the payment page, but about the same share pay. Cause not known, and the holiday days overlap it.

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec). Build checked: passes, 442 pages.

**Suggested (not made):** (1) Recheck offer -> pay_click on 2-4 Jan, once the holiday is over; act only if paid / offer falls too. (2) Fire g_blank only while the sign-in step is still open. (3) Keep the price arm separate from the lifetime group in scripts/funnel.mjs, and make the script time out and print wrangler's login error.

## 2027-01-02 (day 17 of tracking; run at 21:34 IST)

**Funnel (unique browsers/accounts)**

| stage | 7d | step conv | 1d | step conv |
|---|---|---|---|---|
| land | 6109 | | 1066 | |
| dl_try | 3428 | 56.1% | 573 | 53.8% |
| dl_free | 3178 | 92.7% | 491 | 85.7% |
| wall | 1487 | 46.8% of dl_free | 248 | 50.5% of dl_free |
| logo_try (side path) | 680 | 45.7% of wall | 105 | 42.3% of wall |
| logo_dl (side path) | 177 | 26.0% of logo_try | 22 | 21.0% of logo_try |
| signin | 456 | 30.7% of wall | 77 | 31.0% of wall |
| offer | 466 | 102.2% of signin | 73 | 94.8% of signin |
| pay_click | 147 | 31.5% of offer | 16 | 21.9% of offer |
| paid | 118 | 80.3% of pay_click | 13 | 81.3% of pay_click |
| unlock | 136 | | 16 | |

**By IST calendar day:**

| day | land | wall | signin | offer | pay_click | paid |
|---|---|---|---|---|---|---|
| 1 Jan (full) | 828 | 187 | 54 | 53 | 11 | 10 |
| 2 Jan (to 21:34) | 990 | 232 | 73 | 68 | 15 | 13 |

**Price test:** ended 18 Dec by the owner, ARMS = [30]. No decision this run. Script arms (7d): 30 = 466 offers / 0 paid, because all paid events sit under lifetime group A (79) / B (39). Not usable per price. Real ₹ per offer user: 7d ₹4,458 / 466 = **₹9.57** (₹8.28 without the two ₹299 sales); last 24h ₹470 / 73 = **₹6.44** (no ₹299 sale).

**Real revenue (Razorpay, captured, last 7d from 26 Dec 21:34):** 118 payments = 97 × ₹30 + 19 × ₹50 + 2 × ₹299 = **₹4,458 gross**, no refunds on them. Last 24h: 13 payments = 9 × ₹30 + 4 × ₹50 = **₹470**. By calendar day: 27th ₹630, 28th ₹570, 29th ₹650, 30th ₹929, 31st ₹849, 1 Jan ₹360 (10 payments, full day), 2 Jan ₹470 (13 payments, to 21:34). No student paid twice in the window. Failed attempts: 30 in 7d from 17 payers (15 payment_timed_out), 8 of whom also paid; 4 in 24h from 3 payers, 2 of whom also paid. The owner's other site shares this Razorpay account; its payments are left out by their notes.site label.

**Lifetime ₹299 test:** no new sale since 31 Dec 21:48; still 5 in total. Decision is the owner's; no change made here.

**Biggest drop (>=100 entering, main pay path):** wall -> signin, 1487 -> 456 (30.7%; 1d 31.0%), just ahead of offer -> pay_click, 466 -> 147 (31.5%; 1d 21.9%). 2 Jan alone: 73 / 232 = 31.5%, within the usual range. g_blank 246 vs g_shown 1561 in 7d (15.8%), 32 vs 259 in 1d (12.4%); g_fail 6 in 7d, 0 in 1d.

**Traffic:** 2 Jan is up on 1 Jan at the same hour: land 990 vs 750 (+32%), wall 232 vs 170 (+36%).

**Adding files became Pro (owner's change, live 2 Jan 09:48):** 09:48-21:34 on 2 Jan against the same hours on 1 Jan: wall / dl_try 210 / 485 = 43.3% vs 148 / 348 = 42.5%; paid 11 vs 9 on 39% more dl_try. No visible effect either way yet. The tracking does not record which feature opened the paywall, so it cannot be measured directly, and the main page also changed overnight (screenshots, Choose images button).

**Watch, offer -> pay_click (fourth day low):** 2 Jan 15 / 68 = 22.1%. 30 Dec-2 Jan, adding the days: 68 / 272 = 25.0%, against 81 / 224 = 36.2% on 27-29 Dec. That gap is larger than chance alone would usually give, and it has outlasted New Year's Day. Paid / offer: 61 / 272 = 22.4% against 57 / 224 = 25.4%; that difference is well within chance. Cause not known.

**Change:** none. Paywall/card and landing copy are paused by the owner (18 Dec). Build checked: passes, 443 pages.

**Suggested (not made):** (1) Recheck offer -> pay_click on 3-4 Jan; act only if paid / offer falls clearly too. (2) Record which feature opened the paywall (logo remover, adding files, other) with the wall event, so the new Pro rule can be judged. (3) Fire g_blank only while the sign-in step is still open. (4) Keep the price arm separate from the lifetime group in scripts/funnel.mjs.
