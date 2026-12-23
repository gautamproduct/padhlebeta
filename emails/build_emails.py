import sys
D = sys.argv[1]
GOLD = '#d9b25f'
INK = '#14131f'
TXT = '#f4f1ea'
MUTED = '#a8a5b8'
SERIF = "Georgia,'Times New Roman',serif"
SANS = "-apple-system,'Segoe UI',Roboto,Arial,sans-serif"


def page(title, comment, pre, rows):
    return f'''<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>{title}</title></head>
<!--
{comment}
  From: PadhleBeta <hello@padhlebeta.live>   Reply-To: teamzenrocket@gmail.com
-->
<body bgcolor="#0b0a12" style="margin:0;padding:0;background-color:#0b0a12;font-family:{SANS};color:{TXT};">
<span style="display:none;max-height:0;overflow:hidden;">{pre}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#0b0a12" style="background-color:#0b0a12;padding:22px 10px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="{INK}" style="max-width:540px;background-color:{INK};border:1px solid #2a2838;border-radius:20px;overflow:hidden;">
{rows}
</table>
<div style="font-size:11px;color:#5f5c70;padding:14px 0 0;letter-spacing:.4px;">PadhleBeta · padhlebeta.live · Made for Indian students</div>
</td></tr></table>
</body>
</html>
'''


def top(accent, tag, h1, sub):
    return f'''  <tr><td bgcolor="{accent}" style="height:4px;background-color:{accent};line-height:4px;font-size:0;">&nbsp;</td></tr>
  <tr><td style="padding:26px 24px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="font-size:15px;font-weight:800;color:{TXT};letter-spacing:.2px;">Padhle<span style="color:{GOLD};">Beta</span></td>
      <td align="right"><span style="display:inline-block;border:1px solid {accent};color:{accent};font-size:10px;font-weight:800;letter-spacing:2px;padding:5px 10px;border-radius:99px;">{tag}</span></td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:22px 24px 6px;">
    <div style="font-size:15px;color:{MUTED};margin-bottom:8px;">Hi {{{{first_name}}}},</div>
    <h1 style="margin:0;font-family:{SERIF};font-weight:400;font-size:31px;line-height:1.2;color:{TXT};">{h1}</h1>
    <p style="margin:12px 0 0;font-size:14.5px;line-height:1.6;color:{MUTED};">{sub}</p>
  </td></tr>'''


IMG = f'''  <tr><td style="padding:20px 24px 4px;"><a href="{{{{site_url}}}}"><img src="https://padhlebeta.live/email/feature.png" width="480" alt="Dark coaching notes turned into print-ready white A4, logo removed" style="display:block;width:100%;max-width:480px;height:auto;border:0;border-radius:14px;"></a></td></tr>'''


def rule():
    return f'''  <tr><td style="padding:18px 24px 0;"><div style="height:1px;background-color:#2a2838;line-height:1px;font-size:0;">&nbsp;</div></td></tr>'''


def perks(items, title=''):
    rows = ''.join(f'<tr><td valign="top" style="padding:7px 12px 7px 0;color:{GOLD};font-size:13px;">✦</td><td style="padding:7px 0;font-size:14px;line-height:1.5;color:{TXT};">{i}</td></tr>' for i in items)
    t = f'<div style="font-size:10.5px;font-weight:800;letter-spacing:2px;color:{GOLD};margin-bottom:6px;">{title}</div>' if title else ''
    return f'''  <tr><td style="padding:20px 24px 0;">{t}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">{rows}</table></td></tr>'''


def btn(url, label, bg=GOLD, fg='#1a1408'):
    return f'<a href="{url}" style="display:inline-block;background-color:{bg};color:{fg};text-decoration:none;font-weight:800;font-size:15px;letter-spacing:.3px;padding:15px 30px;border-radius:12px;">{label}</a>'


def price(was, now, unit, note, url, label, bg=GOLD, fg='#1a1408', button=True):
    return f'''  <tr><td style="padding:24px 24px 4px;" align="center">
    <div style="font-size:13px;color:#6f6c82;"><s>{was}</s></div>
    <div style="font-family:{SERIF};font-size:52px;line-height:1.05;color:{TXT};">{now}<span style="font-family:{SANS};font-size:14px;color:{MUTED};"> {unit}</span></div>
    <div style="font-size:12.5px;color:{MUTED};margin:6px 0 18px;">{note}</div>
    {btn(url, label, bg, fg) if button else ''}
    <div style="font-size:11px;color:#6f6c82;margin-top:10px;letter-spacing:.3px;">🔒 Secured by Razorpay · UPI · Cards · Netbanking</div>
  </td></tr>'''


