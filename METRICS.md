# Metrics

## North Star
**Qualified reports per week:** completed reports whose identified savings exceed $1,000/month. Meterline is paid when a high-spend team becomes a customer, so this counts the thing that feeds revenue. Total reports or visits would reward traffic that never converts, and daily active users makes no sense for a tool people use a few times a year.

## Three input metrics
1. **Visit to completed report rate:** the share of visitors who finish the form and reach results. It measures whether the intake and form are easy enough.
2. **Share of reports that are high-savings:** driven by who the traffic is, so it tells me which channels bring the right users.
3. **Qualified report to action rate:** the share of qualified reports where the visitor saves the report, shares the link or books a call.

## Instrument first
A single `report_completed` event with: savings band (under $50, $50-$1,000, over $1,000), channel (utm source), whether intake was used or the manual form, and whether the AI fallback fired. Then `report_saved`, `share_link_copied` and `call_clicked`. This is enough to see the whole funnel and which channel works, without any user tracking beyond that.

## What would change direction
- If after **1,000 completed reports** fewer than **0.5% book a call**, the tool is not producing leads and I change the offer (for example, lead with a recommendation report, not the savings number).
- If under **10% of reports are above $1,000 savings**, the audience is too small-spend; I change channels toward teams with larger bills.
- If the **AI fallback fires on more than 15%** of intakes, the plain-English feature is hurting more than helping and I fix the prompt before anything else.
