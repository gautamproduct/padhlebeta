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
