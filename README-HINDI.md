# We Talk — Hindi Setup Guide

## Is updated version mein kya hai?
- Display name / nickname aur exact age (18–99) set karna
- Optional profile photo
- Chat partner ko naam, age aur profile photo dikhna
- Category-wise emoji picker
- Chat mein photo bhejna aur receive karna
- Stranger ke leave karne par chat ke beech mein bada **Stranger Left the Chat / Chat Ended** screen
- Text chat only — voice/video calls nahi

> Age user khud enter karta hai. Ye age-verified service nahi hai; 18+ check self-declared hai. Real age verification ke bina minors ko poori tarah rokne ki guarantee nahi di ja sakti.

## Supabase setup (important)
1. Supabase Dashboard kholo → SQL Editor → New query.
2. Is project ke `supabase/schema.sql` ka **poora code** paste karo.
3. Run dabao. `Success` aana chahiye.
4. Authentication → Sign In / Providers mein **Anonymous Sign-ins** enabled rakho.
5. Storage mein `chat-photos` bucket SQL se create ho jayega.

## Vercel / GitHub
1. `src/App.jsx`, `src/style.css`, aur `supabase/schema.sql` ko apne GitHub repo mein replace karo.
2. Commit changes karo. Vercel ko automatic redeploy karna chahiye.
3. Vercel Environment Variables mein `VITE_SUPABASE_URL` aur `VITE_SUPABASE_ANON_KEY` set hone chahiye.
4. Dono phones par website reload karke test karo.

## Photo limits
- JPG, PNG, WEBP, GIF accepted (browser image type support ke mutabik).
- Maximum 5 MB per photo.
- Chat photos public bucket mein store hote hain, kyunki stranger ko image URL se photo dekhni hoti hai. Isliye sirf wahi photos bhejo jo chat partner ke saath share karna theek ho.

## Local run
```bash
npm install
npm run dev
```
