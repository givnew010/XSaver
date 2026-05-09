# X Saver — تطبيق حفظ منشورات X

تطبيق React Native (Expo) لحفظ منشورات X في مجموعات منظّمة، مستوحى من ميزة العلامات المرجعية المدفوعة في X.

---

## 🗂️ هيكل المشروع

```
XSaver/
├── App.tsx                          # نقطة الدخول + معالج المشاركة
├── app.json                         # إعدادات Expo
├── package.json
│
├── src/
│   ├── types/index.ts               # أنواع TypeScript
│   ├── utils/
│   │   ├── theme.ts                 # ألوان، خطوط، ثوابت التصميم
│   │   └── tweetParser.ts           # استخراج بيانات روابط X
│   ├── store/
│   │   └── storage.ts               # MMKV – تخزين سريع ومشفّر
│   ├── components/index.tsx         # مكونات UI مشتركة
│   └── screens/
│       ├── HomeScreen.tsx           # الشاشة الرئيسية - قائمة المجموعات
│       ├── GroupDetailScreen.tsx    # منشورات مجموعة واحدة + بحث
│       ├── SavePostScreen.tsx       # حفظ منشور جديد (خطوتان)
│       ├── PostDetailScreen.tsx     # تفاصيل منشور + حذف + نقل
│       ├── AddEditGroupScreen.tsx   # إنشاء/تعديل مجموعة
│       └── MovePostScreen.tsx      # نقل منشور بين المجموعات
│
├── ios/ShareExtension/
│   ├── Info.plist                   # إعدادات Share Extension لـ iOS
│   └── ShareViewController.swift   # كود استقبال المشاركة من X
│
└── android/app/src/main/
    ├── AndroidManifest.xml          # Intent Filters لاستقبال مشاركة X
    └── java/com/xsaver/
        └── ShareActivity.kt         # معالج المشاركة على Android
```

---

## 🚀 تثبيت وتشغيل المشروع

### 1. المتطلبات
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- EAS CLI: `npm install -g eas-cli`
- Xcode (لـ iOS) أو Android Studio (لـ Android)

### 2. تثبيت المكتبات
```bash
npm install
```

### 3. تشغيل في وضع التطوير
```bash
# بدء سيرفر Expo
npx expo start

# تشغيل على iOS
npx expo run:ios

# تشغيل على Android
npx expo run:android
```

---

## 📱 إعداد Share Extension (iOS)

1. افتح المشروع في Xcode:
```bash
npx expo prebuild
open ios/XSaver.xcworkspace
```

2. في Xcode:
   - File → New → Target → **Share Extension**
   - اسمها: `XSaverShareExtension`
   - انسخ محتوى `ShareViewController.swift` إلى الملف الجديد
   - انسخ إعدادات `Info.plist`

3. فعّل **App Groups**:
   - Signing & Capabilities → + Capability → App Groups
   - أضف: `group.com.yourcompany.xsaver`
   - فعّله على التطبيق الرئيسي والـ Extension معاً

4. غيّر `bundleIdentifier` في `app.json` باسم شركتك الحقيقي

---

## 🤖 إعداد Intent Filter (Android)

يتم تلقائياً عبر `AndroidManifest.xml` — لا إعداد إضافي مطلوب.

بعد تشغيل `npx expo run:android`، سيظهر "X Saver" في قائمة المشاركة.

---

## ⭐ الميزات

| الميزة | الوصف |
|--------|-------|
| 📋 حفظ المنشورات | بالصق الرابط أو النص |
| 📁 المجموعات | إنشاء، تعديل، حذف مع أيقونة ولون |
| 🔍 البحث | بحث داخل أي مجموعة |
| 📌 ملاحظات | إضافة ملاحظة شخصية لكل منشور |
| 🔄 نقل | نقل منشور بين المجموعات |
| 🗑️ الحذف | حذف منشور أو مجموعة كاملة |
| ⚡ سريع | MMKV للتخزين الفوري المشفّر |
| 🌙 داكن | واجهة داكنة بالكامل |
| 📲 Share Sheet | استقبال مباشر من تطبيق X (iOS & Android) |

---

## 🔧 التخصيص

غيّر في `app.json`:
```json
"bundleIdentifier": "com.yourcompany.xsaver"   // iOS
"package": "com.yourcompany.xsaver"              // Android
```

وفي `ios/ShareExtension/ShareViewController.swift`:
```swift
let appGroupIdentifier = "group.com.yourcompany.xsaver"
```

---

## 📦 البناء للنشر

```bash
# بناء iOS
eas build --platform ios

# بناء Android
eas build --platform android
```
