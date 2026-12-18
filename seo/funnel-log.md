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
