# We Talk — Fresh Website (Android phone se setup)

Bhai, ye **fresh premium dark-theme website starter** hai. Isme landing page, gender/preference selection, matching screen, chat UI, emoji picker aur safety panel bana hua hai. Real stranger matching aur messages Supabase backend connect karne ke baad chalenge.

## 1) Free accounts
1. https://github.com par account/login karo.
2. https://supabase.com par account banao.
3. https://vercel.com par GitHub se login karo.

## 2) Supabase backend setup
1. Supabase mein **New project** banao.
2. Project ready hone ke baad left menu mein **SQL Editor** kholo.
3. **New query** dabao.
4. Is ZIP ke `supabase/schema.sql` file ka poora code copy karke SQL Editor mein paste karo aur **Run** dabao.
5. Supabase Dashboard > Authentication > Providers mein **Anonymous Sign-Ins** enable karo.
6. Project Settings > API mein Project URL aur `anon` / publishable public key copy kar lo. **service_role key kabhi website mein mat daalna.**

## 3) Android phone se GitHub par upload
1. ZIP extract karne ke liye phone ka Files app ya ZIP extractor use karo.
2. GitHub par **New repository** banao. Naam: `we-talk`.
3. Repository mein **Add file > Upload files** se extracted project ke andar ki files/folders upload karo. `.env.example` ko bhi upload kar sakte ho; isme secret nahi hai.
4. `node_modules` folder upload mat karna (ye ZIP mein hai hi nahi).

## 4) Vercel par website live karo
1. https://vercel.com/new kholo aur GitHub repository `we-talk` import karo.
2. Framework preset **Vite** select karo. Build command `npm run build`, output directory `dist` rehne do.
3. Environment Variables mein ye 2 variables add karo:
   - `VITE_SUPABASE_URL` = Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = Supabase anon / publishable public key
4. **Deploy** dabao. Deploy complete hone ke baad Vercel URL par website khul jayegi.

## Important notes
- Vercel deploy se pehle Supabase SQL aur Anonymous Sign-Ins setup zaroor karo.
- Environment variables add/change karne ke baad Vercel par redeploy karna hota hai.
- Ye first MVP hai. Username friend requests, image upload, moderation/report/block, reconnect UI, rate limiting aur production hardening next development phase mein add karne hain.
- Anonymous chat ko public launch karne se pehle abuse prevention, reporting/blocking, age-appropriate safeguards aur privacy policy zaroor add karein.
- Supabase free tier ke usage limits hain; unlimited users/traffic free nahi hota.