def lifetime(url):
    return f'''  <tr><td style="padding:22px 24px 4px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#1b1a28" style="border:1px solid {GOLD};border-radius:14px;background-color:#1b1a28;"><tr>
      <td align="center" style="padding:18px 16px;">
        <div style="font-size:10px;font-weight:800;letter-spacing:1.5px;color:{GOLD};">LIFETIME ACCESS</div>
        <div style="font-family:{SERIF};font-size:26px;color:{TXT};margin:6px 0 2px;">₹299</div>
        <div style="font-size:13px;color:{MUTED};margin-bottom:14px;">Pay once, Pro forever. No more renewals.</div>
        <a href="{url}" style="display:inline-block;border:1px solid {GOLD};color:{GOLD};text-decoration:none;font-weight:800;font-size:14px;padding:11px 22px;border-radius:10px;">Go lifetime  →</a>
      </td>
    </tr></table>
  </td></tr>
'''


def foot(why):
    return f'''  <tr><td style="padding:26px 24px 24px;">
    <div style="height:1px;background-color:#2a2838;line-height:1px;font-size:0;margin-bottom:16px;">&nbsp;</div>
    <div style="font-size:11.5px;line-height:1.6;color:#6f6c82;">{why} Reply to this email with any question, a real person reads it. · <a href="{{{{unsubscribe_url}}}}" style="color:#6f6c82;">Unsubscribe</a></div>
  </td></tr>'''


def early(url, label, bg=GOLD, fg='#1a1408'):
    return f'  <tr><td style="padding:20px 24px 0;">{btn(url, label, bg, fg)}</td></tr>\n'

EMAILS = {}

EMAILS['welcome.html'] = page('Welcome to PadhleBeta Pro',
'''  WELCOME (once, right after payment). Variables: {{until_date}}, {{unsubscribe_url}}
  Subject:   🎉 Welcome to PadhleBeta Pro: 3 things most students miss
  Preheader: Unlimited PDFs till {{until_date}}, on every device.''',
'Unlimited PDFs till {{until_date}}, on every device.',
top(GOLD, 'MEMBER', 'Welcome to Pro.',
    'Thank you for backing a small, student-made tool. Your membership is active till <b style="color:#f4f1ea;">{{until_date}}</b> on every device where you sign in with this email.')
+ early('{{site_url}}', 'Open PadhleBeta  →')
+ IMG
+ perks(['<b>Remove the coaching logo.</b> Switch on “Remove logo / watermark” before you download.',
         '<b>2 or 4 slides on one A4.</b> Pick it in Layout and print half the pages.',
         '<b>Exam forms, sorted.</b> Photo, signature and PDF-size tools are unlocked too.'], '3 THINGS MOST STUDENTS MISS')
+ f'  <tr><td align="center" style="padding:26px 24px 0;">{btn("{{site_url}}", "Convert my next PDF  →")}</td></tr>\n'
+ f'  <tr><td align="center" style="padding:18px 24px 0;font-size:13.5px;color:{MUTED};">Know a friend with dark notes? <a href="{{{{share_url}}}}" style="color:{GOLD};font-weight:700;text-decoration:none;">Share on WhatsApp ↗</a></td></tr>\n'
+ foot('This is your receipt for a one-time payment, no auto-renew. Your files never leave your device.'))

EMAILS['renew-7-days.html'] = page('7 days of Pro left',
'''  RENEWAL #1 (7 days before end). Variables: {{until_date}}, {{renew_url}}, {{lifetime_url}}, {{unsubscribe_url}}
  Subject:   PadhleBeta: 7 days of Pro left {{first_name}} 📚 You don't wanna miss this
  Preheader: Renew for ₹30 and the new days add on. Nothing lost.''',
'Renew for ₹30 and the new days add on. Nothing lost.',
top(GOLD, '7 DAYS LEFT', 'Your Pro ends on<br>{{until_date}}.',
    "Exams don't pause, so your notes shouldn't either. Renew now and your new 30 days begin <b style=\"color:#f4f1ea;\">after</b> the current ones. You lose nothing.")
+ early('{{renew_url}}', 'Renew for ₹30  →')
+ perks(['Unlimited print-ready PDFs', 'Coaching logo & watermark remover', 'Every exam-form tool, on all your devices'], 'KEEP EVERYTHING')
+ price('₹50', '₹30', '/ 30 days', 'A thank-you price, only for Pro members', '{{renew_url}}', 'Renew for ₹30  →', button=False)
+ lifetime('{{lifetime_url}}')
+ foot('You get this because your PadhleBeta Pro ends on {{until_date}}. One-time payment, no auto-renew.'))

