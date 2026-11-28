# رسالة للأقلية المهتمة

تطبيق Android (Expo / React Native) مستقل لقناة
[youssefabouelela@](https://youtube.com/@youssefabouelela)، واجهته عربي بالكامل من اليمين للشمال.

## الأقسام

| القسم | الوصف |
|---|---|
| **الفيديوهات** | كل فيديوهات القناة (من الأحدث) بالصورة المصغرة (thumbnail)، ويتشغّل الفيديو جوه التطبيق. |
| **المقالات** | مقالات بيكتبها المشرف من جوه التطبيق، والكل يقرا. |
| **المنشورات** | أي مستخدم مسجّل يقدر يكتب منشور، ويحذف منشوراته. المشرف يقدر يحذف أي منشور. |
| **القناة** | صورة القناة ووصفها وعدد المشتركين، وزرار يفتح القناة على يوتيوب، وتسجيل الدخول/الخروج. |

## الإعداد (مرة واحدة)

### 1) Supabase
1. اعمل مشروع على [supabase.com](https://supabase.com).
2. من **SQL Editor** شغّل ملف [`supabase/schema.sql`](supabase/schema.sql) كله.
3. من **Project Settings > API** خد `Project URL` و `anon public key`.
4. (اختياري) لو مش عايز تأكيد بالإيميل: **Authentication > Sign In / Providers > Email** واقفل "Confirm email".

### 2) مفتاح YouTube Data API
1. من [Google Cloud Console](https://console.cloud.google.com/) اعمل مشروع وفعّل **YouTube Data API v3**.
2. اعمل **API key**، ويُفضّل تقيّده بـ YouTube Data API v3 بس.

### 3) حط المفاتيح
- للبناء بـ EAS: غيّر القيم `YOUR-...` في [`eas.json`](eas.json) (أو الأحسن: `npx eas-cli@latest env:create` علشان المفاتيح متتحطش في Git).
- للتشغيل المحلي: انسخ `.env.example` لـ `.env` وحط نفس القيم.

### 4) خلّي نفسك مشرف
بعد ما تعمل حساب من التطبيق، شغّل في SQL Editor:
```sql
update public.profiles set is_admin = true
where id = (select id from auth.users where email = 'YOUR-EMAIL@example.com');
```
بعدها هيظهرلك زرار "اكتب مقال جديد" في قسم المقالات.

## التشغيل والبناء

```bash
npm install
npx expo start            # تجربة على الموبايل (Expo Go أو development build)

npx eas-cli@latest login
npx eas-cli@latest init   # أول مرة بس، بيربط المشروع بحسابك على Expo
npm run build:apk         # APK للتجربة (profile: preview)
npm run build:aab         # App Bundle لـ Google Play (profile: production)
```

> ملحوظة: الـ RTL بيتفرض من `app.json` (expo-localization) في الـ build الحقيقي.
> في Expo Go ممكن تحتاج تقفل التطبيق وتفتحه تاني أول مرة علشان الاتجاه يتقلب.

## هيكل المشروع

```
src/app/(tabs)/index.tsx     الفيديوهات
src/app/(tabs)/articles.tsx  المقالات
src/app/(tabs)/posts.tsx     المنشورات
src/app/(tabs)/channel.tsx   القناة + الحساب
src/app/video/[id].tsx       مشغل الفيديو
src/app/article/[id].tsx     قراءة مقال
src/app/article/new.tsx      كتابة مقال (للمشرف)
src/app/post/new.tsx         منشور جديد
src/app/auth.tsx             دخول / حساب جديد
src/lib/youtube.ts           YouTube Data API
src/lib/supabase.ts          Supabase client
supabase/schema.sql          الجداول + RLS
```