EMBER = '#e8774f'
EMAILS['renew-1-day.html'] = page('Pro ends tomorrow',
'''  RENEWAL #2 (1 day before end). Variables: {{until_date}}, {{renew_url}}, {{lifetime_url}}, {{unsubscribe_url}}
  Subject:   ⏰ PadhleBeta: your Pro membership ends tomorrow {{first_name}}
  Preheader: One tap keeps your logo remover and unlimited PDFs.''',
'One tap keeps your logo remover and unlimited PDFs.',
top(EMBER, 'ENDS TOMORROW', 'Your Pro ends<br>tomorrow.',
    'A quick note before your next study session. One tap keeps everything exactly as it is.')
+ early('{{renew_url}}', 'Keep Pro · ₹30  →', EMBER, '#ffffff')
+ f'''  <tr><td style="padding:22px 24px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:13.5px;line-height:1.45;border:1px solid #2a2838;border-radius:14px;overflow:hidden;">
      <tr><td width="50%" style="padding:12px 12px;font-size:10px;font-weight:800;letter-spacing:1.2px;color:{EMBER};border-bottom:1px solid #2a2838;">WITHOUT PRO</td><td width="50%" style="padding:12px 12px;font-size:10px;font-weight:800;letter-spacing:1.2px;color:{GOLD};border-bottom:1px solid #2a2838;border-left:1px solid #2a2838;">WITH PRO</td></tr>
      <tr><td style="padding:11px 12px;color:{MUTED};">Downloads locked</td><td style="padding:11px 12px;color:{TXT};border-left:1px solid #2a2838;">✦ Unlimited PDFs</td></tr>
      <tr><td style="padding:11px 12px;color:{MUTED};">Logo stays</td><td style="padding:11px 12px;color:{TXT};border-left:1px solid #2a2838;">✦ Logo removed</td></tr>
      <tr><td style="padding:11px 12px;color:{MUTED};">Exam tools locked</td><td style="padding:11px 12px;color:{TXT};border-left:1px solid #2a2838;">✦ Every exam tool</td></tr>
    </table>
  </td></tr>
  <tr><td align="center" style="padding:16px 24px 0;font-size:11px;color:#6f6c82;">New 30 days start after {{{{until_date}}}} · 🔒 Razorpay UPI</td></tr>
  <tr><td align="center" style="padding:22px 24px 0;font-family:{SERIF};font-style:italic;font-size:16px;color:{MUTED};">Tired of renewing every month?</td></tr>
'''
+ lifetime('{{lifetime_url}}')
+ foot('Last reminder about this plan. One-time payment, no auto-renew.'))

EMAILS['almost-paid.html'] = page('You were one tap away',
'''  ALMOST PAID (once, ~1 hour after a student saw the price and did not pay). Variables: {{first_name}}, {{pay_url}}, {{site_url}}, {{unsubscribe_url}}
  Subject:   {{first_name}}, your ₹30 PadhleBeta Pro is still waiting 🔓
  Preheader: Payment didn't go through? We kept the ₹30 price for you.''',
'Payment didn&#39;t go through? We kept the ₹30 price for you.',
top(GOLD, 'STILL ₹30', 'You were one tap<br>away from Pro.',
    "If UPI timed out or you got busy, no problem. We've kept the <b style=\"color:#f4f1ea;\">₹30 price</b> for you, so you can finish in a few seconds.")
+ early('{{pay_url}}', 'Finish for ₹30  →')
+ IMG
+ perks(['Unlimited print-ready PDFs for 30 days', 'Coaching logo & watermark remover', 'Saves up to 60% printer ink', 'Every exam-form tool, on all your devices'])
+ price('₹200', '₹30', '/ month', '☕ Less than a samosa &amp; chai', '{{pay_url}}', 'Unlock Pro  →', button=False)
+ foot("You get this because you signed in to padhlebeta.live with Google and opened the Pro price. One-time payment, no auto-renew. We'll only send this once."))

for n, h in EMAILS.items():
    open(f'{D}/{n}', 'w').write(h)
print('ok', len(EMAILS))
